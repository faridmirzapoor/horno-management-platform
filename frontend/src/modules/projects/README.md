# ماژول Projects

## ساختار
- `types/` — مدلهای دامنه (Project → Content → Task)
- `api/` — توابع HTTP خام (بدون state)
- `queries/keys.ts` — کلیدهای TanStack Query
- `hooks/` — hooks مبتنی بر query/mutation
- `stores/` — Zustand (فقط UI state مثل expand)
- `components/` — board / project / content / task
- `views/` — کامپوننتهای سطح صفحه که `app/**/page.tsx` رندر میکند

## قواعد
1. تغییر وضعیت تسک فقط از `POST /tasks/{id}/transition/`.
2. `GET /projects/` قالب `{ results: [...] }` برمیگرداند (بدون count).
3. `DELETE`ها ۲۰۰ + `DetailResponse` هستند.
4. ترتیب کانتنتها با `PATCH .../contents/{id}/` و فیلد `order`.
5. کانبان فقط grouping سمت کلاینت است؛ endpoint حرکت وجود ندارد.
