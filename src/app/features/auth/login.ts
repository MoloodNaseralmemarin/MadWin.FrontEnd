import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { AuthService } from '../../core/services/auth.service';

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
          <a routerLink="/auth/register" [queryParams]="returnUrl ? { returnUrl: returnUrl } : null" class="font-semibold text-brand-700 hover:underline">ثبت‌نام کنید</a>
        </p>
      </header>

      <form [formGroup]="form" (ngSubmit)="submit()" class="flex flex-col gap-4" novalidate>
        <div class="flex flex-col gap-1.5">
          <label for="phone" class="text-xs font-semibold text-ink-700">شماره موبایل <span class="text-danger" aria-hidden="true">*</span></label>
          <div class="relative">
            <input id="phone" formControlName="phone" type="tel" inputmode="numeric" dir="ltr" placeholder="09123456789"
              class="w-full rounded-xl border bg-white py-3 pr-4 pl-11 text-left text-sm transition-colors focus:outline-none focus:ring-2"
              [class]="fieldClass('phone')" [attr.aria-invalid]="invalid('phone')" />
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"><app-icon name="phone" [size]="17" /></span>
          </div>
          @if (invalid('phone')) { <p class="text-[11px] font-medium text-danger" role="alert">{{ message('phone') }}</p> }
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="password" class="text-xs font-semibold text-ink-700">رمز عبور <span class="text-danger" aria-hidden="true">*</span></label>
          <div class="relative">
            <input id="password" formControlName="password" [type]="showPassword() ? 'text' : 'password'" dir="ltr" placeholder="******"
              class="w-full rounded-xl border bg-white py-3 pr-4 pl-11 text-left text-sm transition-colors focus:outline-none focus:ring-2"
              [class]="fieldClass('password')" [attr.aria-invalid]="invalid('password')" />
            <button type="button" (click)="showPassword.set(!showPassword())" class="absolute left-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-ink-400 transition-colors hover:text-ink-700">
              <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="16" />
            </button>
          </div>
          @if (invalid('password')) { <p class="text-[11px] font-medium text-danger" role="alert">{{ message('password') }}</p> }
        </div>

        @if (error()) {
          <p class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700" role="alert">{{ error() }}</p>
        }

        <button type="submit" [disabled]="submitting()"
          class="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-70">
          @if (submitting()) { <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span> در حال ورود... }
          @else { <app-icon name="login" [size]="17" /> ورود به حساب }
        </button>
      </form>
    </div>
  `,
})
export class LoginPage {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  protected readonly showPassword = signal(false);
  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '';

  protected readonly form = this.fb.group({
    phone: this.fb.control('', { validators: [Validators.required, Validators.pattern(/^09\d{9}$/)] }),
    password: this.fb.control('', { validators: [Validators.required, Validators.minLength(6)] }),
  });

  protected invalid(name: 'phone' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }
  protected message(name: 'phone' | 'password'): string {
    const control = this.form.controls[name];
    if (control.errors?.['required']) return 'این فیلد الزامی است.';
    if (name === 'phone' && control.errors?.['pattern']) return 'شماره موبایل باید با 09 شروع شود و 11 رقم باشد.';
    if (control.errors?.['minlength']) return `رمز عبور باید حداقل ${control.errors['minlength'].requiredLength} کاراکتر باشد.`;
    return '';
  }
  protected fieldClass(name: 'phone' | 'password'): string {
    return this.invalid(name) ? 'border-danger focus:ring-danger/30' : 'border-ink-200 focus:border-brand-300 focus:ring-brand-100';
  }

  protected submit(): void {
    this.error.set(null);
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.submitting.set(true);
    const v = this.form.getRawValue();
    this.auth.login(v.phone, v.password).subscribe({
      next: () => { this.submitting.set(false); this.auth.redirectAfterLogin(this.returnUrl || '/'); },
      error: (err) => { this.submitting.set(false); this.error.set(err?.error?.detail || err?.error?.title || 'ورود ناموفق بود.'); },
    });
  }
}
