import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveSchema,
  getSchemaKind,
  getFieldLabel,
  getEnumOptions,
  buildInitialValues,
  validateAndBuild,
  stringifyForPdf,
} from "../src/modules/agents/lib/json-schema.ts";

const contentInput = {
  additionalProperties: false,
  properties: {
    trace: { default: false, title: "Trace", type: "boolean" },
    brief: { maxLength: 2000, minLength: 3, title: "Brief", type: "string" },
    platform: {
      default: "instagram",
      enum: ["instagram", "telegram", "linkedin", "x"],
      title: "Platform",
      type: "string",
    },
    format: {
      default: "caption",
      enum: ["caption", "post", "carousel", "reel_script"],
      title: "Format",
      type: "string",
    },
    tone: {
      default: "brand",
      enum: ["brand", "casual", "formal", "humorous"],
      title: "Tone",
      type: "string",
    },
    max_chars: {
      anyOf: [{ maximum: 5000, minimum: 50, type: "integer" }, { type: "null" }],
      default: null,
      title: "Max Chars",
    },
    language: {
      default: "fa",
      enum: ["fa", "en"],
      title: "Language",
      type: "string",
    },
    cta: { default: true, title: "Cta", type: "boolean" },
  },
  required: ["brief"],
  title: "ContentRequest",
  type: "object",
};

const researchInput = {
  additionalProperties: false,
  properties: {
    trace: { default: false, title: "Trace", type: "boolean" },
    topic: { maxLength: 200, minLength: 2, title: "Topic", type: "string" },
    count: {
      default: 5,
      maximum: 30,
      minimum: 1,
      title: "Count",
      type: "integer",
    },
    language: {
      default: "en",
      enum: ["en", "fa"],
      title: "Language",
      type: "string",
    },
    use_cache: { default: true, title: "Use Cache", type: "boolean" },
    async: { default: false, title: "Async", type: "boolean" },
  },
  required: ["topic"],
  title: "ResearchRequest",
  type: "object",
};

const genericInput = {
  additionalProperties: false,
  properties: {
    trace: { default: false, title: "Trace", type: "boolean" },
    task: { minLength: 1, title: "Task", type: "string" },
  },
  required: ["task"],
  title: "GenericRunRequest",
  type: "object",
};

const contentOutput = {
  $defs: {
    ContentData: {
      properties: {
        platform: { title: "Platform", type: "string" },
        format: { title: "Format", type: "string" },
        text: { title: "Text", type: "string" },
        char_count: { title: "Char Count", type: "integer" },
        hashtags: { items: { type: "string" }, title: "Hashtags", type: "array" },
        cta: {
          anyOf: [{ type: "string" }, { type: "null" }],
          default: null,
          title: "Cta",
        },
        warnings: {
          items: { $ref: "#/$defs/ContentWarning" },
          title: "Warnings",
          type: "array",
        },
      },
      required: ["platform", "format", "text", "char_count"],
      title: "ContentData",
      type: "object",
    },
    ContentWarning: {
      properties: {
        kind: { title: "Kind", type: "string" },
        detail: { title: "Detail", type: "string" },
      },
      required: ["kind", "detail"],
      title: "ContentWarning",
      type: "object",
    },
  },
  properties: {
    agent: { const: "content", default: "content", title: "Agent", type: "string" },
    status: {
      default: "ok",
      enum: ["ok", "partial", "failed"],
      title: "Status",
      type: "string",
    },
    content: {
      anyOf: [{ type: "string" }, { type: "null" }],
      default: null,
      title: "Content",
    },
    data: {
      anyOf: [{ $ref: "#/$defs/ContentData" }, { type: "null" }],
      default: null,
    },
    steps: { default: 0, title: "Steps", type: "integer" },
    tool_calls: { default: 0, title: "Tool Calls", type: "integer" },
  },
  title: "ContentResponse",
  type: "object",
};

test("resolveSchema follows $ref inside $defs and unwraps nullable anyOf", () => {
  const data = resolveSchema(contentOutput.properties.data, contentOutput);
  assert.equal(data.type, "object");
  assert.equal(data.title, "ContentData");
  assert.ok(data.properties.text);

  const maxChars = resolveSchema(contentInput.properties.max_chars, contentInput);
  assert.equal(maxChars.type, "integer");
  assert.equal(getSchemaKind(contentInput.properties.max_chars, contentInput), "integer");
});

test("resolveSchema supports #/components/schemas pointers and unknown refs degrade to empty", () => {
  const root = {
    components: { schemas: { Item: { type: "string", title: "Item" } } },
  };
  const item = resolveSchema({ $ref: "#/components/schemas/Item" }, root);
  assert.equal(item.title, "Item");

  const missing = resolveSchema({ $ref: "#/components/schemas/Nope" }, root);
  assert.deepEqual(missing, {});
});

test("buildInitialValues applies defaults and keeps empty values for unset fields", () => {
  assert.deepEqual(buildInitialValues(contentInput), {
    trace: false,
    brief: "",
    platform: "instagram",
    format: "caption",
    tone: "brand",
    max_chars: "",
    language: "fa",
    cta: true,
  });
  assert.deepEqual(buildInitialValues(null), {});
  assert.deepEqual(buildInitialValues(undefined), {});
});

test("validateAndBuild sends valid content payload and coerces numbers", () => {
  const { payload, errors } = validateAndBuild(contentInput, {
    ...buildInitialValues(contentInput),
    brief: "یک بریف کامل برای تست",
    platform: "telegram",
    max_chars: "120",
  });

  assert.deepEqual(errors, {});
  assert.deepEqual(payload, {
    trace: false,
    brief: "یک بریف کامل برای تست",
    platform: "telegram",
    format: "caption",
    tone: "brand",
    language: "fa",
    cta: true,
    max_chars: 120,
  });
});

test("validateAndBuild skips empty optional fields and reports required/min/max errors", () => {
  const empty = validateAndBuild(contentInput, {
    ...buildInitialValues(contentInput),
  });
  assert.ok(empty.errors.brief);
  assert.equal(empty.payload.brief, undefined);

  const short = validateAndBuild(contentInput, {
    ...buildInitialValues(contentInput),
    brief: "ab",
  });
  assert.ok(short.errors.brief);

  const belowMin = validateAndBuild(contentInput, {
    ...buildInitialValues(contentInput),
    brief: "یک بریف درست",
    max_chars: "20",
  });
  assert.ok(belowMin.errors.max_chars);
  assert.equal(belowMin.payload.max_chars, undefined);

  const notInteger = validateAndBuild(contentInput, {
    ...buildInitialValues(contentInput),
    brief: "یک بریف درست",
    max_chars: "12.5",
  });
  assert.ok(notInteger.errors.max_chars);
});

test("validateAndBuild handles booleans, defaults and the async research flag", () => {
  const { payload, errors } = validateAndBuild(researchInput, {
    ...buildInitialValues(researchInput),
    topic: "ريلز هوش مصنوعی",
    count: "12",
    async: true,
  });

  assert.deepEqual(errors, {});
  assert.deepEqual(payload, {
    trace: false,
    topic: "ريلز هوش مصنوعی",
    count: 12,
    language: "en",
    use_cache: true,
    async: true,
  });
});

test("validateAndBuild supports the generic task payload", () => {
  const missing = validateAndBuild(genericInput, { task: "   ", trace: true });
  assert.ok(missing.errors.task);

  const ok = validateAndBuild(genericInput, { task: "بررسی متن", trace: true });
  assert.deepEqual(ok.payload, { trace: true, task: "بررسی متن" });
});

test("validateAndBuild converts comma-separated arrays and nested objects", () => {
  const schema = {
    type: "object",
    properties: {
      tags: { type: "array", items: { type: "string" }, title: "Tags" },
      nums: { type: "array", items: { type: "integer" }, title: "Nums" },
      stats: {
        type: "object",
        title: "Stats",
        properties: { found: { type: "integer", title: "Found" } },
        required: ["found"],
      },
    },
    required: ["stats"],
  };
  const { payload, errors } = validateAndBuild(schema, {
    tags: "a, b ,, c",
    nums: "1, 2, 3",
    stats: { found: "3" },
  });
  assert.deepEqual(errors, {});
  assert.deepEqual(payload, {
    tags: ["a", "b", "c"],
    nums: [1, 2, 3],
    stats: { found: 3 },
  });

  const nestedMissing = validateAndBuild(schema, { stats: {} });
  assert.ok(nestedMissing.errors["stats.found"]);
});

test("labels and enum options are localized", () => {
  assert.equal(getFieldLabel("max_chars"), "حداکثر کاراکتر");
  assert.equal(getFieldLabel("task"), "تسک / بریف");
  assert.equal(getFieldLabel("custom", { title: "فیلد خاص" }), "فیلد خاص");
  assert.equal(getFieldLabel("some_field"), "Some Field");

  const options = getEnumOptions(contentInput.properties.platform, contentInput);
  assert.deepEqual(options, [
    { value: "instagram", label: "اینستاگرام" },
    { value: "telegram", label: "تلگرام" },
    { value: "linkedin", label: "لینکدین" },
    { value: "x", label: "ایکس" },
  ]);
});

test("stringifyForPdf renders nested data with labels and numbered items", () => {
  const dataSchema = resolveSchema(contentOutput.properties.data, contentOutput);
  const text = stringifyForPdf(
    {
      platform: "instagram",
      hashtags: ["a", "b"],
      warnings: [{ kind: "length", detail: "too short" }],
    },
    dataSchema,
    contentOutput,
  );

  assert.match(text, /پلتفرم/);
  assert.match(text, /اینستاگرام/);
  assert.match(text, /a، b/);
  assert.match(text, /#1/);
});

test("stringifyForPdf handles primitives, null and unknown-shaped objects", () => {
  assert.equal(stringifyForPdf(null), "—");
  assert.equal(stringifyForPdf(12), "12");
  assert.equal(stringifyForPdf("متن"), "متن");
  assert.match(stringifyForPdf({ a: 1, b: { c: true } }), /a: 1/);
});
