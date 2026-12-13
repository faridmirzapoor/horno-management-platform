# راهنمای بازسازی فرانت‌اند HiFlow

این سند مشخصات قابل‌مشاهده‌ی فرانت‌اند فعلی HiFlow را برای استفاده به‌عنوان الگوی یک پروژه‌ی جدید ثبت می‌کند. هدف، بازسازی همان زبان بصری، چیدمان، معماری و قراردادهای کدنویسی است؛ نام دامنه، متن‌ها، موجودیت‌ها، دسترسی‌ها و endpointهای پروژه‌ی جدید باید جایگزین شوند.

> **مبنای سند:** کد موجود در `frontend/src` و فایل‌های پیکربندی همین پروژه. هرجا مقدار طراحی به‌صورت token تعریف نشده و از نمونه‌های UI برداشت شده، با عنوان «الگوی مشاهده‌شده» مشخص شده است. این سند طراحی مفهومی را تعریف می‌کند و جایگزین بررسی کد و راهنمای نسخه‌ی نصب‌شده‌ی Next.js نیست.

## ۱. مشخصات فنی

| بخش | انتخاب فعلی |
|---|---|
| چارچوب | Next.js `16.4.6` با App Router |
| کتابخانه‌ی UI | React `19.3.0` |
| زبان | TypeScript با `strict: true` |
| استایل | Tailwind CSS `4.3.3` و CSS variables |
| اجزای UI | الگوی shadcn/ui، استایل `new-york`، مبتنی بر Radix UI |
| آیکون | `lucide-react` |
| داده و cache | TanStack React Query `5.x` |
| اعتبارسنجی فرم/داده | Zod `4.x` |
| کلاس‌های CSS | `clsx` و `tailwind-merge` از طریق helper پروژه |
| drag and drop | `@dnd-kit/*`؛ فقط برای قابلیت‌های لازم |
| خروجی PDF | `jspdf` و `jspdf-autotable`؛ فقط در صورت نیاز محصول |
| فونت فارسی | فایل محلی IRANYekan Variable در `src/app/fonts/IRANYekanXVF.woff2` |
| Node کانتینر | Node 20 Alpine در Dockerfile |
| خروجی Docker | Next.js standalone |

نسخه‌های دقیق پروژه‌ی جدید باید از manifest و lockfile همان پروژه خوانده شوند. وابستگی‌های اختیاری HiFlow را بدون نیاز محصول کپی نکنید.

## ۲. زبان بصری و توکن‌های طراحی

### ۲.۱ رنگ‌ها

مقادیر اصلی CSS در `src/app/globals.css` به شکل HSL و بدون تابع `hsl()` ذخیره شده‌اند؛ برای مثال `--primary: 221 83% 53%`. جدول زیر **تمام tokenهای رنگی تعریف‌شده در `:root` و `.dark`** را فهرست می‌کند. در `@theme inline` به utilityهای Tailwind با قالب `hsl(var(--token))` نگاشت می‌شوند.

| CSS token | Light HSL | Dark HSL | کاربرد |
|---|---:|---:|---|
| `background` | `0 0% 100%` | `222 47% 11%` | زمینه‌ی صفحه |
| `foreground` | `222 47% 11%` | `210 40% 98%` | متن/آیکون اصلی |
| `card` | `0 0% 100%` | `222 47% 13%` | سطح کارت |
| `card-foreground` | `222 47% 11%` | `210 40% 98%` | محتوای کارت |
| `popover` | `0 0% 100%` | `222 47% 13%` | سطح شناور |
| `popover-foreground` | `222 47% 11%` | `210 40% 98%` | محتوای سطح شناور |
| `primary` | `221 83% 53%` (`#2563EB`) | `217 91% 60%` | CTA، لینک و انتخاب فعال |
| `primary-foreground` | `0 0% 100%` | `222 47% 11%` | متن روی primary |
| `secondary` | `210 40% 96%` | `217 33% 17%` | سطح ثانویه |
| `secondary-foreground` | `222 47% 11%` | `210 40% 98%` | متن روی secondary |
| `muted` | `210 40% 96%` | `217 33% 17%` | سطح کم‌تاکید |
| `muted-foreground` | `215 16% 47%` | `215 20% 65%` | متن توضیحی |
| `accent` | `160 84% 39%` (`#10B981`) | `160 84% 45%` | accent سبز |
| `accent-foreground` | `0 0% 100%` | `222 47% 11%` | متن روی accent |
| `destructive` | `0 84% 60%` (`#EF4444`) | `0 63% 45%` | حذف/خطای خطرناک |
| `destructive-foreground` | `0 0% 100%` | `210 40% 98%` | متن روی destructive |
| `border` | `214 32% 91%` | `217 33% 20%` | خطوط دور و جداکننده |
| `input` | `214 32% 91%` | `217 33% 20%` | border ورودی |
| `ring` | `221 83% 53%` | `217 91% 60%` | focus ring |
| `sidebar` | `220 33% 98%` | `222 47% 11%` | زمینه‌ی سایدبار |
| `sidebar-foreground` | `222 47% 11%` | `210 40% 98%` | متن سایدبار |
| `sidebar-primary` | `221 83% 53%` | `217 91% 60%` | انتخاب/اکشن اصلی sidebar |
| `sidebar-primary-foreground` | `0 0% 100%` | `222 47% 11%` | متن روی sidebar primary |
| `sidebar-accent` | `210 40% 94%` | `217 33% 17%` | hover/active سطح منو |
| `sidebar-accent-foreground` | `222 47% 11%` | `210 40% 98%` | متن روی sidebar accent |
| `sidebar-border` | `214 32% 91%` | `217 33% 20%` | خط جداکننده‌ی sidebar |
| `sidebar-ring` | `221 83% 53%` | `217 91% 60%` | focus ring در sidebar |

توضیح palette در فایل CSS رنگ‌های تکمیلی را نیز نام می‌برد: Amber `#F59E0B` برای هشدار/اولویت، Sky `#0EA5E9` برای اطلاع‌رسانی و Slate `#64748B` برای خنثی. این سه در جدول tokenهای اصلی بالا به‌صورت CSS variable تعریف نشده‌اند؛ اگر از آن‌ها در محصول جدید استفاده می‌شود، نقش و dark variant را صریحاً تعریف کنید. معنای وضعیت را فقط با رنگ منتقل نکنید؛ label، آیکون یا متن هم لازم است.

کلاس `.dark` برای tokenهای بالا در CSS تعریف شده است. وجود tokenها به‌تنهایی به معنای وجود کلید تغییر تم یا اعمال خودکار dark mode نیست؛ provider، انتخاب preference و رفتار تم محصول جدید را جداگانه پیاده‌سازی و بررسی کنید. رنگ‌های literal موجود در برخی badgeهای feature نیز خارج از این token table هستند.

### ۲.۳ فونت و متن

- فونت اصلی IRANYekan Variable است؛ با `next/font/local` از مسیر `src/app/fonts/IRANYekanXVF.woff2` بارگذاری می‌شود.
- مقدار CSS variable آن `--font-iranyekan` است و در `--font-sans` پیش از `ui-sans-serif, system-ui, sans-serif` قرار می‌گیرد.
- برای فونت Variable، weight range صریح داده نشده است؛ `display: "swap"` و fallback سیستم تعریف شده‌اند.
- فایل فونت باید فقط در صورتی به محصول جدید منتقل شود که مجوز استفاده/توزیع آن برای آن محصول وجود داشته باشد؛ سند، مجوز حقوقی فونت را تعیین نمی‌کند.
- ریشه‌ی سند `lang="fa"` و `dir="rtl"` دارد.
- smoothing در سطح `html` فعال است. body رنگ‌های semantic را می‌گیرد، `line-height: 1.6` دارد و `rlig`/`calt` فعال هستند.
- اندازه‌هایی که در UI فعلی به‌وضوح دیده می‌شوند: متن اصلی کنترل‌ها غالباً `text-sm` (۱۴px)، عنوان‌های کوچک `text-base` (۱۶px)، متن کمکی `text-xs` (۱۲px)، labelهای فشرده `text-[11px]` و metadata خیلی کوچک `text-[10px]` است. این‌ها نمونه‌های کاربرد هستند، نه یک scale مستقل سفارشی.
- وزن‌های رایج: `font-medium` برای کنترل و badge، `font-semibold` برای عنوان/متن مهم، و `font-bold` یا `font-extrabold` برای برند/تاکید.

### ۲.۴ اندازه‌ها، فاصله‌ها و شکل‌ها

- `--radius: 0.75rem` (۱۲px)؛ مشتق‌های theme: `sm = radius - 4px`، `md = radius - 2px`، `lg = radius` و `xl = radius + 4px`.
- کارت‌ها و بخش‌های اصلی معمولاً `rounded-xl` (۱۶px در scale پیش‌فرض Tailwind 4) یا `rounded-md` هستند؛ کنترل‌های کوچک اغلب `rounded-md`/`rounded-lg` و badgeها `rounded-full` هستند.
- primitive مشترک `Button` و `Input` هر دو ارتفاع پیش‌فرض `h-10` (۴۰px) دارند؛ در بعضی فرم‌ها و فیلترهای feature از کنترل‌های خام `h-9` (۳۶px) و کنترل فشرده `h-8` (۳۲px) استفاده شده است. دکمه‌ی کوچک `h-8`، دکمه‌ی بزرگ `h-11` و دکمه‌ی آیکونی `h-9 w-9` است. آواتار عمومی `h-8 w-8` و برند `size-9` است.
- فاصله‌گذاری صفحه‌ی داشبورد: `p-4` در موبایل و `md:p-8` از breakpoint متوسط به بالا.
- محتوای داشبورد در container وسط‌چین با `w-full max-w-7xl` قرار دارد (حداکثر ۸۰rem).
- فاصله‌ی عمودی رایج بین بلوک‌های صفحه `space-y-4` است؛ ابزار فیلترها و نوارهای کوچک غالباً gap برابر ۲ یا ۳ دارند.
- کارت/جدول: مرز نازک semantic، پس‌زمینه‌ی `bg-card` و در سطوح خاص `border-border/60`؛ سایه‌ها کم و محدود به کارت/منوهای شناور هستند.
- Tailwind CSS 4 بدون breakpoint سفارشی استفاده شده؛ breakpointهای پیش‌فرض: `sm=40rem (640px)`, `md=48rem (768px)`, `lg=64rem (1024px)`, `xl=80rem (1280px)`, `2xl=96rem (1536px)`. spacing scale پیش‌فرض بر پایه‌ی `0.25rem (4px)` است؛ کلاس‌هایی مانند `p-4`، `gap-3` و `space-y-4` از همین مقیاس استفاده می‌کنند.
- اسکرول سفارشی کلاس `custom-scrollbar` دارد؛ یک تعریف واحد در `src/app/globals.css` برای WebKit و Firefox استفاده می‌شود (عرض ۶px و thumb مبتنی بر رنگ border).

اعداد بالا الگوی واقعی مشاهده‌شده هستند؛ همه‌ی آن‌ها CSS token سراسری نیستند. هنگام بازسازی، اول semantic tokenهای رنگ و radius را بسازید و اندازه‌های صفحه را با Tailwind utilities موجود بیان کنید.

## ۳. پوسته‌ی برنامه و responsive

### ۳.۱ پوسته‌ی عمومی

1. `src/app/layout.tsx` فونت، CSS عمومی، metadata، `lang/dir` و `Providers` را در layout ریشه تنظیم می‌کند.
2. `Providers` یک `QueryClient` پایدار در state می‌سازد و `QueryClientProvider` و `AuthProvider` را دور صفحه قرار می‌دهد. مقدار فعلی `refetchOnWindowFocus` عمومی React Query را خاموش می‌کند؛ query احراز هویت می‌تواند آن را به‌صورت موضعی روشن کند.
3. مسیرهای auth در route group مستقل `(auth)` هستند و یک صفحه‌ی متمرکز و ساده دارند.
4. مسیرهای داشبورد در `(dashboard)` قرار دارند و `AuthGuard`، سایدبار، تاپ‌بار، provider اعلان‌ها و main scroll container را می‌سازند.
5. مسیر عمومی `(public)` از layout داشبورد جدا است.

### ۳.۲ Dashboard shell

- ریشه از `SidebarProvider` استفاده می‌کند.
- سایدبار در **سمت راست** قرار دارد (`side="right"`)، در حالت desktop به آیکون جمع می‌شود (`collapsible="icon"`) و رنگ زمینه‌اش gradient بسیار ظریف از token سایدبار است.
- عرض‌های تعریف‌شده در `src/shared/ui/sidebar.tsx`: باز desktop برابر `16rem` (۲۵۶px)، موبایل `18rem` (۲۸۸px)، حالت آیکونی `3rem` (۴۸px). نوار سایدبار در موبایل به‌صورت panel/drawer نمایش داده می‌شود.
- هنگام تغییر وضعیت desktop، cookie با نام `sidebar_state` و `max-age` هفت‌روزه نوشته می‌شود؛ در پیاده‌سازی فعلی این component cookie را برای مقداردهی اولیه نمی‌خواند، بنابراین persistence پس از reload از همین کد تضمین نمی‌شود. وضعیت mobile جداگانه است. میانبر باز/بسته‌کردن `Ctrl+B` یا `Cmd+B` است.
- سایدبار سه قسمت دارد: برند در header، navigation در content، و منوی کاربر در footer؛ header/footer جداکننده‌ی ظریف دارند.
- تاپ‌بار sticky با ارتفاع `h-16` (۶۴px)، border پایین، پس‌زمینه‌ی نیمه‌شفاف و `backdrop-blur` است. دکمه‌ی منو، نام سازمان/بخش، اعتبار ایجنت و اعلان‌ها را در بر می‌گیرد.
- بخش اصلی `SidebarInset` با ارتفاع viewport (`h-svh`) و flex column است. محتوای صفحه در main مستقل scroll می‌شود و `min-h-0 flex-1 overflow-y-auto` دارد.
- container محتوای داشبورد: `mx-auto w-full max-w-7xl p-4 md:p-8`.

### ۳.۳ رفتار responsive

- Navigation و layout با breakpointهای پیش‌فرض Tailwind نوشته شده‌اند (در نمونه‌ها `md` برای tablet/desktop).
- در فهرست مشتریان، جدول فقط از `md` به بالا دیده می‌شود و موبایل از card list استفاده می‌کند؛ صرفاً کوچک‌کردن جدول مبنا نیست.
- نوارهای فیلتر و actionها wrap می‌شوند؛ متن‌های ناوبری truncate می‌شوند تا overflow ندهند.
- برای RTL از جهت‌گیری سند و کلاس‌های منطقی Tailwind مثل `ms-*`، `me-*`، `text-start` و `end-*` استفاده کنید؛ از left/right ثابت مگر برای رفتار کاملاً فیزیکی اجتناب کنید.
- برای breakpointهای واقعی هر کامپوننت، رفتار keyboard، focus و drawer، نمونه‌ی متناظر را ببینید و در مرورگر بررسی کنید.

## ۴. الگوی صفحه‌ها و اجزای UI

### صفحه‌ی لیست

ساختار معمول:

1. wrapper با فاصله‌ی عمودی `space-y-4`
2. `PageHeader`: عنوان، توضیح کوتاه و CTAهای مجاز
3. نوار فیلتر/جست‌وجو در صورت نیاز
4. وضعیت بارگذاری یا خطا با retry
5. `EmptyState` برای نتیجه‌ی خالی
6. جدول برای viewport بزرگ و card list برای موبایل، در صورت تناسب داده
7. dialogهای ساخت/ویرایش/حذف به‌صورت sibling در همان view

### جداول، کارت‌ها و فرم‌ها

- جدول در container با border و گوشه‌های گرد نگه داشته می‌شود؛ سطرها باید actionهای قابل‌دسترسی و متن overflow-safe داشته باشند.
- کارت‌های دامنه‌ای معمولاً `rounded-xl border bg-card` و padding فشرده دارند. کارت Kanban در نمونه‌ی موجود `w-72` با border، `rounded-lg` و shadow ملایم است.
- فرم‌های modal از اجزای مشترک `shared/ui` استفاده می‌کنند. عرض رایج Dialogها `sm:max-w-lg` است؛ فرم بزرگ‌تر `sm:max-w-2xl` و ارتفاع محدود با `max-h-[90vh] overflow-y-auto`.
- ورودی‌ها باید label قابل‌مشاهده، خطای سطح فیلد و وضعیت disabled/pending داشته باشند. خطاهای API را به پیام و `fieldErrors` نگاشت کنید؛ موفقیت mutation نباید خطا را پنهان کند.
- عملیات حذف destructive با `ConfirmDeleteDialog` و شرح پیامد/قابلیت بازگشت ارائه می‌شود.
- وضعیت‌ها و اولویت‌ها با badgeهای semantic، متن و نقطه/آیکون نمایش داده می‌شوند؛ رنگ‌های اختصاصی موجود در feature هم باید با tokenهای تم هماهنگ باشند.
- از اجزای موجود `src/shared/ui` و `src/shared/components` استفاده کنید، نه ساخت نسخه‌ی موازی در هر feature.

## ۵. معماری فولدرها

### ساختار ریشه‌ی فرانت‌اند

```text
frontend/
├── public/                 # دارایی‌های عمومی و فونت‌های public
├── src/
│   ├── app/                # routing، layoutها، pageها و Route Handlerهای Next
│   ├── core/               # قابلیت‌های زیربنایی برنامه
│   ├── layouts/            # shell و اجزای navigation
│   ├── modules/            # featureهای دامنه‌ای مستقل
│   ├── shared/             # UI، API و ابزارهای مشترک
│   └── ...
├── tests/                  # setup و تست‌های سراسری
├── components.json         # پیکربندی shadcn/ui و aliasها
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── Dockerfile
└── docker-compose.yml
```

### `src/app` — فقط routing و composition

```text
app/
├── layout.tsx
├── globals.css
├── providers.tsx
├── error.tsx
├── not-found.tsx
├── (auth)/
│   ├── layout.tsx
│   └── <auth-route>/page.tsx
├── (dashboard)/
│   ├── layout.tsx
│   └── dashboard/
│       └── <feature>/page.tsx
├── (public)/
│   └── page.tsx
└── api/                    # فقط Route Handlerهای BFF/نیازمند سرور
```

Route groupهای داخل پرانتز URL segment تولید نمی‌کنند. در این الگو `page.tsx`ها باریک‌اند: view ماژول را انتخاب و render می‌کنند؛ منطق پیچیده‌ی feature را داخل route page انباشته نکنید. برای routeهای پارامتری از segmentهای `[id]` و برای modalهای ناوبری فقط در صورت نیاز واقعی از parallel/intercepting routes استفاده کنید.

### `src/core` — قابلیت‌های cross-cutting

```text
core/
├── auth/       # provider، API هویت، storage، permission و guard
├── config/     # تنظیمات مرکزی
├── i18n/       # تنظیمات زبان/ترجمه در صورت استفاده
├── query/      # query defaults و الگوی cache
└── routing/    # helperهای مسیریابی در صورت وجود
```

اجزای `core` نباید به یک صفحه یا feature منفرد وابسته شوند. مرزهای امنیتی و permission در backend نیز باید enforce شوند؛ مخفی‌کردن دکمه در UI به‌تنهایی مجوز امنیتی نیست.

### `src/layouts` — پوسته‌ی ناوبری

فایل‌های فعلی شامل `app-sidebar.tsx`، `sidebar.tsx`، `sidebar-nav.tsx`، `nav-items.ts` و `topbar.tsx` هستند. اینجا فقط navigation و chrome مشترک برنامه قرار گیرد؛ محتوای feature وارد layout نشود.

### `src/modules/<feature>` — مرزبندی دامنه

الگوی کامل‌تر برای featureهایی مثل `projects`:

```text
modules/<feature>/
├── api/          # درخواست‌ها و تبدیل responseهای backend
├── components/   # اجزای UI مختص feature، در صورت نیاز با زیرپوشه
├── hooks/        # query/mutation و stateful behavior
├── queries/      # query keys و توابع cache
├── schemas/      # schemaهای Zod و ورودی/خروجی فرم
├── types/        # مدل‌های دامنه و DTOهای feature
├── views/        # ترکیب سطح صفحه، مصرف‌شده توسط app/**/page.tsx
├── utils/        # تبدیل/محاسبه‌ی دامنه‌ای خالص
└── stores/       # فقط state محلی UI در صورت نیاز واقعی
```

همه‌ی featureها لازم نیست همه‌ی این فولدرها را داشته باشند؛ پوشه‌ی خالی یا لایه‌ی نمایشی بی‌دلیل نسازید. زیرساخت `modules` فعلی شامل `accounts`، `agents`، `audit`، `authorization`، `capacity`، `customers`، `dashboard`، `notifications`، `organizations` و `projects` است.

**مسئولیت لایه‌ها:**

- `api`: فراخوانی `shared/api/client`، endpointها و تبدیل داده‌ی شبکه؛ بدون React/UI.
- `queries`: query keyهای پایدار و factoryهای مرتبط.
- `hooks`: اتصال API به TanStack Query؛ invalidate/update cache پس از mutation.
- `schemas`: اعتبارسنجی ورودی و type inference، نه تکرار دستی typeهای schema.
- `types`: typeهای دامنه؛ در صورت امکان DTO شبکه را از مدل UI تفکیک کنید.
- `components`: کامپوننت‌های قابل استفاده‌ی مجدد در همان feature.
- `views`: orchestration صفحه، state نمایشی، permission، empty/loading/error state.
- `utils`: توابع خالص و مستقل از React.
- `stores`: برای state ماندگار/مشترک UI فقط اگر state محلی کامپوننت یا URL مناسب نیست؛ از وابستگی جدید بدون دلیل خودداری شود.

### `src/shared` — کد مشترک بین featureها

```text
shared/
├── api/          # client، error و pagination
├── components/   # PageHeader، EmptyState، dialogها و stateهای مشترک
├── constants/
├── hooks/
├── lib/          # cn و helperهای عمومی
├── types/
├── ui/           # primitiveهای طراحی/shadcn
└── validators/
```

یک قابلیت را زمانی به `shared` منتقل کنید که واقعاً حداقل دو مصرف‌کننده‌ی مستقل داشته باشد و معنای دامنه‌ای feature خاص را به shared تحمیل نکند.

## ۶. قرارداد ارتباط با API و state

- client مرورگر درخواست‌ها را به `/api/v1` همان origin می‌فرستد؛ `next.config.ts` این مسیر را به `BACKEND_URL` rewrite می‌کند و slash پایانی را برای backend اضافه می‌کند.
- برای شبکه از helper مشترک `api` استفاده کنید تا error handling، کوکی و CSRF یکدست بمانند. در feature مستقیماً `fetch` نسازید مگر توجیه معماری مشخص داشته باشد.
- درخواست‌ها از `credentials: "include"` استفاده می‌کنند؛ session با cookie برقرار می‌شود و mutationهای ناامن CSRF می‌فرستند. endpoint عمومی با `auth: false` هم CSRF دارد؛ این گزینه فقط مدیریت پاسخ 401 را غیرفعال می‌کند.
- سازمان در مسیر endpoint مشخص می‌شود؛ API قرارداد عمومی برای header `X-Organization-ID` ندارد.
- `ApiError` شامل `status`، `message`، `fieldErrors` و `code` اختیاری است؛ این قرارداد را در view برای نمایش خطای قابل‌فهم مصرف کنید.
- داده‌ی سرور را با TanStack Query مدیریت کنید؛ query keyها را متمرکز و بعد از mutation cache را invalidate یا به‌روزرسانی کنید.
- ورودی/خروجی API را با typeهای روشن تایپ کنید؛ response backend را بدون بررسی با مدل فرم یکی نگیرید.
- بارگذاری، خطا، retry، empty و forbidden state باید در صفحه‌ی feature صریح باشند.
- قرارداد API این پروژه در `SaaS Platform API.yaml` است؛ endpoint و schema را از آن derive کنید. بخش‌های قدیمی HiFlow تا مهاجرت featureهای مربوطه، قرارداد معتبر backend محسوب نمی‌شوند.

## ۷. دسترسی، فرم و امنیت سمت UI

- دسترسی‌های UI در helperهای permission (مانند `Can` و `PageGuard`) متمرکز شوند؛ navigation نیز permission هر آیتم را بررسی کند.
- مسیر محافظت‌شده باید guard سطح layout داشته باشد و view نیز دسترسی/حالت loading لازم را مدیریت کند.
- permission فرانت‌اند صرفاً UX است؛ API سرور باید همان مجوز را مستقل بررسی کند.
- فرم‌ها schema معتبر، خطای سطح فیلد، خطای عمومی API، disabled هنگام submit و جلوگیری از submit تکراری داشته باشند.
- قبل از افزودن dependency فرم، state library یا form library، manifest فعلی را بررسی کنید؛ همه‌ی کتابخانه‌های رایج الزاماً در پروژه نصب نیستند.

## ۸. تنظیمات، اجرا و کیفیت

- alias `@/*` به `src/*` در `tsconfig.json` اشاره دارد.
- TypeScript روی strict mode است. تغییرات جدید باید type-safe باقی بمانند.
- Tailwind CSS 4 از `@import "tailwindcss"` و `@theme inline` در `src/app/globals.css` استفاده می‌کند؛ پیکربندی Tailwind 3 را فرض نکنید.
- ESLint از `eslint-config-next/core-web-vitals` و `eslint-config-next/typescript` استفاده می‌کند.
- scriptهای موجود: `npm run dev`، `npm run build`، `npm run start` و `npm run lint`.
- Next config خروجی `standalone`، rewrite API و تنظیمات experimental موجود در همین نسخه را تعریف می‌کند. پیش از تغییر Next.js APIها/راهنمای نسخه‌ی نصب‌شده را بخوانید؛ APIهای نسخه‌های قبلی را خودکار فرض نکنید.
- Docker چندمرحله‌ای است: dependency install، build، سپس runner کم‌حجم با user غیر root. Compose پورت `3000` را publish می‌کند.
- متغیرهای شناخته‌شده‌ی deployment در کانفیگ: `BACKEND_URL` و `NEXT_PUBLIC_BACKEND_URL`. هیچ secret واقعی را داخل این سند یا source قرار ندهید؛ `.env.local` را کپی نکنید.
- بعد از تغییر، حداقل lint و build یا تست هدفمند متناسب با تغییر را اجرا کنید. قبل از commit، فایل‌های نامرتبط و محتوای محیط محلی را وارد diff نکنید.

## ۹. چک‌لیست ساخت پروژه‌ی مشابه

1. Next App Router، TypeScript strict، Tailwind 4، React Query و UI primitives را بر اساس نسخه‌های پشتیبانی‌شده نصب و lockfile را نگه دارید.
2. فونت محلی را در root layout بارگذاری کنید؛ `lang="fa"`، `dir="rtl"` و metadata را تنظیم کنید.
3. semantic color/radius tokenها و theme mapping را پیش از ساخت صفحه‌ها ایجاد کنید.
4. `Providers` محدود و پایدار بسازید و مسئولیت هر provider را مستند کنید.
5. route groupهای public/auth/dashboard و shell مستقل‌شان را بسازید.
6. sidebar راست‌چین، رفتار collapse، mobile drawer، topbar و محتوای scrollable را پیاده کنید.
7. اجزای مشترک پایه (button، input، dialog، table، empty/error/loading، page header) را از یک محل مصرف کنید.
8. برای هر feature فقط فولدرهای لازم را بسازید؛ route page را باریک و منطق را در module نگه دارید.
9. API client، error model، query keys، schemas و permission checks را قبل از تکثیر درخواست‌ها استاندارد کنید.
10. تست صفحه را در desktop و mobile و با keyboard/RTL انجام دهید؛ حالت loading/error/empty/forbidden را نیز ببینید.

## ۱۰. دستور آماده برای دادن به دستیار هوش مصنوعی

متن زیر را می‌توانید به‌عنوان دستور پایه در پروژه‌ی جدید قرار دهید و مسیرها/نام محصول را تغییر دهید:

> این کدبیس را با معماری و زبان بصری تعریف‌شده در `PROJECT_BLUEPRINT.fa.md` توسعه بده. قبل از هر تغییر، فایل‌های موجود و نسخه‌های واقعی dependencyها را بررسی کن و الگوهای موجود را reuse کن. از Next.js App Router، TypeScript strict، Tailwind CSS 4، RTL واقعی با `dir="rtl"`، فونت محلی فارسی و tokenهای semantic رنگ استفاده کن. routeها را در `src/app` نگه دار، منطق هر قابلیت را در `src/modules/<feature>` و UI/ابزار واقعاً مشترک را در `src/shared` قرار بده. صفحه‌های داشبورد باید از shell سایدبار راست‌چین و تاپ‌بار مشترک استفاده کنند. درخواست شبکه باید از API client مشترک و state سرور از TanStack Query عبور کند؛ loading/error/empty/forbidden، validation، responsive و دسترسی‌پذیری را فراموش نکن. هیچ endpoint، مدل دامنه، مجوز یا برند HiFlow را بدون تطبیق با نیاز پروژه‌ی جدید کپی نکن. تغییرات را کوچک نگه دار، تست/لینت مناسب را اجرا کن و نتیجه و محدودیت‌های بررسی را گزارش بده.

## ۱۱. مشخصات primitiveهای UI موجود

این مقادیر از پیاده‌سازی فعلی `src/shared/ui` استخراج شده‌اند. اگر پروژه‌ی جدید همین ظاهر را می‌خواهد، primitiveها را در یک محل پیاده کنید تا صفحه‌ها با classهای متناقض از هم جدا نشوند.

### Button

- کلاس پایه: inline-flex، مرکزچین، `gap-2`، `rounded-lg`، متن `text-sm font-medium`، transition 200ms، ring قابل مشاهده در focus، disabled با opacity و بدون pointer events، فشردن با scale `0.98`.
- آیکون داخلی: `size-4`، بدون shrink.
- variantها: `default`، `destructive`، `outline`، `secondary`، `ghost`، `link`.
- `default` و `destructive`: گرادیان عمودی از رنگ semantic، سایه‌ی ملایم، ring inset روشن و highlight افقی هنگام hover.
- `outline`: border/input و background، hover با tint رنگ primary.
- `secondary`: سطح secondary و سایه‌ی خفیف.
- `ghost`: بدون زمینه‌ی ثابت؛ hover روی muted.
- `link`: رنگ primary و underline در hover.
- sizeها: `sm = h-8 px-3 text-xs`، `default = h-10 px-4 text-sm`، `lg = h-11 px-6 text-sm`، `icon = h-9 w-9`.
- variant/size پیش‌فرض: `default/default`. لینک یا عنصر غیر button را فقط با الگوی `asChild` و عنصر معنایی درست render کنید.

### Input و فرم

- Input پایه: `h-10 w-full rounded-lg`, border نیمه‌شفاف primary، padding افقی `3.5`، متن `text-sm`، placeholder muted، hover/focus border primary و focus ring چهار پیکسلی کم‌رنگ؛ disabled با cursor و opacity مناسب.
- Label باید با `htmlFor` به کنترل وصل باشد؛ خطای field در زیر همان ورودی با `text-xs text-destructive` نمایش داده شود.
- textarea در نمونه‌ی خام: `min-h-16 w-full rounded-md border bg-background p-2 text-sm`؛ برای پروژه‌ی جدید بهتر است primitive مشترک هم‌سطح Input تعریف شود تا focus/disabled یکسان باشد.
- دو فیلد هم‌رده در فرم دسکتاپ می‌توانند `grid grid-cols-2 gap-3` باشند؛ در viewport باریک باید به یک ستون تبدیل شوند.
- ورودی ایمیل/شماره/شناسه‌های لاتین را با `dir="ltr"` در ظرف RTL نمایش دهید، اما label، ترتیب فیلد و پیام خطا را RTL نگه دارید.
- خطای validation محلی و خطای backend از یک map قابل‌پیش‌بینی ترکیب شوند؛ خطای سرور نباید خطای محلی معتبر را بی‌صدا بازنویسی کند. در زمان submit، دکمه disabled و متن pending واضح باشد.

### Badge و متن وضعیت

- primitive Badge پایه: `inline-flex`, `gap-1`, `rounded-md`, border، padding `px-2 py-0.5`, `text-xs font-medium`.
- اندازه‌ها: `sm = px-1.5 py-0 text-[10px]`، default `text-xs`، `lg = px-2.5 py-1 text-sm`.
- variantهای پایه: `default`, `secondary`, `outline`, `success`, `warning`, `danger`, `info`, `muted`, `purple`, `pink`.
- featureها گاهی badge دامنه‌ای اختصاصی با `rounded-full`, ring و indicator نقطه‌ای دارند. آن را با primitive عمومی یکی نکنید مگر نیازهای ظاهری/معنایی یکسان باشد.
- رنگ‌های literal در badge فعلی بخشی از کد موجودند؛ در محصول جدید بهتر است رنگ‌های ثابت را به CSS variable/token تبدیل کنید تا dark theme و کنتراست قابل‌کنترل بماند.

### هدر، loading و state صفحه

- `PageHeader`: `flex flex-wrap items-start justify-between gap-3`; عنوان `h1.text-xl.font-semibold.tracking-tight`; توضیح `text-sm.text-muted-foreground`; actions با flex و `gap-2`; meta زیر عنوان با padding بالا.
- `PageSkeleton`: variantهای `list`, `cards`, `table`, `detail`. مقدار پیش‌فرض count چهار است؛ cards در grid یک ستون، `md:grid-cols-2` و `lg:grid-cols-3` با کارت ۱۰rem؛ table یک skeleton با ارتفاع ۹ و ردیف‌های ۱۲؛ detail ترکیب عنوان، بخش ۲۰ و بخش ۴۰.
- `PageGuard`: pending → loading fallback؛ خطای 403 → forbidden؛ 404 فقط اگر مسیر بازگشت تعریف شده باشد → not found؛ سایر خطاها → پیام و retry؛ بدون خطا → children. خطا را به حالت موفقیت یا صفحه‌ی خالی تبدیل نکنید.
- Empty state باید بگوید چه چیزی خالی است، چرا/چه اقدام بعدی ممکن است و در صورت داشتن مجوز CTA مناسب نشان دهد.
- loading اولیه‌ی احراز هویت با skeleton انجام می‌شود؛ خطای دریافت حساب باید پیام، retry و logout داشته باشد.

### Dialog، کارت و جدول

- Dialog از primitiveهای Radix/shadcn استفاده کند، focus را مدیریت کند و با Escape/کلیک بیرون مطابق رفتار primitive بسته شود؛ submit pending نباید با کلیک تصادفی از بین برود.
- عرض‌های متداول feature: `sm:max-w-lg` برای فرم معمولی، `sm:max-w-2xl` برای فرم بلندتر؛ بدنه‌ی بلند `max-h-[90vh] overflow-y-auto`.
- Dialog footer actionها را با دکمه‌ی انصراف ghost و CTA اصلی مرتب می‌کند. در RTL ترتیب بصری/DOM را برای keyboard و screen reader جداگانه تست کنید.
- جدول desktop باید حداقل عرض/overflow افقی قابل‌استفاده داشته باشد و نام/شناسه‌ی مهم در اندازه‌های کوچک حذف نشود؛ در featureهایی که داده‌ی مناسب دارند، mobile card جایگزین جدول است.
- تأیید حذف باید نام رکورد، پیامد حذف، irreversibility در صورت وجود و خطای mutation را نشان دهد؛ متن هشدار را از رفتار واقعی backend derive کنید.

## ۱۲. فهرست routeهای فعلی به‌عنوان نمونه

این فهرست نقشه‌ی نمونه‌ی HiFlow است، نه الزام دامنه برای اپ جدید. نام‌های `[...]` پارامتری‌اند و route groupهای پرانتزی در URL ظاهر نمی‌شوند.

| مسیر URL | نقش نمونه |
|---|---|
| `/` | صفحه‌ی عمومی |
| `/login` | ورود |
| `/register` | ثبت‌نام |
| `/change-password` | تغییر رمز اجباری |
| `/dashboard` | داشبورد |
| `/dashboard/billing` | طرح‌ها، اشتراک‌های سازمان و سفارش‌های پرداخت دستی (فقط مالک) |
| `/dashboard/audit` | تاریخچهٔ audit سازمان با permission و فیلترهای دقیق |
| `/dashboard/governance` | انتقال مالکیت سراسری پلتفرم (فقط مالک پلتفرم) |
| `/dashboard/catalog` | کاتالوگ عمومی محصولات و قابلیت‌ها |
| `/dashboard/entitlements` | وضعیت مجوزهای تجاری و همگام‌سازی entitlement |
| `/dashboard/usage` | کیف پول اعتباری و تاریخچه‌ی مصرف (فقط مالک سازمان) |
| `/dashboard/notifications` | صندوق و ترجیحات اعلان سازمان، دسته‌ها، انتشار فعالیتی مجاز، اطلاعیه‌های رسمی و رسیدهای صفحه‌بندی‌شده |
| `/dashboard/notifications/platform` | dispatch محصولی در scope پلتفرم و رسیدهای اطلاعیهٔ رسمی برای مدیر سرویس/مالک پلتفرم |
| `/dashboard/profile` | پروفایل |
| `/dashboard/settings/members` | اعضای سازمان |
| `/dashboard/settings/organization` | فهرست، انتخاب و ایجاد سازمان؛ جزئیات سازمان فعال |
| `/dashboard/settings/roles` | الگوهای نقش و دسترسی پایه |
| `/invitations/[token]` | بررسی و پذیرش دعوت یا ثبت‌نام و پیوستن |

اتصال زندهٔ اعلان با تیکت کوتاه‌عمر سازمانی و subprotocol
`notifications.ticket.v1` انجام می‌شود؛ تیکت فقط در نخستین پیام احراز هویت WebSocket فرستاده
می‌شود، نه در URL. پس از آن کلاینت فقط رویدادهای ابطال‌سازی را می‌پذیرد و تغییرات inbox را از
HTTP می‌خواند. رسید خواندن، اثبات مشاهده یا ابلاغ حقوقی نیست.

مسیرهای قبلی پروژه، تسک، مشتری، ظرفیت و ایجنت به دلیل نبود endpoint متناظر در قرارداد SaaS
از منو حذف و به 404 محدود شده‌اند. proxyهای Next برای Agent نیز حذف شده‌اند؛ تا ارائهٔ قرارداد
مستقل backend، کد featureهای قدیمی صرفاً در مخزن باقی می‌ماند و مسیر فعال محصول نیست.
مسیر قدیمی `/verify-otp` نیز به ثبت‌نام قراردادی redirect می‌شود و جریان OTP جداگانه‌ای ندارد.

جزئیات Next.js مانند `@modal` و `(.)tasks` در پروژه‌ی فعلی برای modal routing استفاده می‌شوند. آن‌ها را فقط وقتی به پروژه‌ی جدید منتقل کنید که deep-link، back/forward و fallback routeها دقیقاً طراحی و تست شده باشند.

## ۱۳. درخت featureهای واقعی

ترکیب زیر نشان‌دهنده‌ی فولدرهای فعلی است. ممکن است بعضی featureها فایل‌ها یا folderهای بیشتری داشته باشند؛ برای کار واقعی، وجود فایل را در repository بررسی کنید و این درخت را به‌عنوان الزام برای ایجاد تمام پوشه‌ها تلقی نکنید.

```text
modules/
├── accounts/       {api, components, hooks, views}
├── agents/         {api, components, hooks, lib, queries, schemas, types, views}
├── audit/
├── authorization/
├── billing/        {api, hooks, types, views}
├── capacity/       {api, components, hooks, schemas, types, views}
├── catalog/        {api, hooks, types, views}
├── customers/      {api, components, hooks, queries, schemas, types, views}
├── dashboard/      {components, hooks, types, views}
├── entitlements/   {api, hooks, types, views}
├── governance/     {api, components, hooks, views}
├── notifications/  {api, components, hooks, lib, queries, schemas, types, views}
├── organizations/  {api, components, hooks, queries, schemas, types, views}
├── projects/       {api, components, hooks, queries, schemas, stores, types, utils, views}
└── usage/          {api, hooks, types, views}
```

در حال حاضر مسیرهای سازمان، عضویت، دسترسی و دعوت از مدل SaaS استفاده می‌کنند: عضویت‌ها UUID دارند و endpoint فهرست اعضا اطلاعات شناسایی کاربر را برنمی‌گرداند؛ دعوت‌نامه‌ها secret را فقط هنگام ساخت لینک نشان می‌دهند؛ role CRUD قدیمی با presetهای ثابت و override دسترسی جایگزین شده است. کاتالوگ، مجوزهای تجاری، مصرف، billing، مدیریت مدیران سرویس و انتقال مالکیت سازمان/پلتفرم نیز از endpointهای SaaS استفاده می‌کنند؛ انتساب مدیر سرویس مجوز داخلی محصول یا حق خرید ایجاد نمی‌کند. حضور در کاتالوگ مجوز نیست، entitlement مجوز دسترسی کاربر محسوب نمی‌شود، صفحه‌ی اعتبار فقط‌خواندنی است و ساخت سفارش فقط سفارش پرداخت دستی ایجاد می‌کند؛ پرداخت، فاکتور مالیاتی یا فعال‌سازی خودکار اشتراک در فرانت‌اند انجام نمی‌شود. routeهای featureهای قدیمی بدون API متناظر از navigation خارج و غیرفعال شده‌اند؛ source آن‌ها تا تصمیم جداگانه حذف نشده است.

نمونه‌ی زیرساخت `projects` شامل `components/{board,content,project,task}`، `components/project/{members,pickers}` و `hooks/{contents,projects,tasks}` است. این nesting وقتی مفید است که یک feature چند زیردامنه‌ی UI داشته باشد؛ برای یک صفحه‌ی کوچک آن را کپی نکنید.

## ۱۴. استاندارد قطعی برای دستیار در پروژه‌ی جدید

این بخش برای جلوگیری از تصمیم‌گیری پنهانی AI است. سند می‌تواند روش و ظاهر را مشخص کند، اما از روی ظاهر HiFlow نمی‌توان نیاز تجاری اپ جدید، مدل داده، API یا رفتار هر action را استنتاج کرد.

### AI موظف است

1. پیش از تغییر، `package.json`، lockfile، tree فعلی، layoutها، `globals.css` و نزدیک‌ترین feature مشابه را بخواند؛ وجود فایل/کتابخانه را از روی این سند فرض نکند.
2. ابتدا مشخص کند درخواست تغییر در کدام لایه است: route، view، component feature، API/query، shared UI یا core. سپس فقط همان لایه‌ها و وابستگی‌های مستقیم را تغییر دهد.
3. نوع فایل، naming، aliasها، error pattern و UI primitives موجود را reuse کند. `shared` را برای منطق feature خاص آلوده نکند.
4. قبل از ساخت endpoint، schema، فیلد، نقش، permission، navigation item یا business rule، قرارداد backend/specification را بیابد. هیچ‌کدام را به‌صورت قراردادی حدس نزند.
5. اگر تصمیم محصولی روی نتیجه اثر دارد و جوابش از کد/درخواست قابل استخراج نیست، قبل از پیاده‌سازی سؤال مشخص بپرسد. اگر سؤال ممکن نیست، فرض را در خروجی صریح بنویسد و راه‌حل را محدود و قابل‌تغییر نگه دارد؛ تصمیم را پنهان نکند.
6. هر صفحه را با تمام حالت‌های pending/error/empty/success/forbidden، دسترسی کاربر، responsive، RTL و keyboard/focus بررسی کند.
7. وضعیت‌های mutation را نمایش دهد؛ خطا را پنهان نکند؛ پس از موفقیت cache مرتبط را به‌روز یا invalidate کند.
8. تست/لینت/بیلد متناسب را اجرا کند و دقیقاً گزارش دهد چه چیزی اجرا شده و چه چیزی اجرا نشده است.
9. تغییرات موجود کاربر را حفظ کند و فقط فایل‌های مرتبط را تغییر دهد.

### AI نباید

- رنگ، فاصله، layout یا component تازه‌ای بسازد وقتی token/primitive موجود نیاز را پوشش می‌دهد.
- از `fetch` مستقیم، `any`، castهای ناامن، dependency جدید یا global state استفاده کند بدون اینکه الگوی موجود کافی نباشد و دلیلش بیان شود.
- کاربر را فقط با مخفی‌کردن control از دسترسی بازدارد؛ authorization باید در API نیز enforce شود.
- برای حالت خطا داده‌ی ساختگی، success-shaped fallback یا صفحه‌ی خالی نشان دهد.
- مسیر، متن فارسی، نام feature، logo، مجوز، جدول یا فرم‌های HiFlow را عیناً به محصول نامرتبط منتقل کند.
- route/modal یا کتابخانه‌ی UI را صرفاً به‌خاطر آشنایی قبلی از نسخه‌ی دیگری از Next/Tailwind/Radix فرض کند.

## ۱۵. اطلاعاتی که باید برای محصول جدید جداگانه تامین شود

برای اینکه دستیار بدون حدس، خود **نرم‌افزار** را بسازد، همراه این سند باید موارد زیر هم در prompt یا specification محصول جدید ارائه شوند:

| اطلاعات موردنیاز | نمونه‌ی پرسش/محتوا |
|---|---|
| هدف و کاربران | اپ برای چه کسی است و مهم‌ترین کار روزانه‌ی او چیست؟ |
| موجودیت‌ها و روابط | چه رکوردهایی داریم؟ شناسه و ارتباط بین آن‌ها چیست؟ |
| صفحه‌ها و مسیرها | کدام صفحات لازم‌اند و هر صفحه چه کاری انجام می‌دهد؟ |
| API | base URL، endpoint، method، request/response، pagination و خطاها |
| احراز هویت | عمومی/خصوصی، ورود، session، خروج و بازیابی حساب چگونه‌اند؟ |
| نقش و مجوز | کدام نقش چه عملی را روی کدام منبع می‌تواند انجام دهد؟ |
| فرم و اعتبارسنجی | فیلد اجباری/اختیاری، محدودیت‌ها و پیام خطا چیست؟ |
| عملیات حساس | حذف، archive، پرداخت یا انتقال وضعیت چه تایید/پیامدی دارد؟ |
| navigation | منوها، ترتیب، گروه‌بندی، active state و badgeها چیست؟ |
| برند | نام، لوگو، فونت، رنگ‌های برند و تفاوت‌های مجاز با HiFlow چیست؟ |
| رفتار داده | sort/filter/search، refresh، cache و به‌روزرسانی real-time لازم است؟ |
| معیار پذیرش | کدام رفتارها و viewportها باید قابل‌آزمایش و تایید باشند؟ |

اگر این اطلاعات موجود نباشد، می‌توان ظاهر و اسکلت فنی را بازسازی کرد؛ اما پیاده‌سازی درست business logic بدون آن‌ها تضمین‌پذیر نیست. در این حالت دستیار باید بخش نامشخص را فهرست کند و از تولید API یا رفتار تجاری خیالی خودداری کند.

