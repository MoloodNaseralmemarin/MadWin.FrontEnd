import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { FaNumPipe, FaPricePipe } from '../../shared/pipes/fa-price.pipe';

interface CheckoutResponse { orderId: string; orderNumber: string; subTotal: number; deliveryAmount: number; totalAmount: number; paymentStatus: string; status: string; message: string; paymentUrl?: string | null; }

@Component({
  selector: 'app-checkout-success-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FaPricePipe],
  template: `
    <section class="container-page py-10">
      <div class="mx-auto max-w-2xl rounded-3xl border border-ink-100 bg-white p-8 text-center shadow-[var(--shadow-soft)]">
        @if (order()) {
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full" [class.bg-emerald-50]="paid()" [class.text-emerald-600]="paid()" [class.bg-amber-50]="!paid()" [class.text-amber-600]="!paid()">
            <span class="text-3xl">{{ paid() ? '✓' : '!' }}</span>
          </div>
          <h1 class="text-2xl font-bold text-ink-900">{{ paid() ? 'پرداخت موفق' : 'سفارش ثبت شد' }}</h1>
          <p class="mt-2 text-sm text-ink-600">{{ message() }}</p>

          <div class="mx-auto mt-6 max-w-md rounded-2xl bg-ink-50 p-4 text-right text-sm">
            <div class="flex items-center justify-between py-2"><span class="text-ink-500">شماره سفارش</span><span class="font-bold text-ink-900">{{ order()!.orderNumber }}</span></div>
            <div class="flex items-center justify-between py-2"><span class="text-ink-500">مبلغ</span><span class="font-bold text-ink-900 num">{{ order()!.totalAmount | faPrice }} تومان</span></div>
            <div class="flex items-center justify-between py-2"><span class="text-ink-500">وضعیت پرداخت</span><span class="font-medium" [class.text-emerald-700]="paid()" [class.text-amber-700]="!paid()">{{ paid() ? 'پرداخت شده' : 'در انتظار پرداخت' }}</span></div>
          </div>

          @if (!paid()) {
            <button type="button" (click)="pay()" [disabled]="paying()" class="mt-6 inline-flex items-center justify-center rounded-2xl bg-brand-700 px-8 py-3.5 text-sm font-bold text-white hover:bg-brand-800 disabled:opacity-60">
              {{ paying() ? 'در حال اتصال به درگاه...' : 'پرداخت آنلاین' }}
            </button>
            <p class="mt-3 text-xs text-ink-400">درگاه پرداخت واقعی بعداً وصل می‌شود؛ این دکمه پرداخت را شبیه‌سازی و تأیید می‌کند.</p>
          } @else {
            <p class="mt-4 text-sm text-emerald-700">پیامک تأیید پرداخت برای شما ثبت شد.</p>
          }

          <div class="mt-6 flex flex-wrap items-center justify-center gap-4">
            <a [routerLink]="['/orders', order()!.orderId, 'invoice']" class="rounded-xl border border-brand-200 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">مشاهده / چاپ فاکتور</a>
            <a routerLink="/" class="text-sm font-semibold text-brand-700 hover:underline">بازگشت به فروشگاه</a>
          </div>
        } @else {
          <h1 class="text-xl font-bold text-ink-900">سفارشی برای نمایش نیست</h1>
          <a routerLink="/" class="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline">بازگشت به فروشگاه</a>
        }
      </div>
    </section>
  `,
})
export class CheckoutSuccessPage {
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  readonly order = signal<CheckoutResponse | null>((this.router.getCurrentNavigation()?.extras.state as any)?.order ?? (history.state as any)?.order ?? null);
  readonly paying = signal(false);
  readonly message = signal(this.order()?.message ?? '');

  paid(): boolean { return this.order()?.paymentStatus === 'Paid'; }

  pay(): void {
    const o = this.order();
    if (!o) return;
    this.paying.set(true);
    this.http.post<CheckoutResponse>(`${environment.apiBaseUrl}/orders/${o.orderId}/pay-confirm`, {}).subscribe({
      next: (res) => { this.paying.set(false); this.order.set(res); this.message.set(res.message); },
      error: () => { this.paying.set(false); this.message.set('تأیید پرداخت ناموفق بود. دوباره تلاش کنید.'); },
    });
  }
}
