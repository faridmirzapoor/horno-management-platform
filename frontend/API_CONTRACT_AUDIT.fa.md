# گزارش مرحلهٔ اول: بررسی قرارداد API و شکاف فرانت‌اند

## نتیجهٔ اجرایی

مرجع این بررسی فایل `SaaS Platform API.yaml` با OpenAPI `3.0.3` و نسخهٔ API `0.1.0` است. این قرارداد **62 مسیر و 75 عملیات** (ترکیب متد و مسیر) و **109 schema** دارد. API مربوط به یک پلتفرم SaaS چندسازمانی است؛ اما فرانت‌اند موجود عمدتاً محصول مدیریت پروژهٔ HiFlow است. بنابراین ساختار فنی و بخشی از UI عمومی قابل استفادهٔ مجدد است، ولی صفحات و منطق دامنه‌ای موجود با API جدید هم‌قرارداد نیستند و باید بازطراحی شوند.

این گزارش موجودی و اختلاف‌ها را ثبت می‌کند؛ در این مرحله هیچ endpoint یا کد فرانت‌اندی تغییر داده نشده است.

## ۱. قراردادهای پایه

- API prefix: `/api/v1`.
- احراز هویت با session cookie (`sessionid`) است؛ Bearer/JWT در قرارداد تعریف نشده است.
- ابتدا `GET /api/v1/accounts/csrf/` برای دریافت CSRF لازم است. پاسخ، `csrf_token` دارد و cookie مربوط نیز تنظیم می‌شود.
- ورود با `username` و `password` انجام می‌شود. پاسخ شامل `user` و `csrf_token` است و session cookie برقرار می‌شود.
- عملیات تغییردهنده، بسته به endpoint، به CSRF header با نام `X-CSRFToken` نیاز دارد؛ logout صراحتاً CSRF می‌خواهد.
- endpoint عمومی ثبت‌نام `/accounts/register/` کاربر فعال می‌سازد؛ جریان جداگانهٔ ثبت‌نام و پیوستن با دعوت نیز وجود دارد.
- بیشتر داده‌های سازمانی از مسیرهای دارای `{organization_id}` خوانده می‌شوند. شناسهٔ سازمان به‌تنهایی مجوز دسترسی نیست؛ عضویت، مجوزهای پلتفرم و entitlement جداگانه بررسی می‌شوند.
- API دربارهٔ header عمومی `X-Organization-ID` قراردادی تعریف نکرده است؛ context سازمان باید با مسیرهای API و قرارداد `Me.access` هماهنگ شود، نه با فرض‌های client فعلی.
- پاسخ‌های فهرستی عموماً schemaهای `Paginated...` دارند؛ صفحه‌بندی و فیلترها باید از پارامترهای همان endpoint خوانده شوند.
- خطای CSRF مرکزی ممکن است HTML برگرداند؛ error handling نباید فرض کند تمام پاسخ‌های خطا JSON هستند.
- `/health/live/` و `/health/ready/` عمومی هستند؛ readiness می‌تواند `503` بدهد.

## ۲. موجودی endpointها

### حساب، هویت و دعوت

| مسیر | عملیات |
|---|---|
| `/api/v1/accounts/csrf/` | GET |
| `/api/v1/accounts/login/` | POST |
| `/api/v1/accounts/logout/` | POST |
| `/api/v1/accounts/me/` | GET, PATCH |
| `/api/v1/me/` | GET, PATCH |
| `/api/v1/accounts/organizations/` | GET |
| `/api/v1/accounts/password/change/` | POST |
| `/api/v1/accounts/register/` | POST |
| `/api/v1/accounts/security-events/` | GET |
| `/api/v1/accounts/service-identities/` | GET |
| `/api/v1/accounts/sessions/revoke-all/` | POST |
| `/api/v1/invitations/inspect/` | POST |
| `/api/v1/invitations/accept/` | POST |
| `/api/v1/invitations/register/` | POST |

`/api/v1/me/` نیز alias سازگار با نسخهٔ قبل برای `/api/v1/accounts/me/` است.

### سازمان، عضویت و دسترسی

| مسیر | عملیات |
|---|---|
| `/api/v1/organizations/` | GET, POST |
| `/api/v1/organizations/{id}/` | GET |
| `/api/v1/organizations/{organization_id}/access-options/` | GET |
| `/api/v1/organizations/{organization_id}/memberships/` | GET |
| `/api/v1/organizations/{organization_id}/memberships/{membership_id}/` | PATCH |
| `/api/v1/organizations/{organization_id}/memberships/{membership_id}/access/` | GET, PUT |
| `/api/v1/organizations/{organization_id}/invitations/` | GET, POST |
| `/api/v1/organizations/{organization_id}/invitations/{invitation_id}/revoke/` | POST |
| `/api/v1/organizations/{organization_id}/ownership/transfer/` | POST |
| `/api/v1/platform/ownership/transfer/` | POST |

نکته: در قرارداد، مسیر جزئیات سازمان از `{id}` استفاده می‌کند ولی مسیرهای وابسته از `{organization_id}`؛ در پیاده‌سازی باید پارامترها مطابق هر مسیر ساخته شوند.

### کاتالوگ محصول، مدیران و هویت سرویس

| مسیر | عملیات |
|---|---|
| `/api/v1/products/` | GET |
| `/api/v1/products/{product_id}/` | GET |
| `/api/v1/products/{product_id}/features/` | GET |
| `/api/v1/products/{product_id}/features/{feature_id}/` | GET |
| `/api/v1/organizations/{organization_id}/products/{product_id}/managers/` | GET, PUT |
| `/api/v1/platform/products/{product_id}/managers/` | GET, PUT |
| `/api/v1/accounts/service-identities/` | GET |
| `/api/v1/organizations/{organization_id}/service-identities/` | GET |

### مجوزهای تجاری، اشتراک و اعتبار مصرف

| مسیر | عملیات |
|---|---|
| `/api/v1/organizations/{organization_id}/sections/` | GET |
| `/api/v1/organizations/{organization_id}/feature-access/{feature_id}/` | GET |
| `/api/v1/organizations/{organization_id}/grants/` | GET |
| `/api/v1/organizations/{organization_id}/grants/{grant_id}/` | GET |
| `/api/v1/organizations/{organization_id}/entitlement-sync/` | GET |
| `/api/v1/organizations/{organization_id}/billing/plans/` | GET |
| `/api/v1/organizations/{organization_id}/billing/subscriptions/` | GET |
| `/api/v1/organizations/{organization_id}/billing/orders/` | GET, POST |
| `/api/v1/organizations/{organization_id}/billing/orders/{order_id}/` | GET |
| `/api/v1/organizations/{organization_id}/billing/orders/{order_id}/cancel/` | POST |
| `/api/v1/organizations/{organization_id}/usage/products/{product_id}/wallet/` | GET |
| `/api/v1/organizations/{organization_id}/usage/products/{product_id}/ledger/` | GET |
| `/api/v1/organizations/{organization_id}/usage/products/{product_id}/reservations/` | GET |

### اعلان، notice و گزارش دریافت

| مسیر | عملیات |
|---|---|
| `/api/v1/organizations/{organization_id}/notifications/` | GET |
| `/api/v1/organizations/{organization_id}/notifications/{delivery_id}/` | GET |
| `/api/v1/organizations/{organization_id}/notifications/{delivery_id}/read/` | POST |
| `/api/v1/organizations/{organization_id}/notifications/categories/` | GET |
| `/api/v1/organizations/{organization_id}/notifications/preferences/` | GET, PUT |
| `/api/v1/organizations/{organization_id}/notifications/unread-count/` | GET |
| `/api/v1/organizations/{organization_id}/notifications/ws-ticket/` | POST |
| `/api/v1/organizations/{organization_id}/notification-dispatches/` | GET, POST |
| `/api/v1/organizations/{organization_id}/products/{product_id}/notification-dispatches/` | GET, POST |
| `/api/v1/platform/products/{product_id}/notification-dispatches/` | GET, POST |
| `/api/v1/notification-dispatches/{dispatch_id}/receipts/` | GET |
| `/api/v1/organizations/{organization_id}/notices/` | GET, POST |
| `/api/v1/organizations/{organization_id}/notices/{notice_id}/` | GET |
| `/api/v1/organizations/{organization_id}/notices/{notice_id}/receipts/` | GET |

### حسابرسی و سلامت

| مسیر | عملیات |
|---|---|
| `/api/v1/organizations/{organization_id}/audit/` | GET |
| `/api/v1/organizations/{organization_id}/audit/{entry_id}/` | GET |
| `/health/live/` | GET |
| `/health/ready/` | GET |

### حوزه‌های اصلی schema

109 schema در OpenAPI تعریف شده‌اند. خوشه‌های کلیدی:

- هویت: `LoginRequest`, `LoginResponse`, `Me`, `User`, `ProfileUpdateRequest`, `PasswordChangeRequest`, `RegistrationRequest`, `CSRF`
- سازمان و دسترسی: `Organization`, `OrganizationContext`, `OrganizationCreateRequest`, `AccessOptions`, `Membership`, `MembershipUpdateRequest`, `MembershipAccessRequest`, `MembershipAccessResponse`
- دعوت: `InvitationInspection`, `InvitationRequestRequest`, `InvitationCreated`, `InvitationAcceptRequest`, `InvitationRegistrationRequest`, `InvitationRegistrationResponse`
- محصول و entitlement: `Product`, `Feature`, `OrganizationSection`, `Grant`, `GrantDetail`, `FeatureAccess`, `ProductEntitlementSync`
- مالی و مصرف: `Offer`, `Order`, `Subscription`, `Wallet`, `Ledger`, `Reservation`
- اعلان و نظارت: `Inbox`, `Category`, `NotificationPreferences`, `DispatchResult`, `DispatchReceipt`, `Notice`, `NoticeReceipt`, `Audit`, `SecurityEvent`
- سلامت: `Liveness`, `Readiness`, `Unavailable`
- مجموعهٔ پاسخ‌های فهرستی: `Paginated...` برای organization، membership، invitation، product، billing، usage، audit و notification.

## ۳. وضعیت فعلی فرانت‌اند در برابر OpenAPI

### قابل استفادهٔ مجدد با تطبیق قرارداد

- پوستهٔ Next.js App Router، route groups، Providerها و الگوی صفحه‌های باریک در `app/`.
- ساختار feature-based در `modules/` با جداسازی `api/`, `components/`, `hooks/`, `queries/`, `schemas/`, `types/`, `views/`.
- primitiveهای UI مشترک، فرم‌ها، loading/error/empty states و ساختار RTL.
- الگوی session/auth و انتخاب سازمان از نظر UX، پس از جایگزینی قرارداد قدیمی.
- ماژول‌های موجود `accounts`, `organizations`, `notifications` فقط به‌عنوان نقطهٔ شروع بصری/ساختاری؛ API و مدل‌هایشان معادل OpenAPI نیستند.

### نیازمند بازنویسی یا حذف از navigation دامنه‌ای

- `projects`, `customers`, `capacity`, `agents` و dashboardهای وابسته endpoint متناظر در این OpenAPI ندارند.
- صفحات OTP/verify فعلی endpoint متناظری در قرارداد ندارند؛ OpenAPI ثبت‌نام فعال و جریان invitation را مشخص می‌کند.
- نقش‌ها در فرانت‌اند فعلی بر مبنای CRUD نقش سفارشی/`role_ids` است؛ API جدید از access options، role enum و membership access/overrides استفاده می‌کند.
- عملیات افزودن/حذف عضو، reset password و تغییر نقش با endpointهای قدیمی، با قرارداد جدید جایگزین مستقیم ندارند.

### موارد ناسازگاری مشخص

| موضوع | فرانت‌اند فعلی | OpenAPI | اقدام در مراحل بعد |
|---|---|---|---|
| CSRF | `/accounts/auth/csrf/` | `/accounts/csrf/` | اصلاح bootstrap و دریافت/نگهداری CSRF |
| ورود | `identifier/password` در `/accounts/auth/login/` | `username/password` در `/accounts/login/` | هم‌ترازکردن فرم و مدل پاسخ |
| session | منطق refresh token و token transport | session cookie؛ refresh endpoint در قرارداد نیست | حذف فرض refresh/JWT و اتکا به session |
| پروفایل | `AuthUser` با ایمیل/تلفن/فیلدهای اضافی و accessها در ریشه | `Me` با UUID و `access` | تعریف مدل TypeScript از schema رسمی |
| تغییر رمز | `/accounts/me/change-password/` | `/accounts/password/change/` | اصلاح مسیر و payload مطابق schema |
| سازمان فعال | `/organizations/current` و header اختیاری | endpointهای `/organizations/{id}/...` و `/accounts/organizations/` | طراحی context سازمان طبق API |
| اعضا | `/organizations/current/members`، CRUD و `role_ids` | `memberships`, invitations و access محدودشده | بازطراحی مدیریت اعضا و دعوت |
| اعلان‌ها | مسیرهای عمومی `/notifications`, `mark-all-read`, `acknowledge` | مسیرهای سازمان‌محور؛ فقط read تک‌اعلان در قرارداد | حذف قابلیت‌های بدون endpoint و تطبیق URL |
| تنظیمات اعلان | PATCH و فیلدهای ایمیل/SMS | GET/PUT و preferences اختیاری سازمان | هماهنگی schema و متد HTTP |
| reminders | CRUD و presets در frontend | در OpenAPI endpointی ندارد | تا زمان ارائهٔ API، از UI/API scope خارج بماند |
| سازمان/محصول/مالی | endpointهای دامنهٔ HiFlow یا absent | کاتالوگ، entitlement، billing، usage | افزودن ماژول‌های جدید بر مبنای قرارداد |

API client فعلی prefix `/api/v1` و rewrite سمت Next دارد، اما CSRF، login و منطق session آن با قرارداد بالا متفاوت است. تغییر این client باید در مرحلهٔ زیرساخت انجام شود؛ این گزارش فقط اختلاف را ثبت می‌کند.

## ۴. نقشهٔ پیشنهادی ماژول‌های فرانت‌اند

با حفظ معماری موجود، دامنه‌ها را این‌گونه سازمان‌دهی کنیم:

1. `core/auth`: CSRF، login/logout، session، `me`, guards و permission checks.
2. `modules/accounts`: پروفایل، تغییر رمز، امنیت حساب، service identities و session revocation.
3. `modules/organizations`: فهرست/ایجاد/جزئیات سازمان و انتخاب organization context.
4. `modules/memberships`: اعضا، نقش/access options، permission overrides و invitation lifecycle.
5. `modules/catalog`: محصولات، ویژگی‌ها، مدیران و service identity mappings.
6. `modules/entitlements`: بخش‌ها، grantها، feature access و entitlement sync.
7. `modules/billing`: plans، subscriptions، orders و لغو order.
8. `modules/usage`: wallet، ledger و reservations به‌ازای محصول.
9. `modules/notifications`: inbox، preferences، unread count، live updates، dispatches، notices و receipts.
10. `modules/audit`: فهرست/جزئیات audit و security events.
11. `modules/governance`: انتقال مالکیت و ابزارهای platform-level، در صورت مجاز بودن نقش کاربر.

نام‌گذاری و تقسیم نهایی routeها باید در مرحلهٔ معماری تثبیت شود؛ endpointهای platform باید از سطح سازمانی و permissionهای هرکدام در UI جدا باشند.

## ۵. ترتیب وابستگی برای اجرا

1. اصلاح زیرساخت auth/API بر اساس cookie session و CSRF.
2. پیاده‌سازی مدل هویت، فهرست سازمان‌ها و organization context.
3. اعضا، دسترسی‌ها و invitationها.
4. کاتالوگ، entitlement و usage.
5. billing.
6. اعلان‌ها، notice و audit.
7. governance/platform admin و صفحات سلامت/خطا.

این ترتیب از ساخت UIهایی که به مدل هویت یا context سازمان تثبیت‌نشده وابسته‌اند جلوگیری می‌کند.

## ۶. مواردی که پیش از پیاده‌سازی باید تأیید/محدود شوند

- Swagger توضیح می‌دهد ورود/ثبت‌نام عمومی‌اند و بقیهٔ mutationها به CSRF نیاز دارند؛ رفتار دقیق هر عملیات باید در implementation مطابق security و responseهای همان endpoint بماند.
- جزئیات دقیق محدودیت‌های pagination، فیلترها، enumها و فیلدهای اجباری در schema و پارامتر هر endpoint تعریف شده است؛ هنگام ساخت فرم‌ها باید از همان قرارداد استخراج شود، نه از فرم‌های قدیمی.
- تعدادی قابلیت UI موجود—از جمله پروژه، مشتری، ظرفیت، OTP، یادآورها و مدیریت role CRUD—در این OpenAPI سرویس متناظر ندارد؛ نباید در نسخهٔ یکپارچه به‌عنوان قابلیت APIدار نمایش داده شوند مگر اینکه قرارداد backend جداگانه‌ای برایشان تأیید شود.

## ۷. ممیزی نهایی مسیرهای فعال فرانت‌اند

در بازبینی نهایی، مرجع مقایسه همان OpenAPI پیوست‌شده با 62 مسیر و 75 عملیات است. هدف این جمع‌بندی، ادعای پوشش کامل تک‌تک operationها نیست؛ قرارداد API می‌تواند endpointهای عملیاتی داشته باشد که صفحهٔ کاربری متناظر ندارند.

- داشبورد اکنون فقط پیوندهای بخش‌های SaaS را با همان permission، مالکیت سازمان و مالکیت پلتفرم فیلتر می‌کند و دیگر دادهٔ پروژه/تسک/کارکرد را از endpointهای HiFlow نمی‌خواند.
- مسیرهای `/dashboard/projects`, `/dashboard/tasks`, `/dashboard/customers`, `/dashboard/capacity` و `/dashboard/agents` و زیرمسیرهایشان تا زمان ارائهٔ قرارداد جداگانه با 404 غیرفعال‌اند و از navigation حذف شده‌اند.
- proxyهای غیرمستند Next با مسیرهای `/api/agents/list`, `/api/agents/run` و `/api/agents/{name}/run` حذف شده‌اند.
- مسیر قدیمی `/verify-otp` endpoint متناظر ندارد و صرفاً به ثبت‌نام قراردادی redirect می‌شود.
- کد featureهای قدیمی هنوز در مخزن موجود است، اما route فعال به آن‌ها متصل نیست. این کد باید حذف شود یا فقط پس از ارائهٔ قرارداد backend مستقل دوباره فعال شود.
- در اعلان‌ها، UI برای انتشار/تاریخچهٔ سازمانی و محصولی، انتشار محصولی پلتفرم و رسیدهای اطلاعیهٔ رسمی محصولی اضافه شده است. scopeهای محصولی از `managed_service_ids` موجود در هویت احرازشده استفاده می‌کنند؛ انتساب مدیر سرویس به‌عنوان مجوز داخلی محصول یا entitlement تفسیر نمی‌شود و backend همچنان مرجع نهایی مجوز است. رسیدهای انتشار سازمانی و اعلان فعالیتی همچنان نمایش داده نمی‌شوند.
- endpointهای health و برخی عملیات‌های عملیاتی API الزاماً صفحهٔ داشبورد ندارند؛ این موارد در سطح مانیتورینگ/مصرف داخلی باقی می‌مانند.

در این مرحله build و TypeScript باید دوباره اجرا شوند؛ موفقیت build، آزمون runtime علیه تمام endpointهای backend محسوب نمی‌شود.

