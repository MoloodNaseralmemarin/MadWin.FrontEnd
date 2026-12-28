import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="flex flex-col gap-6">
      <header class="flex flex-col gap-1.5">
        <h1 class="text-2xl font-bold text-ink-900">ثبت‌نام</h1>
        <p class="text-sm text-ink-500">
          حساب دارید؟
          <a routerLink="/auth/login" [queryParams]="returnUrl ? { returnUrl: returnUrl } : null" class="font-semibold text-brand-700 hover:underline">وارد شوید</a>
        </p>
      </header>

      <form [formGroup]="form" (ngSubmit)="submit()" class="flex flex-col gap-4" novalidate>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-ink-700">نام</label>
            <input formControlName="firstName" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100" />
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-semibold text-ink-700">نام خانوادگی</label>
            <input formControlName="lastName" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100" />
          </div>
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-ink-700">شماره موبایل</label>
          <input formControlName="cellPhone" type="tel" inputmode="numeric" dir="ltr" placeholder="09123456789" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-left text-sm focus:outline-none focus:ring-2 focus:ring-brand-100" />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-ink-700">رمز عبور (حداقل ۶ کاراکتر)</label>
          <input formControlName="password" type="password" dir="ltr" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-left text-sm focus:outline-none focus:ring-2 focus:ring-brand-100" />
        </div>
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-semibold text-ink-700">آدرس (اختیاری)</label>
          <textarea formControlName="address" rows="2" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-100"></textarea>
        </div>

        @if (error()) { <p class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700" role="alert">{{ error() }}</p> }

        <button type="submit" [disabled]="submitting()" class="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-brand-800 disabled:opacity-70">
          @if (submitting()) { در حال ثبت‌نام... } @else { ایجاد حساب }
        </button>
      </form>
    </div>
  `,
})
export class RegisterPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '';

  protected readonly form = this.fb.group({
    firstName: this.fb.control('', { validators: [Validators.required] }),
    lastName: this.fb.control('', { validators: [Validators.required] }),
    cellPhone: this.fb.control('', { validators: [Validators.required, Validators.pattern(/^09\d{9}$/)] }),
    password: this.fb.control('', { validators: [Validators.required, Validators.minLength(6)] }),
    address: this.fb.control(''),
  });

  protected submit(): void {
    this.error.set(null);
    if (this.form.invalid) { this.form.markAllAsTouched(); this.error.set('لطفاً فیلدهای الزامی را درست وارد کنید.'); return; }
    this.submitting.set(true);
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => { this.submitting.set(false); this.auth.redirectAfterLogin(this.returnUrl || '/'); },
      error: (err) => { this.submitting.set(false); this.error.set(err?.error?.detail || err?.error?.title || 'ثبت‌نام ناموفق بود.'); },
    });
  }
}
