const FA = "۰۱۲۳۴۵۶۷۸۹";
const AR = "٠١٢٣٤٥٦٧٨٩";

export const toLatinDigits = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));

export const faNumber = (n: number | null | undefined) =>
  new Intl.NumberFormat("fa-IR").format(n ?? 0);

export const faDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(iso)) : "—";