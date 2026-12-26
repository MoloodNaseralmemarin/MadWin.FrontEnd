import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { IconComponent } from '../../shared/components/icon/icon.component';

/** 404 page, reached through the storefront wildcard route. */
@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent],
  template: `
    <section>
      <div class="container-page flex flex-col items-center justify-center gap-5 py-24 text-center md:py-32">
        <span class="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50 text-brand-700">
          <app-icon name="search" [size]="38" />
        </span>

        <div class="flex flex-col gap-2">
          <h1 class="text-3xl font-bold text-ink-900">صفحه مورد نظر یافت نشد</h1>
          <p class="max-w-md text-sm leading-relaxed text-ink-500">
            آدرسی که وارد کرده‌اید اشتباه است یا صفحه حذف شده است. به فروشگاه بازگردید.
          </p>
        </div>

        <div class="mt-2 flex flex-wrap items-center justify-center gap-3">
          <a
            routerLink="/"
            class="inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-800"
          >
            <app-icon name="back" [size]="17" />
            بازگشت به خانه
          </a>
          <a
            routerLink="/products"
            class="inline-flex items-center gap-2 rounded-2xl border border-ink-200 px-6 py-3 text-sm font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-700"
          >
            مشاهده محصولات
          </a>
        </div>
      </div>
    </section>
  `,
})
export class NotFoundPage {}
