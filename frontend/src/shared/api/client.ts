import { storage } from "@/core/auth/storage";

const PREFIX = "/api/v1";

/**
 * مرورگر همیشه با origin همین صفحه حرف می‌زند و next.config.ts درخواست‌های /api/v1 را
 * به بک‌اند پروکسی می‌کند؛ بنابراین کوکی‌ها first-party هستند و CORS لازم نیست.
 * (BACKEND_URL فقط سمت سرور Next خوانده می‌شود.)
 */
const SERVER_ORIGIN = (process.env.BACKEND_URL ?? "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string> = {},
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Params = Record<string, string | number | boolean | null | undefined>;

interface Options {
  params?: Params;
  body?: unknown;
  /**
   * پاسخ ۴۰۱ را به پایان نشست تعبیر کند (پیش‌فرض true).
   * endpointهای عمومی مثل ورود، ثبت‌نام و بررسی دعوت false می‌گیرند؛
   * درخواست‌های ناامن همچنان CSRF می‌فرستند.
   */
  auth?: boolean;
  signal?: AbortSignal;
}

const FALLBACK: Record<number, string> = {
  0: "ارتباط با سرور برقرار نشد",
  400: "اطلاعات واردشده معتبر نیست",
  401: "نشست شما منقضی شده است",
  403: "به این بخش دسترسی ندارید",
  404: "مورد درخواستی پیدا نشد",
  429: "تعداد درخواست‌ها زیاد است، کمی بعد تلاش کنید",
  500: "خطای داخلی سرور",
};

const UNSAFE = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function firstMessage(v: unknown): string | undefined {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return firstMessage(v[0]);
  if (v && typeof v === "object") return firstMessage(Object.values(v)[0]);
  return undefined;
}

function parseError(status: number, data: unknown): ApiError {
  const obj = data && typeof data === "object" ? (data as Record<string, unknown>) : {};
  const src = obj.errors && typeof obj.errors === "object" ? (obj.errors as Record<string, unknown>) : obj;

  const fieldErrors: Record<string, string> = {};
  for (const [k, v] of Object.entries(src)) {
    if (k === "detail" || k === "code") continue;
    const m = firstMessage(v);
    if (m) fieldErrors[k] = m;
  }

  const message =
    (typeof obj.detail === "string" && obj.detail) ||
    Object.values(fieldErrors)[0] ||
    FALLBACK[status] ||
    "خطای ناشناخته";

  return new ApiError(status, message, fieldErrors, typeof obj.code === "string" ? obj.code : undefined);
}

function baseOrigin() {
  return typeof window !== "undefined" ? window.location.origin : SERVER_ORIGIN;
}

/**
 * «/» انتهای مسیر حذف می‌شود تا Next ریدایرکت ۳۰۸ نزند؛
 * rewrite در next.config.ts دوباره «/» را برای جنگو اضافه می‌کند.
 */
function buildUrl(path: string, params?: Params) {
  const url = new URL(`${PREFIX}${path.replace(/\/+$/, "")}`, baseOrigin());
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

// ---------------------------------------------------------------- CSRF

let csrfPending: Promise<string> | null = null;

/** کوکی csrftoken را از سرور می‌گیرد (اگر نباشد یا force شود). */
function ensureCsrf(force = false): Promise<string> {
  const current = storage.getCsrfToken();
  if (!force && current) return Promise.resolve(current);
  if (csrfPending) return csrfPending;

  const pending = (async () => {
    let res: Response;
    try {
      res = await fetch(buildUrl("/accounts/csrf/"), {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") throw error;
      throw new ApiError(0, FALLBACK[0]);
    }

    const text = await res.text();
    const data = parseJson(text);
    if (!res.ok) throw parseError(res.status, data);

    const token =
      data && typeof data === "object" && "csrf_token" in data &&
      typeof data.csrf_token === "string"
        ? data.csrf_token
        : null;
    if (!token) throw new ApiError(res.status, "دریافت توکن امنیتی ناموفق بود");

    storage.setCsrfToken(token);
    return token;
  })();

  csrfPending = pending;
  void pending.then(
    () => {
      if (csrfPending === pending) csrfPending = null;
    },
    () => {
      if (csrfPending === pending) csrfPending = null;
    },
  );
  return pending;
}

function parseJson(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isCsrfError(data: unknown, responseText: string): boolean {
  if (responseText.toLowerCase().includes("csrf")) return true;
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;
  return (
    (typeof obj.detail === "string" && obj.detail.toLowerCase().includes("csrf")) ||
    (typeof obj.code === "string" && obj.code.toLowerCase().includes("csrf"))
  );
}

function sessionExpired() {
  storage.clear();
  if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
    if (window.location.pathname.startsWith("/invitations/")) {
      window.location.replace("/login");
      return;
    }
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.replace(`/login?next=${next}`);
  }
}

// ---------------------------------------------------------------- Request

interface Attempt {
  csrf?: boolean;
}

async function request<T>(
  method: string,
  path: string,
  opts: Options = {},
  attempt: Attempt = {},
): Promise<T> {
  const { auth = true } = opts;
  const unsafe = UNSAFE.has(method);
  const isFormData =
    typeof FormData !== "undefined" && opts.body instanceof FormData;
  const body: BodyInit | undefined =
    opts.body === undefined
      ? undefined
      : typeof FormData !== "undefined" && opts.body instanceof FormData
        ? opts.body
        : JSON.stringify(opts.body);

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (opts.body !== undefined && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (unsafe) {
    headers["X-CSRFToken"] = await ensureCsrf();
  }

  let res: Response;
  try {
    res = await fetch(buildUrl(path, opts.params), {
      method,
      headers,
      credentials: "include",
      body,
      signal: opts.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new ApiError(0, FALLBACK[0]);
  }

  const text = await res.text();
  const data = parseJson(text);

  if (res.status === 401 && auth) sessionExpired();

  if (
    res.status === 403 &&
    unsafe &&
    !attempt.csrf &&
    isCsrfError(data, text)
  ) {
    await ensureCsrf(true);
    return request<T>(method, path, opts, { ...attempt, csrf: true });
  }

  if (!res.ok) throw parseError(res.status, data);
  if (
    data &&
    typeof data === "object" &&
    "csrf_token" in data &&
    typeof data.csrf_token === "string"
  ) {
    storage.setCsrfToken(data.csrf_token);
  }
  if (res.status === 204 || !text) return undefined as T;
  return data as T;
}

export const api = {
  get: <T>(path: string, opts?: Options) => request<T>("GET", path, opts),
  post: <T>(path: string, body?: unknown, opts?: Options) => request<T>("POST", path, { ...opts, body }),
  put: <T>(path: string, body?: unknown, opts?: Options) => request<T>("PUT", path, { ...opts, body }),
  patch: <T>(path: string, body?: unknown, opts?: Options) => request<T>("PATCH", path, { ...opts, body }),
  delete: <T>(path: string, opts?: Options) => request<T>("DELETE", path, opts),
};