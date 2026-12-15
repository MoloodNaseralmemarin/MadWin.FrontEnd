import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { IconComponent } from '../../shared/components/icon/icon.component';

/**
 * Login form.
 *
 * Strictly frontend for this phase: the credentials are validated, and a
 * successful submit shows a notice instead of calling an API. Wiring the
 * real endpoint means replacing the body of `submit()`.
 */
@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  template: `
    <div class="flex flex-col gap-6">
      <header class="flex flex-col gap-1.5">
        <h1 class="text-2xl font-bold text-ink-900">ورود به حساب کاربری</h1>
        <p class="text-sm text-ink-500">
          حساب ندارید؟
          <a routerLink="/auth/register" class="font-semibold text-brand-700 hover:underline">
            ثبت‌نام کنید
          </a>
        </p>
      </header>

      <form [formGroup]="form" (ngSubmit)="submit()" class="flex flex-col gap-4" novalidate>
        <!-- Phone -->
        <div class="flex flex-col gap-1.5">
          <label for="phone" class="text-xs font-semibold text-ink-700">
            شماره موبایل <span class="text-danger" aria-hidden="true">*</span>
          </label>
          <div class="relative">
            <input
              id="phone"
              formControlName="phone"
              type="tel"
              inputmode="numeric"
              dir="ltr"
              placeholder="09123456789"
              class="w-full rounded-xl border bg-white py-3 pr-4 pl-11 text-left text-sm transition-colors focus:outline-none focus:ring-2"
              [class]="fieldClass('phone')"
              [attr.aria-invalid]="invalid('phone')"
              [attr.aria-describedby]="invalid('phone') ? 'phone-error' : null"
            />
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400">
              <app-icon name="phone" [size]="17" />
            </span>
          </div>
          @if (invalid('phone')) {
            <p id="phone-error" class="text-[11px] font-medium text-danger" role="alert">
              {{ message('phone') }}
            </p>
          }
        </div>

        <!-- Password -->
        <div class="flex flex-col gap-1.5">
          <label for="password" class="text-xs font-semibold text-ink-700">
            رمز عبور <span class="text-danger" aria-hidden="true">*</span>
          </label>
          <div class="relative">
            <input
              id="password"
              formControlName="password"
              [type]="showPassword() ? 'text' : 'password'"
              dir="ltr"
              placeholder="••••••••"
              class="w-full rounded-xl border bg-white py-3 pr-4 pl-11 text-left text-sm transition-colors focus:outline-none focus:ring-2"
              [class]="fieldClass('password')"
              [attr.aria-invalid]="invalid('password')"
              [attr.aria-describedby]="invalid('password') ? 'password-error' : null"
            />
            <button
              type="button"
              (click)="showPassword.set(!showPassword())"
              class="absolute left-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-400 transition-colors hover:text-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              [attr.aria-label]="showPassword() ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'"
            >
              <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="16" />
            </button>
          </div>
          @if (invalid('password')) {
            <p id="password-error" class="text-[11px] font-medium text-danger" role="alert">
              {{ message('password') }}
            </p>
          }
        </div>

        <!-- Remember + forgot -->
        <div class="flex items-center justify-between gap-2">
          <label class="flex cursor-pointer items-center gap-2 text-xs text-ink-600">
            <input
              type="checkbox"
              formControlName="remember"
              class="h-4 w-4 rounded border-ink-300 text-brand-700 focus:ring-brand-400"
            />
            مرا به خاطر بسپار
          </label>
          <a href="#" class="text-xs font-semibold text-brand-700 hover:underline">
            رمز عبور را فراموش کرده‌اید؟
          </a>
        </div>

        <!-- Notice -->
        @if (notice()) {
          <p
            class="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs font-medium text-brand-700"
            role="status"
          >
            {{ notice() }}
          </p>
        }

        <button
          type="submit"
          [disabled]="submitting()"
          class="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          @if (submitting()) {
            <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
            در حال ورود…
          } @else {
            <app-icon name="login" [size]="17" />
            ورود به حساب
          }
        </button>
      </form>

      <p class="rounded-xl bg-ink-50 px-4 py-3 text-center text-[11px] leading-relaxed text-ink-400">
        این صفحه در حالت نمایش است — احراز هویت واقعی در فاز بعدی پیاده‌سازی می‌شود.
      </p>
    </div>
  `,
})
export class LoginPage {
  private readonly fb = inject(NonNullableFormBuilder);

  /** Toggles the password field between masked and plain text. */
  protected readonly showPassword = signal(false);

  /** Set while a (mock) request is in flight. */
  protected readonly submitting = signal(false);

  /** Confirmation shown after a validated submit. */
  protected readonly notice = signal<string | null>(null);

  /** The login form with its validation rules. */
  protected readonly form = this.fb.group({
    phone: this.fb.control('', {
      validators: [Validators.required, Validators.pattern(/^09\d{9}$/)],
    }),
    password: this.fb.control('', {
      validators: [Validators.required, Validators.minLength(6)],
    }),
    remember: this.fb.control(false),
  });

  /** True when a field has been touched and failed validation. */
  protected invalid(name: 'phone' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  /** First validation message for a field, or an empty string. */
  protected message(name: 'phone' | 'password'): string {
    const control = this.form.controls[name];
    if (control.errors?.['required']) return 'این فیلد الزامی است.';
    if (name === 'phone' && control.errors?.['pattern'])
      return 'شماره موبایل باید با ۰۹ آغاز و ۱۱ رقم باشد.';
    if (control.errors?.['minlength'])
      return `رمز عبور باید حداقل ${control.errors['minlength'].requiredLength} کاراکتر باشد.`;
    return '';
  }

  /** Tailwind classes for a field, tinted only once it is invalid. */
  protected fieldClass(name: 'phone' | 'password'): string {
    return this.invalid(name)
      ? 'border-danger focus:ring-danger/30'
      : 'border-ink-200 focus:border-brand-300 focus:ring-brand-100';
  }

  /** Validates and “submits” the form — mock only, no network call. */
  protected submit(): void {
    this.notice.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    // Mock delay so the loading state is visible — replaced by the real
    // authentication call in phase 2.
    setTimeout(() => {
      this.submitting.set(false);
      this.notice.set('احراز هویت در این مرحله فعال نیست — فرم با موفقیت اعتبارسنجی شد.');
    }, 900);
  }
}
