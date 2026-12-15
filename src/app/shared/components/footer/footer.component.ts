import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { AppConstants } from '../../../core/constants/app.constants';
import { CatalogService } from '../../../core/services/catalog.service';
import { IconComponent } from '../icon/icon.component';

/**
 * Storefront footer: brand blurb, quick links, categories, contact
 * information, social channels, trust badges and the copyright line.
 */
@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent],
  template: `
    <footer class="mt-16 border-t border-ink-200 bg-white">
      <!-- Trust badges -->
      <div class="border-b border-ink-100 bg-ink-50">
        <div class="container-page grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          @for (badge of badges; track badge.label) {
            <div class="flex items-center gap-3">
              <span class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <app-icon [name]="badge.icon" [size]="22" />
              </span>
              <span class="flex flex-col">
                <span class="text-xs font-bold text-ink-900">{{ badge.label }}</span>
                <span class="text-[11px] text-ink-500">{{ badge.hint }}</span>
              </span>
            </div>
          }
        </div>
      </div>

      <!-- Main grid -->
      <div class="container-page grid grid-cols-1 gap-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <!-- Brand blurb -->
        <div class="flex flex-col gap-4">
          <div class="flex items-center gap-2.5">
            <span
              class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white"
            >
              <app-icon name="cart" [size]="20" />
            </span>
            <span class="text-lg font-extrabold tracking-tight text-brand-800">{{ appName }}</span>
          </div>
          <p class="text-xs leading-relaxed text-ink-500">
            عرضه‌کننده انواع پرده‌های توری و طلقی آماده در طرح‌ها و اندازه‌های متنوع.
            هدف ما زیبایی، دوام و رضایت مشتری در کنار ارائه محصولاتی باکیفیت است.
          </p>
          <div class="flex items-center gap-2">
            <a
              href="#"
              class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 text-ink-500 transition-colors hover:border-brand-300 hover:text-brand-700"
              aria-label="اینستاگرام"
            >
              <app-icon name="instagram" [size]="18" />
            </a>
            <a
              href="#"
              class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 text-ink-500 transition-colors hover:border-brand-300 hover:text-brand-700"
              aria-label="تلگرام"
            >
              <app-icon name="telegram" [size]="18" />
            </a>
            <a
              href="#"
              class="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 text-ink-500 transition-colors hover:border-brand-300 hover:text-brand-700"
              aria-label="ایمیل"
            >
              <app-icon name="mail" [size]="18" />
            </a>
          </div>
        </div>

        <!-- Quick links -->
        <nav class="flex flex-col gap-3" aria-label="لینک‌های مفید">
          <h2 class="text-sm font-bold text-ink-900">لینک‌های مفید</h2>
          <ul class="flex flex-col gap-2" role="list">
            @for (link of quickLinks; track link.label) {
              <li>
                <a
                  [routerLink]="link.route"
                  class="text-xs text-ink-500 transition-colors hover:text-brand-700"
                >
                  {{ link.label }}
                </a>
              </li>
            }
          </ul>
        </nav>

        <!-- Categories -->
        <nav class="flex flex-col gap-3" aria-label="دسته‌بندی محصولات">
          <h2 class="text-sm font-bold text-ink-900">دسته‌بندی محصولات</h2>
          <ul class="flex flex-col gap-2.5" role="list">
            @for (node of menu; track node.category.id) {
              <li>
                <a
                  [routerLink]="['/categories', node.category.slug]"
                  class="inline-flex items-center gap-1.5 text-xs font-bold text-ink-700 transition-colors hover:text-brand-700"
                >
                  <span class="h-3.5 w-1 rounded-full bg-brand-600"></span>
                  {{ node.category.name }}
                </a>
                @if (node.children.length) {
                  <ul class="mt-1.5 flex flex-col gap-1.5 pr-2.5" role="list">
                    @for (child of node.children; track child.category.id) {
                      <li>
                        <a
                          [routerLink]="['/categories', child.category.slug]"
                          class="text-[11px] text-ink-500 transition-colors hover:text-brand-700"
                        >
                          {{ child.category.name }}
                        </a>
                      </li>
                    }
                  </ul>
                }
              </li>
            }
          </ul>
        </nav>

        <!-- Contact -->
        <div class="flex flex-col gap-3">
          <h2 class="text-sm font-bold text-ink-900">اطلاعات تماس</h2>
          <ul class="flex flex-col gap-3" role="list">
            <li class="flex items-start gap-2.5 text-xs text-ink-500">
              <app-icon name="pin" [size]="16" />
              <span>همدان - میدان امام حسین - ابتدای ۲۴ متری صنعت (ابتدای بلوار شهید رئیسی)</span>
            </li>
            <li>
              <a
                href="tel:09180580270"
                class="flex items-center gap-2.5 text-xs text-ink-500 transition-colors hover:text-brand-700"
                dir="ltr"
              >
                <app-icon name="phone" [size]="16" />
                09180580270
              </a>
            </li>
            <li class="flex items-start gap-2.5 text-xs text-ink-500">
              <app-icon name="clock" [size]="16" />
              <span>شنبه تا پنج‌شنبه<br />صبح: ۸:۳۰ - ۱۲:۳۰ &nbsp;·&nbsp; عصر: ۱۶ - ۱۹</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- e-trust seal placeholder + copyright -->
      <div class="border-t border-ink-100">
        <div
          class="container-page flex flex-col items-center justify-between gap-4 py-5 sm:flex-row"
        >
          <p class="text-[11px] text-ink-400">
            © {{ year }} — تمامی حقوق معنوی مربوط به فروشگاه اینترنتی {{ appName }} است.
          </p>
          <div class="flex items-center gap-3">
            <span
              class="flex h-12 w-12 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-400"
              aria-label="نماد اعتماد الکترونیکی (placeholder)"
            >
              <app-icon name="shield" [size]="24" />
            </span>
            <span class="text-[10px] leading-snug text-ink-400">
              نماد اعتماد الکترونیکی<br />
              در حال دریافت
            </span>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  private readonly catalog = inject(CatalogService);

  /** Store display name. */
  protected readonly appName = AppConstants.appName;

  /** Menu-visible category tree for the footer column. */
  protected readonly menu = this.catalog.menuTree();

  /** Current Gregorian year for the copyright line. */
  protected readonly year = new Date().getFullYear();

  /** Quick navigation links. */
  protected readonly quickLinks = [
    { label: 'صفحه اصلی', route: '/' },
    { label: 'محصولات', route: '/products' },
    { label: 'ثبت‌نام', route: '/auth/register' },
    { label: 'ورود', route: '/auth/login' },
    { label: 'سبد خرید', route: '/cart' },
  ] as const;

  /** Trust badges above the footer grid. */
  protected readonly badges = [
    { icon: 'truck' as const, label: 'ارسال سریع', hint: 'به سراسر کشور' },
    { icon: 'shield' as const, label: 'ضمانت اصالت', hint: 'کیفیت تضمینی' },
    { icon: 'support' as const, label: 'پشتیبانی', hint: 'شنبه تا پنج‌شنبه' },
    { icon: 'card' as const, label: 'پرداخت امن', hint: 'درگاه معتبر' },
  ] as const;
}
