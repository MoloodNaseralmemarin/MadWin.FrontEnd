import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

import { IconComponent } from '../../shared/components/icon/icon.component';

/** Cross-field check: the confirmation must equal the password. */
function matchPassword(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirm')?.value;
  if (!password || !confirm) return null;
  return password === confirm ? null : { mismatch: true };
}

/**
 * Registration form.
 *
 * Frontend validation only for this phase: every field shows its own
 * message, the password strength is graded live and the submit handler
 * simulates a request. Wiring the real endpoint means replacing the body
 * of `submit()`.
 */
@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  template: `
    <div class="flex flex-col gap-6">
      <header class="flex flex-col gap-1.5">
        <h1 class="text-2xl font-bold text-ink-900">ساخت حساب کاربری</h1>
        <p class="text-sm text-ink-500">
          حساب دارید؟
          <a routerLink="/auth/login" class="font-semibold text-brand-700 hover:underline">
            وارد شوید
          </a>
        </p>
      </header>

      <form [formGroup]="form" (ngSubmit)="submit()" class="flex flex-col gap-4" novalidate>
        <!-- Full name -->
        <div class="flex flex-col gap-1.5">
          <label for="name" class="text-xs font-semibold text-ink-700">
            نام و نام خانوادگی <span class="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="name"
            formControlName="name"
            type="text"
            placeholder="مثلاً: علی رضایی"
            class="w-full rounded-xl border bg-white py-3 px-4 text-sm transition-colors focus:outline-none focus:ring-2"
            [class]="fieldClass('name')"
            [attr.aria-invalid]="invalid('name')"
            [attr.aria-describedby]="invalid('name') ? 'name-error' : null"
          />
          @if (invalid('name')) {
            <p id="name-error" class="text-[11px] font-medium text-danger" role="alert">
              {{ message('name') }}
            </p>
          }
        </div>

        <!-- Phone -->
        <div class="flex flex-col gap-1.5">
          <label for="phone" class="text-xs font-semibold text-ink-700">
            شماره موبایل <span class="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="phone"
            formControlName="phone"
            type="tel"
            inputmode="numeric"
            dir="ltr"
            placeholder="09123456789"
            class="w-full rounded-xl border bg-white py-3 px-4 text-left text-sm transition-colors focus:outline-none focus:ring-2"
            [class]="fieldClass('phone')"
            [attr.aria-invalid]="invalid('phone')"
            [attr.aria-describedby]="invalid('phone') ? 'phone-error' : null"
          />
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
              placeholder="حداقل ۶ کاراکتر"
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

          <!-- Strength meter -->
          @if (form.controls.password.value) {
            <div class="flex items-center gap-2" aria-hidden="true">
              <div class="flex h-1.5 flex-1 gap-1">
                @for (bar of [0, 1, 2, 3]; track bar) {
                  <span
                    class="h-full flex-1 rounded-full transition-colors duration-300"
                    [class]="bar < strength().score ? strength().color : 'bg-ink-200'"
                  ></span>
                }
              </div>
              <span class="text-[10px] font-semibold text-ink-500">{{ strength().label }}</span>
            </div>
          }

          @if (invalid('password')) {
            <p id="password-error" class="text-[11px] font-medium text-danger" role="alert">
              {{ message('password') }}
            </p>
          }
        </div>

        <!-- Confirm -->
        <div class="flex flex-col gap-1.5">
          <label for="confirm" class="text-xs font-semibold text-ink-700">
            تکرار رمز عبور <span class="text-danger" aria-hidden="true">*</span>
          </label>
          <input
            id="confirm"
            formControlName="confirm"
            [type]="showPassword() ? 'text' : 'password'"
            dir="ltr"
            placeholder="رمز عبور را دوباره وارد کنید"
            class="w-full rounded-xl border bg-white py-3 px-4 text-left text-sm transition-colors focus:outline-none focus:ring-2"
            [class]="fieldClass('confirm')"
            [attr.aria-invalid]="invalid('confirm')"
            [attr.aria-describedby]="invalid('confirm') ? 'confirm-error' : null"
          />
          @if (invalid('confirm')) {
            <p id="confirm-error" class="text-[11px] font-medium text-danger" role="alert">
              {{ message('confirm') }}
            </p>
          }
        </div>

        <!-- Terms -->
        <div class="flex flex-col gap-1.5">
          <label class="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-ink-600">
            <input
              type="checkbox"
              formControlName="terms"
              class="mt-0.5 h-4 w-4 shrink-0 rounded border-ink-300 text-brand-700 focus:ring-brand-400"
            />
            قوانین و مقررات فروشگاه را می‌پذیرم.
          </label>
          @if (invalid('terms')) {
            <p class="text-[11px] font-medium text-danger" role="alert">
              پذیرش قوانین برای ثبت‌نام الزامی است.
            </p>
          }
        </div>

        <!-- Error toast -->
        @if (formError()) {
          <p
            class="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-xs font-medium text-danger"
            role="alert"
          >
            {{ formError() }}
          </p>
        }

        <button
          type="submit"
          [disabled]="submitting()"
          class="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          @if (submitting()) {
            <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
            در حال ثبت‌نام…
          } @else {
            <app-icon name="register" [size]="17" />
            ثبت‌نام در فروشگاه
          }
        </button>
      </form>

      <p class="rounded-xl bg-ink-50 px-4 py-3 text-center text-[11px] leading-relaxed text-ink-400">
        این صفحه در حالت نمایش است — ثبت‌نام واقعی در فاز بعدی پیاده‌سازی می‌شود.
      </p>
    </div>
  `,
})
export class RegisterPage {
  private readonly fb = inject(NonNullableFormBuilder);

  /** Toggles both password fields between masked and plain text. */
  protected readonly showPassword = signal(false);

  /** Set while a (mock) request is in flight. */
  protected readonly submitting = signal(false);

  /** Form-level message, shown above the submit button. */
  protected readonly formError = signal<string | null>(null);

  /** The registration form with its validation rules. */
  protected readonly form = this.fb.group(
    {
      name: this.fb.control('', {
        validators: [Validators.required, Validators.minLength(3)],
      }),
      phone: this.fb.control('', {
        validators: [Validators.required, Validators.pattern(/^09\d{9}$/)],
      }),
      password: this.fb.control('', {
        validators: [Validators.required, Validators.minLength(6)],
      }),
      confirm: this.fb.control('', {
        validators: [Validators.required],
      }),
      terms: this.fb.control(false, {
        validators: [Validators.requiredTrue],
      }),
    },
    { validators: matchPassword },
  );

  /** Live password strength — label, score and colour for the four bars. */
  protected readonly strength = computed(() => {
    const value = this.form.controls.password.value;
    let score = 0;
    if (value.length >= 6) score++;
    if (value.length >= 10) score++;
    if (/[0-9]/.test(value) && /[a-zA-Z]/.test(value)) score++;
    if (/[^a-zA-Z0-9]/.test(value)) score++;

    const levels = [
      { label: 'خیلی ضعیف', color: 'bg-danger' },
      { label: 'ضعیف', color: 'bg-danger' },
      { label: 'متوسط', color: 'bg-gold-500' },
      { label: 'قوی', color: 'bg-success' },
      { label: 'بسیار قوی', color: 'bg-success' },
    ];
    return { ...levels[Math.min(score, 4)], score };
  });

  /** True when a field has been touched and failed validation. */
  protected invalid(name: 'name' | 'phone' | 'password' | 'confirm' | 'terms'): boolean {
    const control = this.form.controls[name];
    if (name === 'confirm') {
      return (
        (control.invalid || this.form.errors?.['mismatch']) &&
        (control.touched || control.dirty)
      );
    }
    return control.invalid && (control.touched || control.dirty);
  }

  /** First validation message for a field, or an empty string. */
  protected message(name: 'name' | 'phone' | 'password' | 'confirm'): string {
    const control = this.form.controls[name];
    if (control.errors?.['required']) return 'این فیلد الزامی است.';

    if (name === 'name' && control.errors?.['minlength'])
      return 'نام باید حداقل ۳ کاراکتر باشد.';
    if (name === 'phone' && control.errors?.['pattern'])
      return 'شماره موبایل باید با ۰۹ آغاز و ۱۱ رقم باشد.';
    if (name === 'password' && control.errors?.['minlength'])
      return 'رمز عبور باید حداقل ۶ کاراکتر باشد.';
    if (name === 'confirm' && this.form.errors?.['mismatch'])
      return 'تکرار رمز عبور با رمز عبور مطابقت ندارد.';
    return '';
  }

  /** Tailwind classes for a field, tinted only once it is invalid. */
  protected fieldClass(name: 'name' | 'phone' | 'password' | 'confirm'): string {
    return this.invalid(name)
      ? 'border-danger focus:ring-danger/30'
      : 'border-ink-200 focus:border-brand-300 focus:ring-brand-100';
  }

  /** Validates and “submits” the form — mock only, no network call. */
  protected submit(): void {
    this.formError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.formError.set('لطفاً خطاهای فرم را برطرف کنید.');
      return;
    }

    this.submitting.set(true);
    setTimeout(() => {
      this.submitting.set(false);
      this.formError.set('ثبت‌نام در این مرحله فعال نیست — فرم با موفقیت اعتبارسنجی شد.');
    }, 900);
  }
}
