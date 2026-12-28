import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';
import { FaNumPipe, FaPricePipe } from '../../shared/pipes/fa-price.pipe';
import { IconComponent } from '../../shared/components/icon/icon.component';

interface DeliveryMethod { id: string; name: string; cost: number; isActive: boolean; }
interface CheckoutResponse { orderId: string; orderNumber: string; subTotal: number; deliveryAmount: number; totalAmount: number; paymentStatus: string; status: string; message: string; paymentUrl?: string | null; }

@Component({
  selector: 'app-checkout-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FormsModule, FaNumPipe, FaPricePipe],
  template: `
    <section class="container-page py-8 md:py-12">
      <h1 class="mb-6 text-xl font-bold text-ink-900 sm:text-2xl">تسویه حساب</h1>

      @if (cart.isEmpty()) {
        <div class="rounded-2xl border border-ink-100 bg-white p-8 text-center">
          <p class="text-ink-600">سبد خرید شما خالی است.</p>
          <a routerLink="/products" class="mt-4 inline-flex rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white">مشاهده محصولات</a>
        </div>
      } @else {
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
          <div class="rounded-2xl border border-ink-100 bg-white p-5">
            <h2 class="mb-4 text-base font-bold text-ink-900">اطلاعات ارسال</h2>

            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              <label class="block">
                <span class="mb-1 block text-sm font-medium text-ink-700">نام و نام خانوادگی گیرنده</span>
                <input class="w-full rounded-xl border border-ink-200 px-3 py-3 text-sm" [(ngModel)]="form.recipientName" name="recipientName" />
              </label>
              <label class="block">
                <span class="mb-1 block text-sm font-medium text-ink-700">شماره موبایل</span>
                <input class="w-full rounded-xl border border-ink-200 px-3 py-3 text-sm text-left" dir="ltr" [(ngModel)]="form.recipientPhone" name="recipientPhone" placeholder="09123456789" />
              </label>
              <label class="block md:col-span-2">
                <span class="mb-1 block text-sm font-medium text-ink-700">شهر</span>
                <input class="w-full rounded-xl border border-ink-200 px-3 py-3 text-sm" [(ngModel)]="form.city" name="city" />
              </label>
              <label class="block md:col-span-2">
                <span class="mb-1 block text-sm font-medium text-ink-700">آدرس کامل</span>
                <textarea class="w-full rounded-xl border border-ink-200 px-3 py-3 text-sm" rows="3" [(ngModel)]="form.address" name="address"></textarea>
              </label>
              <label class="block md:col-span-2">
                <span class="mb-1 block text-sm font-medium text-ink-700">توضیحات (اختیاری)</span>
                <textarea class="w-full rounded-xl border border-ink-200 px-3 py-3 text-sm" rows="2" [(ngModel)]="form.note" name="note"></textarea>
              </label>
            </div>

            <hr class="my-5 border-ink-100" />
            <h2 class="mb-3 text-base font-bold text-ink-900">روش ارسال</h2>
            @if (loadingMethods()) {
              <p class="text-sm text-ink-500">در حال دریافت روش‌های ارسال...</p>
            } @else if (deliveryMethods().length === 0) {
              <p class="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">روش ارسالی ثبت نشده است. از پنل مدیریت یک روش ارسال فعال اضافه کنید.</p>
            } @else {
              <div class="flex flex-col gap-2">
                @for (m of deliveryMethods(); track m.id) {
                  <label class="flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3" [class.border-brand-500]="form.deliveryMethodId === m.id" [class.bg-brand-50]="form.deliveryMethodId === m.id" [class.border-ink-200]="form.deliveryMethodId !== m.id">
                    <div class="flex items-center gap-3">
                      <input type="radio" name="deliveryMethod" [value]="m.id" [(ngModel)]="form.deliveryMethodId" />
                      <span class="text-sm font-medium text-ink-800">{{ m.name }}</span>
                    </div>
                    <span class="text-sm text-ink-600">{{ m.cost | faPrice }} تومان</span>
                  </label>
                }
              </div>
            }

            <hr class="my-5 border-ink-100" />
            <h2 class="mb-3 text-base font-bold text-ink-900">روش پرداخت</h2>
            <label class="flex items-center gap-3 rounded-xl border border-brand-500 bg-brand-50 px-4 py-3">
              <input type="radio" checked disabled />
              <span class="text-sm font-medium text-ink-800">پرداخت آنلاین</span>
            </label>

            @if (error()) {
              <div class="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error() }}</div>
            }
          </div>

          <aside class="h-fit rounded-2xl border border-ink-100 bg-white p-5 shadow-[var(--shadow-soft)] lg:sticky lg:top-28">
            <h2 class="mb-4 text-base font-bold text-ink-900">خلاصه سفارش</h2>
            <div class="flex flex-col gap-3 text-sm">
              @for (line of cart.lines(); track line.productId) {
                <div class="flex items-center justify-between gap-3">
                  <span class="text-ink-600">{{ line.name }} <span class="text-ink-400">({{ line.quantity | faNum }})</span></span>
                  <span class="font-medium text-ink-900 num">{{ (line.unitPrice * line.quantity) | faPrice }}</span>
                </div>
              }
            </div>
            <hr class="my-4 border-ink-100" />
            <div class="flex items-center justify-between text-sm">
              <span class="text-ink-500">جمع کالاها</span>
              <span class="font-semibold text-ink-900 num">{{ cart.subtotal() | faPrice }} تومان</span>
            </div>
            <div class="mt-2 flex items-center justify-between text-sm">
              <span class="text-ink-500">هزینه ارسال</span>
              <span class="font-semibold text-ink-900 num">{{ selectedDeliveryCost() | faPrice }} تومان</span>
            </div>
            <div class="mt-4 flex items-center justify-between border-t border-ink-100 pt-4">
              <span class="font-bold text-ink-900">مبلغ قابل پرداخت</span>
              <span class="text-lg font-bold text-brand-700 num">{{ (cart.subtotal() + selectedDeliveryCost()) | faPrice }} <span class="text-xs font-normal text-ink-400">تومان</span></span>
            </div>

            <button type="button" (click)="submit()" [disabled]="submitting() || !form.deliveryMethodId"
              class="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-60">
              @if (submitting()) { در حال ثبت سفارش... } @else { ثبت سفارش و پرداخت آنلاین }
            </button>
            <p class="mt-3 text-[11px] leading-6 text-ink-400">با ثبت سفارش، پیامک تأیید برای شما ارسال می‌شود.</p>
          </aside>
        </div>
      }
    </section>
  `,
})
export class CheckoutPage {
  protected readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly deliveryMethods = signal<DeliveryMethod[]>([]);
  readonly loadingMethods = signal(true);
  readonly submitting = signal(false);
  readonly error = signal<string | null>(null);

  form = {
    recipientName: this.auth.user()?.fullName ?? '',
    recipientPhone: this.auth.user()?.cellPhone ?? '',
    city: '',
    address: '',
    note: '',
    deliveryMethodId: '',
  };

  constructor() {
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: '/checkout' } });
      return;
    }
    this.http.get<DeliveryMethod[]>(`${environment.apiBaseUrl}/delivery-methods`).subscribe({
      next: (items) => {
        this.deliveryMethods.set(items ?? []);
        if (items?.length) this.form.deliveryMethodId = items[0].id;
        this.loadingMethods.set(false);
      },
      error: () => { this.loadingMethods.set(false); this.error.set('دریافت روش‌های ارسال ناموفق بود.'); }
    });
  }

  selectedDeliveryCost(): number {
    const m = this.deliveryMethods().find(x => x.id === this.form.deliveryMethodId);
    return m?.cost ?? 0;
  }

  submit(): void {
    this.error.set(null);
    if (!this.form.recipientName || !this.form.recipientPhone || !this.form.city || !this.form.address) {
      this.error.set('نام گیرنده، موبایل، شهر و آدرس را کامل کنید.');
      return;
    }
    if (!this.form.deliveryMethodId) { this.error.set('روش ارسال را انتخاب کنید.'); return; }

    this.submitting.set(true);
    const payload = {
      deliveryMethodId: this.form.deliveryMethodId,
      recipientName: this.form.recipientName,
      recipientPhone: this.form.recipientPhone,
      city: this.form.city,
      address: this.form.address,
      note: this.form.note || null,
      items: this.cart.lines().map(l => ({ productId: l.productId, quantity: l.quantity })),
    };

    this.http.post<CheckoutResponse>(`${environment.apiBaseUrl}/orders/checkout`, payload).subscribe({
      next: (res) => {
        this.submitting.set(false);
        this.cart.clear();
        this.router.navigate(['/checkout/success'], { state: { order: res } });
      },
      error: (err) => {
        this.submitting.set(false);
        this.error.set(err?.error?.detail || err?.error?.title || 'ثبت سفارش ناموفق بود.');
      },
    });
  }
}
