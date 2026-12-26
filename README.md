# MadWin Frontend

فروشگاه اینترنتی پرده‌ی مدوین — رابط کاربری و تجربه‌ی کاربر، ساخته شده با Angular و Tailwind CSS.

این ریپو فقط لایه‌ی نمایش است. داده‌ها در این مرحله از سرویس محلی (mock) خوانده می‌شوند و اتصال به API در فاز بعدی انجام می‌شود.

## پیش‌نیازها

- Node.js 20+ (توصیه‌شده: ۲۶)
- npm 11+

## اجرا

```bash
npm install
npm start          # سرور توسعه روی http://localhost:4200
npm run build      # build تولیدی
npm test           # اجرای تست‌های واحد
```

## معماری

```
src/app/
  core/            لایه‌ی دامنه: مدل‌ها، سرویس‌ها، ثابت‌ها
    models/        مدل‌های Product / Category / CartItem …
    services/      CartService, CatalogService, MockDataService
    util/          curtain-svg.ts — تولید تصاویر SVG محصول
  shared/          کامپوننت‌های مشترک
    components/    Header, Footer, ProductCard, CategoryCard,
                   ProductSlider, ShoppingCart, Icon
    pipes/         FaPricePipe — قالب‌بندی قیمت با ارقام فارسی
  features/        صفحات (همگی lazy-load)
    home/          صفحه‌ی اصلی: اسلایدر، دسته‌بندی، محصولات پرفروش، پیشنهادها
    products/      فهرست و جزئیات محصول
    categories/    دسته‌بندی محصولات
    cart/          صفحه‌ی کامل سبد خرید
    auth/          ورود و ثبت‌نام
    not-found/     ۴۰۴
  layouts/         چیدمان اصلی و چیدمان احراز هویت
```

## تصمیم‌های فنی

- **Angular 22 با Standalone Components** — بدون NgModules، با ChangeDetection.OnPush.
- **Tailwind CSS v4** — تم و توکن‌های طراحی در `src/styles.css` با `@theme`.
- **آیکون‌ها** — گلیف‌های مورد نیاز از Lucide در `shared/components/icon/icon-paths.ts`
  استخراج شده‌اند تا باندل سبک بماند (پکیج lucide نیاز نیست).
- **فونت** — Vazirmatn (خانواده‌ی IRANSans) به‌صورت محلی در `assets/fonts` برای نمایش آفلاین.
- **سبد خرید** — مبتنی بر Angular Signals و همگام با `localStorage` برای زنده ماندن بعد از بارگذاری مجدد.
- **RTL** — چیدمان کامل راست‌به‌چپ با `dir="rtl"` و منطق منطبق.

## اتصال به API (فاز بعدی)

سرویس `CatalogService` تنها نقطه‌ی تماس داده است. برای اتصال کافی است بدنه‌ی
متدهای آن را به فراخوانی‌های `HttpClient` تغییر دهید؛ کامپوننت‌ها نیازی به تغییر ندارند.
`${environment.apiBaseUrl}` در `src/environments` آدرس پایه را نگه می‌دارد.
