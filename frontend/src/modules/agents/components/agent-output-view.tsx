"use client";

import { useState } from "react";
import { AlertTriangle, Check, ChevronDown, Copy } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/cn";
import {
  getFieldLabel,
  resolveSchema,
  type JsonSchema,
} from "../lib/json-schema"; // مسیر فایل اسکیمای خودتان را اینجا بگذارید

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const ENUM_LABELS: Record<string, string> = {
  ok: "موفق",
  partial: "ناقص",
  failed: "ناموفق",
  instagram: "اینستاگرام",
  telegram: "تلگرام",
  linkedin: "لینکدین",
  x: "ایکس",
  fa: "فارسی",
  en: "انگلیسی",
};

const STATUS_STYLE: Record<string, string> = {
  ok: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  partial: "bg-amber-50 text-amber-700 ring-amber-200",
  failed: "bg-destructive/10 text-destructive ring-destructive/30",
};

// فیلدهایی که با چیدمان اختصاصی نمایش داده می‌شوند
const HANDLED = new Set([
  "status",
  "text",
  "content",
  "hashtags",
  "warnings",
  "char_count",
  "max_chars",
  "stats",
]);

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isPrimitive = (v: unknown) => v === null || typeof v !== "object";

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard در دسترس نیست */
    }
  };
  return { copied, copy };
}

function CopyButton({ text, label = "کپی" }: { text: string; label?: string }) {
  const { copied, copy } = useCopy(text);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-8 gap-1.5 text-xs"
      onClick={() => void copy()}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-emerald-600" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
      {copied ? "کپی شد" : label}
    </Button>
  );
}

function formatPrimitive(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "بله" : "خیر";
  if (typeof value === "number") return value.toLocaleString("fa-IR");
  return ENUM_LABELS[String(value)] ?? String(value);
}

/* ------------------------------------------------------------------ */
/* generic renderer (برای هر ساختار ناشناخته)                         */
/* ------------------------------------------------------------------ */

function GenericValue({
  value,
  schema,
  root,
}: {
  value: unknown;
  schema?: JsonSchema;
  root?: JsonSchema;
}) {
  const resolved = schema ? resolveSchema(schema, root ?? schema) : undefined;

  if (isPrimitive(value)) {
    const text = formatPrimitive(value);
    const isUrl = typeof value === "string" && /^https?:\/\//.test(value);
    return isUrl ? (
      <a
        href={value as string}
        target="_blank"
        rel="noreferrer"
        dir="ltr"
        className="break-all text-primary underline-offset-4 hover:underline"
      >
        {text}
      </a>
    ) : (
      <span className="whitespace-pre-wrap leading-7">{text}</span>
    );
  }

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-muted-foreground">—</span>;
    if (value.every(isPrimitive)) {
      return (
        <div className="flex flex-wrap gap-1.5">
          {value.map((v, i) => (
            <span key={i} className="rounded-md bg-muted px-2 py-0.5 text-xs">
              {formatPrimitive(v)}
            </span>
          ))}
        </div>
      );
    }
    return (
      <div className="space-y-2">
        {value.map((item, i) => (
          <div key={i} className="rounded-lg border border-border/60 bg-muted/20 p-3">
            <GenericValue value={item} schema={resolved?.items} root={root} />
          </div>
        ))}
      </div>
    );
  }

  if (isRecord(value)) {
    return (
      <dl className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-[8rem_1fr]">
        {Object.entries(value).map(([key, child]) => {
          const propSchema = resolved?.properties?.[key];
          return (
            <div key={key} className="contents">
              <dt className="text-xs text-muted-foreground sm:pt-0.5">
                {getFieldLabel(key, propSchema)}
              </dt>
              <dd className="min-w-0 text-sm">
                <GenericValue value={child} schema={propSchema} root={root} />
              </dd>
            </div>
          );
        })}
      </dl>
    );
  }

  return <span>{String(value)}</span>;
}

/* ------------------------------------------------------------------ */
/* main                                                                */
/* ------------------------------------------------------------------ */

export function AgentOutputView({
  result,
  schema,
}: {
  result: unknown;
  /** اسکیمای خروجی ایجنت (اختیاری؛ برای برچسب فارسی فیلدها) */
  schema?: JsonSchema | null;
}) {
  const [showRaw, setShowRaw] = useState(false);
  const root = schema ?? undefined;

  // اگر خروجی شیء نبود، فقط به‌صورت متن نشان بده
  if (!isRecord(result)) {
    return (
      <div className="rounded-xl border border-border/60 bg-card p-4 text-sm">
        <GenericValue value={result} />
      </div>
    );
  }

  // بعضی ایجنت‌ها خروجی را داخل data می‌گذارند
  const data = isRecord(result.data) && !result.text ? result.data : result;

  const status = typeof data.status === "string" ? data.status : undefined;
  const mainText =
    typeof data.text === "string"
      ? data.text
      : typeof data.content === "string"
        ? data.content
        : undefined;
  const hashtags = Array.isArray(data.hashtags) ? (data.hashtags as string[]) : [];
  const warnings = Array.isArray(data.warnings) ? (data.warnings as unknown[]) : [];
  const charCount = typeof data.char_count === "number" ? data.char_count : undefined;
  const maxChars = typeof data.max_chars === "number" ? data.max_chars : undefined;
  const stats = isRecord(data.stats) ? data.stats : undefined;

  const rest = Object.entries(data).filter(([k, v]) => {
    if (HANDLED.has(k)) return false;
    return v !== null && v !== undefined && v !== "";
  });

  const overLimit =
    charCount !== undefined && maxChars !== undefined && charCount > maxChars;

  return (
    <div className="space-y-4">
      {/* نوار وضعیت */}
      {(status || charCount !== undefined) && (
        <div className="flex flex-wrap items-center gap-2">
          {status && (
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ring-1",
                STATUS_STYLE[status] ?? "bg-muted text-muted-foreground ring-border",
              )}
            >
              {ENUM_LABELS[status] ?? status}
            </span>
          )}
          {charCount !== undefined && (
            <span
              className={cn(
                "text-xs tabular-nums",
                overLimit ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {charCount.toLocaleString("fa-IR")}
              {maxChars !== undefined && ` از ${maxChars.toLocaleString("fa-IR")}`} کاراکتر
            </span>
          )}
        </div>
      )}

      {/* هشدارها */}
      {warnings.length > 0 && (
        <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <ul className="space-y-1">
            {warnings.map((w, i) => (
              <li key={i}>{String(w)}</li>
            ))}
          </ul>
        </div>
      )}

      {/* متن اصلی */}
      {mainText && (
        <section className="rounded-xl border border-border/60 bg-card">
          <header className="flex items-center justify-between border-b border-border/60 px-4 py-1.5">
            <h3 className="text-sm font-semibold">
              {getFieldLabel(
                "text" in data ? "text" : "content",
                resolveSchema(schema ?? undefined).properties?.[
                  "text" in data ? "text" : "content"
                ],
              )}
            </h3>
            <CopyButton text={mainText} />
          </header>
          <p className="whitespace-pre-wrap px-4 py-4 text-[15px] leading-8">
            {mainText}
          </p>
        </section>
      )}

      {/* هشتگ‌ها */}
      {hashtags.length > 0 && (
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              {getFieldLabel("hashtags")}
            </h3>
            <CopyButton
              text={hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`)).join(" ")}
              label="کپی همه"
            />
          </div>
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {hashtags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-primary/10 px-2.5 py-1 text-xs text-primary"
              >
                {tag.startsWith("#") ? tag : `#${tag}`}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* آمار */}
      {stats && (
        <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(stats).map(([key, value]) => (
            <div
              key={key}
              className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
            >
              <div className="text-lg font-bold tabular-nums">
                {formatPrimitive(value)}
              </div>
              <div className="text-[11px] text-muted-foreground">
                {getFieldLabel(key)}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* بقیه فیلدها (items، summary، ...) */}
      {rest.map(([key, value]) => {
        const propSchema = resolveSchema(schema ?? undefined).properties?.[key];
        return (
          <section key={key} className="space-y-2">
            <h3 className="text-sm font-semibold">{getFieldLabel(key, propSchema)}</h3>
            <div className="rounded-xl border border-border/60 bg-card p-3 text-sm">
              <GenericValue value={value} schema={propSchema} root={root} />
            </div>
          </section>
        );
      })}

      {/* JSON خام */}
      <div>
        <button
          type="button"
          onClick={() => setShowRaw((v) => !v)}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ChevronDown
            className={cn("h-3.5 w-3.5 transition-transform", showRaw && "rotate-180")}
          />
          {showRaw ? "پنهان کردن JSON" : "نمایش JSON خام"}
        </button>
        {showRaw && (
          <pre
            dir="ltr"
            className="mt-2 max-h-72 overflow-auto rounded-lg bg-muted p-3 text-[11px] leading-5"
          >
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}