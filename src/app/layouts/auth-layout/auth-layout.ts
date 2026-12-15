import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { AppConstants } from '../../core/constants/app.constants';

/**
 * Two-column authentication shell: brand panel on wide screens, form area
 * on the right. Login and Register pages render into the outlet.
 */
@Component({
  selector: 'app-auth-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterOutlet],
  template: `
    <div class="flex min-h-screen flex-col bg-ink-50 lg:flex-row">
      <!-- Brand panel -->
      <aside
        class="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-800 to-brand-950 p-12 text-white lg:flex"
      >
        <a routerLink="/" class="flex items-center gap-2.5 self-start">
          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 2 L7 7 L7 21 L3 21 L3 8 L5 2 Z" />
              <path d="M18 2 L19 7 L19 21 L15 21 L15 8 L17 2 Z" />
              <path d="M7 12 L15 12" />
            </svg>
          </span>
          <span class="text-lg font-extrabold tracking-tight">{{ appName }}</span>
        </a>

        <div class="flex flex-col gap-4">
          <h1 class="text-3xl font-bold leading-tight">
            خریدی مطمئن<br />برای خانه‌ی شما
          </h1>
          <p class="max-w-sm text-sm leading-relaxed text-white/70">
            پرده‌های طلقی و توری در سایزهای استاندارد و سفارشی — با ضمانت کیفیت
            و ارسال به سراسر کشور.
          </p>
          <ul class="flex flex-col gap-2 text-sm text-white/80" role="list">
            <li>· پشتیبانی تلفنی همه روزه</li>
            <li>· پرداخت امن در محل تحویل</li>
            <li>· امکان سفارش در سایز دلخواه</li>
          </ul>
        </div>

        <p class="text-xs text-white/50">© {{ year }} — تمامی حقوق محفوظ است.</p>

        <!-- Soft decoration -->
        <div
          class="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-white/5"
          aria-hidden="true"
        ></div>
        <div
          class="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-white/5"
          aria-hidden="true"
        ></div>
      </aside>

      <!-- Form area -->
      <main class="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div class="w-full max-w-md">
          <!-- Mobile brand -->
          <a routerLink="/" class="mb-8 flex items-center justify-center gap-2.5 lg:hidden">
            <span
              class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 2 L7 7 L7 21 L3 21 L3 8 L5 2 Z" />
                <path d="M18 2 L19 7 L19 21 L15 21 L15 8 L17 2 Z" />
                <path d="M7 12 L15 12" />
              </svg>
            </span>
            <span class="text-lg font-extrabold tracking-tight text-brand-800">{{ appName }}</span>
          </a>

          <router-outlet />
        </div>
      </main>
    </div>
  `,
})
export class AuthLayout {
  /** Store display name. */
  protected readonly appName = AppConstants.appName;

  /** Current year for the copyright line. */
  protected readonly year = new Date().getFullYear();
}
