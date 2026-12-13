export interface JsonSchema {
  type?: string;
  title?: string;
  description?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  items?: JsonSchema;
  enum?: unknown[];
  const?: unknown;
  default?: unknown;
  anyOf?: JsonSchema[];
  $ref?: string;
  $defs?: Record<string, JsonSchema>;
  components?: { schemas?: Record<string, JsonSchema> };
  additionalProperties?: boolean | JsonSchema;
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
}

const FIELD_LABELS: Record<string, string> = {
  task: "تسک / بریف",
  brief: "بریف",
  topic: "موضوع",
  platform: "پلتفرم",
  format: "قالب",
  tone: "لحن",
  language: "زبان",
  cta: "دعوت به اقدام",
  trace: "نمایش مسیر اجرا",
  max_chars: "حداکثر کاراکتر",
  char_count: "تعداد کاراکتر",
  count: "تعداد",
  count_requested: "تعداد درخواستی",
  use_cache: "استفاده از کش",
  async: "اجرای پس‌زمینه",
  text: "متن",
  hashtags: "هشتگ‌ها",
  warnings: "هشدارها",
  kind: "نوع",
  detail: "جزئیات",
  summary: "خلاصه",
  items: "آیتم‌ها",
  stats: "آمار",
  found: "یافت‌شده",
  requested: "درخواستی",
  filtered_out: "حذف‌شده",
  url: "نشانی",
  plays: "بازدید",
  likes: "پسند",
  comments: "نظر",
  hook: "هوک",
  transcript: "رونوشت",
  score: "امتیاز",
  status: "وضعیت",
  content: "متن",
  steps: "مراحل",
  tool_calls: "فراخوانی ابزار",
  messages: "پیام‌ها",
  error: "خطا",
  agent: "ایجنت",
  data: "داده",
};

const ENUM_LABELS: Record<string, string> = {
  instagram: "اینستاگرام",
  telegram: "تلگرام",
  linkedin: "لینکدین",
  x: "ایکس",
  caption: "کپشن",
  post: "پست",
  carousel: "کاروسل",
  reel_script: "سناریوی ریل",
  brand: "برند",
  casual: "خودمانی",
  formal: "رسمی",
  humorous: "طنز",
  fa: "فارسی",
  en: "انگلیسی",
  ok: "موفق",
  partial: "ناقص",
  failed: "ناموفق",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pointer(root: JsonSchema, ref: string): JsonSchema | undefined {
  if (!ref.startsWith("#/")) return undefined;
  const parts = ref
    .slice(2)
    .split("/")
    .map((part) => part.replace(/~1/g, "/").replace(/~0/g, "~"));
  let current: unknown = root;
  for (const part of parts) {
    if (!isRecord(current) || !(part in current)) return undefined;
    current = current[part];
  }
  return isRecord(current) ? (current as JsonSchema) : undefined;
}

export function resolveSchema(
  schema: JsonSchema | null | undefined,
  root: JsonSchema | null | undefined = schema,
  seen: Set<string> = new Set(),
): JsonSchema {
  if (!schema || typeof schema !== "object") return {};
  const base = root ?? schema;

  let current: JsonSchema = schema;
  if (current.$ref) {
    if (seen.has(current.$ref)) return {};
    const target = pointer(base, current.$ref);
    if (!target) return {};
    seen.add(current.$ref);
    current = resolveSchema(target, base, seen);
  }

  if (Array.isArray(current.anyOf)) {
    const nonNull = current.anyOf.filter((item) => item && item.type !== "null");
    const hasNull = current.anyOf.some((item) => item?.type === "null");
    if (hasNull && nonNull.length === 1) {
      const { anyOf: _anyOf, ...rest } = current;
      const inner = resolveSchema(nonNull[0], base, seen);
      return { ...rest, ...inner };
    }
  }

  return current;
}

export function getSchemaKind(
  schema: JsonSchema | null | undefined,
  root?: JsonSchema | null,
): string {
  return resolveSchema(schema, root ?? schema).type ?? "";
}

function humanizeKey(key: string): string {
  return key
    .split("_")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function getFieldLabel(key: string, schema?: JsonSchema | null): string {
  const title = schema?.title?.trim();
  if (title && /[\u0600-\u06FF]/.test(title)) return title;
  if (FIELD_LABELS[key]) return FIELD_LABELS[key];
  if (title) return title;
  return humanizeKey(key);
}

export function getEnumOptions(
  schema: JsonSchema | null | undefined,
  root?: JsonSchema | null,
): { value: string; label: string }[] {
  const resolved = resolveSchema(schema, root ?? schema);
  return (resolved.enum ?? []).map((item) => {
    const value = String(item);
    return { value, label: ENUM_LABELS[value] ?? value };
  });
}

function emptyValueFor(kind: string, schema: JsonSchema, root: JsonSchema): unknown {
  if (kind === "boolean") return false;
  if (kind === "object") return buildInitialValues(schema, root);
  return "";
}

export function buildInitialValues(
  schema: JsonSchema | null | undefined,
  root: JsonSchema | null | undefined = schema,
): Record<string, unknown> {
  if (!schema) return {};
  const base = root ?? schema;
  const resolved = resolveSchema(schema, base);
  if (resolved.type !== "object" || !resolved.properties) return {};

  const values: Record<string, unknown> = {};
  for (const [key, prop] of Object.entries(resolved.properties)) {
    const propResolved = resolveSchema(prop, base);
    const explicit =
      prop.default !== undefined ? prop.default : propResolved.default;
    if (explicit !== undefined && explicit !== null) {
      values[key] = explicit;
      continue;
    }
    values[key] = emptyValueFor(propResolved.type ?? "", propResolved, base);
  }
  return values;
}

function isEmptyValue(value: unknown, kind: string): boolean {
  if (kind === "boolean") return false;
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

export interface ValidationResult {
  payload: Record<string, unknown>;
  errors: Record<string, string>;
}

function validateValue(
  schema: JsonSchema,
  value: unknown,
  root: JsonSchema,
  path: string,
): { value?: unknown; omit?: boolean; errors: Record<string, string> } {
  const resolved = resolveSchema(schema, root);
  const kind = resolved.type ?? "";

  if (kind === "object" && resolved.properties) {
    const source = isRecord(value) ? value : {};
    const required = new Set(resolved.required ?? []);
    const payload: Record<string, unknown> = {};
    const errors: Record<string, string> = {};
    let any = false;

    for (const [key, prop] of Object.entries(resolved.properties)) {
      const childPath = path ? `${path}.${key}` : key;
      const child = validateValue(prop, source[key], root, childPath);
      Object.assign(errors, child.errors);
      if (!child.omit && child.value !== undefined) {
        payload[key] = child.value;
        any = true;
      } else if (required.has(key) && !child.errors[childPath]) {
        errors[childPath] = "این فیلد الزامی است.";
      }
    }

    if (!any && isEmptyValue(value, "object") && !path) {
      return { value: payload, errors };
    }
    return { value: payload, errors };
  }

  if (isEmptyValue(value, kind)) {
    return { omit: true, errors: {} };
  }

  if (kind === "boolean") {
    return { value: Boolean(value), errors: {} };
  }

  if (kind === "string") {
    const text = String(value).trim();
    if (resolved.minLength !== undefined && text.length < resolved.minLength) {
      return { omit: true, errors: { [path]: `حداقل ${resolved.minLength} کاراکتر لازم است.` } };
    }
    if (resolved.maxLength !== undefined && text.length > resolved.maxLength) {
      return { omit: true, errors: { [path]: `حداکثر ${resolved.maxLength} کاراکتر مجاز است.` } };
    }
    if (resolved.enum && !resolved.enum.map(String).includes(text)) {
      return { omit: true, errors: { [path]: "مقدار انتخاب‌شده معتبر نیست." } };
    }
    return { value: text, errors: {} };
  }

  if (kind === "integer" || kind === "number") {
    const numeric = typeof value === "number" ? value : Number(String(value).trim());
    if (!Number.isFinite(numeric) || (kind === "integer" && !Number.isInteger(numeric))) {
      return { omit: true, errors: { [path]: "عدد معتبر وارد کنید." } };
    }
    if (resolved.minimum !== undefined && numeric < resolved.minimum) {
      return { omit: true, errors: { [path]: `حداقل مقدار ${resolved.minimum} است.` } };
    }
    if (resolved.maximum !== undefined && numeric > resolved.maximum) {
      return { omit: true, errors: { [path]: `حداکثر مقدار ${resolved.maximum} است.` } };
    }
    return { value: numeric, errors: {} };
  }

  if (kind === "array") {
    const rawItems = Array.isArray(value)
      ? value
      : String(value)
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
    const itemSchema = resolved.items ?? { type: "string" };
    const items: unknown[] = [];
    const errors: Record<string, string> = {};
    rawItems.forEach((item, index) => {
      const child = validateValue(itemSchema, item, root, `${path}.${index}`);
      Object.assign(errors, child.errors);
      if (!child.omit && child.value !== undefined) items.push(child.value);
    });
    if (Object.keys(errors).length > 0) return { omit: true, errors };
    return { value: items, errors: {} };
  }

  return { value, errors: {} };
}

export function validateAndBuild(
  schema: JsonSchema | null | undefined,
  values: Record<string, unknown>,
): ValidationResult {
  if (!schema) return { payload: { ...values }, errors: {} };
  const root = schema;
  const resolved = resolveSchema(schema, root);
  const required = new Set(resolved.required ?? []);
  const payload: Record<string, unknown> = {};
  const errors: Record<string, string> = {};

  for (const [key, prop] of Object.entries(resolved.properties ?? {})) {
    const child = validateValue(prop, values[key], root, key);
    Object.assign(errors, child.errors);
    if (!child.omit && child.value !== undefined) payload[key] = child.value;
    if (required.has(key) && (child.omit || child.value === undefined) && !errors[key]) {
      const nested = Object.keys(child.errors).some((item) => item === key || item.startsWith(`${key}.`));
      if (!nested) errors[key] = "این فیلد الزامی است.";
    }
  }

  return { payload, errors };
}

function enumText(value: string): string {
  return ENUM_LABELS[value] ?? value;
}

function formatPdfValue(
  value: unknown,
  schema: JsonSchema | undefined,
  root: JsonSchema | undefined,
  depth: number,
): string {
  if (value === null || value === undefined) return "—";
  const resolved = schema ? resolveSchema(schema, root ?? schema) : undefined;

  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "string") return enumText(value);

  if (Array.isArray(value)) {
    const itemSchema = resolved?.items;
    const primitive = value.every(
      (item) => item === null || item === undefined || typeof item !== "object",
    );
    if (primitive) {
      return value
        .map((item) => formatPdfValue(item, itemSchema, root, depth))
        .join("، ");
    }
    return value
      .map((item, index) => {
        const body = formatPdfValue(item, itemSchema, root, depth + 1);
        const indented = body
          .split("\n")
          .map((line) => `  ${line}`)
          .join("\n");
        return `#${index + 1}\n${indented}`;
      })
      .join("\n");
  }

  if (isRecord(value)) {
    return Object.entries(value)
      .map(([key, child]) => {
        const propSchema = resolved?.properties?.[key];
        const label =
          propSchema || FIELD_LABELS[key] ? getFieldLabel(key, propSchema) : key;
        const formatted = formatPdfValue(child, propSchema, root, depth + 1);
        if (isRecord(child) || (Array.isArray(child) && child.some((item) => isRecord(item)))) {
          const indented = formatted
            .split("\n")
            .map((line) => `  ${line}`)
            .join("\n");
          return `${label}:\n${indented}`;
        }
        return `${label}: ${formatted}`;
      })
      .join("\n");
  }

  return String(value);
}

export function stringifyForPdf(
  value: unknown,
  schema?: JsonSchema | null,
  root?: JsonSchema | null,
): string {
  return formatPdfValue(value, schema ?? undefined, root ?? schema ?? undefined, 0);
}

export interface SchemaFieldInfo {
  key: string;
  label: string;
  required: boolean;
  description?: string;
  kind: string;
}

export function listSchemaFields(
  schema: JsonSchema | null | undefined,
): SchemaFieldInfo[] {
  if (!schema) return [];
  const resolved = resolveSchema(schema, schema);
  if (!resolved.properties) return [];
  const required = new Set(resolved.required ?? []);
  return Object.entries(resolved.properties).map(([key, prop]) => {
    const propResolved = resolveSchema(prop, schema);
    return {
      key,
      label: getFieldLabel(key, propResolved.title ? propResolved : prop),
      required: required.has(key),
      description: prop.description ?? propResolved.description,
      kind: propResolved.enum ? "enum" : propResolved.type ?? "",
    };
  });
}
