/**
 * توکن‌ها دیگر در دسترس جاوااسکریپت نیستند: بک‌اند آن‌ها را در کوکی HttpOnly می‌گذارد.
 * اینجا فقط این موارد نگه‌داری می‌شود:
 *  - hf_org  (localStorage): شناسهٔ سازمان فعال
 *  - hf_auth (کوکی ساده):    پرچم «احتمالاً وارد شده»؛ فقط برای proxy.ts و UI، حاوی توکن نیست.
 *    اعتبار واقعی نشست را همیشه سرور با کوکی HttpOnly می‌سنجد.
 */
const ORG = "hf_org";
const FLAG = "hf_auth";
const CSRF_COOKIE = "csrftoken"; // CSRF_COOKIE_NAME جنگو (پیش‌فرض)
const LEGACY_KEYS = ["hf_access", "hf_refresh"]; // نسخهٔ قبلی توکن‌ها را اینجا نگه می‌داشت

const isBrowser = () => typeof window !== "undefined";
let csrfToken: string | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((listener) => listener());
}

function readLocal(key: string): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: string | null) {
  if (!isBrowser()) return;
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* حالت private / سهمیه پر */
  }
}

function readCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split("; ")) {
    if (part.startsWith(prefix)) return decodeURIComponent(part.slice(prefix.length));
  }
  return null;
}

export const storage = {
  subscribe,

  /** آیا پرچم نشست وجود دارد؟ (فقط اشاره؛ اعتبار را سرور تعیین می‌کند) */
  hasSession: () => readCookie(FLAG) === "1",

  markSession() {
    if (!isBrowser()) return;
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    document.cookie = `${FLAG}=1; path=/; max-age=604800; samesite=lax${secure}`;
    notify();
  },

  /** توکن masked پاسخ API بر cookie خام اولویت دارد. */
  getCsrfToken: () => csrfToken ?? readCookie(CSRF_COOKIE),

  setCsrfToken(token: string | null) {
    csrfToken = token;
  },

  getOrgId(): string | null {
    const v = readLocal(ORG);
    return v || null;
  },

  setOrgId(id: string | null) {
    writeLocal(ORG, id === null ? null : String(id));
    notify();
  },

  /** حذف توکن‌های باقی‌مانده از نسخهٔ قبلی (کاربرانی که قبلاً وارد شده بودند) */
  purgeLegacyTokens() {
    LEGACY_KEYS.forEach((k) => writeLocal(k, null));
  },

  clear() {
    writeLocal(ORG, null);
    this.purgeLegacyTokens();
    this.setCsrfToken(null);
    if (isBrowser()) document.cookie = `${FLAG}=; path=/; max-age=0`;
    notify();
  },
};