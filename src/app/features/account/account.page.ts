import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../core/services/auth.service';

interface OrderSummary {
  id: string;
  orderNumber: string;
  createDate: string;
  totalAmount: number;
  paymentStatus: string;
  status: string;
  city: string;
  shippingAddress: string;
}

@Component({
  selector: 'app-account-page',
  imports: [RouterLink, DatePipe, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block;' },
  templateUrl: './account.page.html',
  styleUrl: './account.page.css',
})
export class AccountPage {
  private readonly http = inject(HttpClient);
  readonly auth = inject(AuthService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly orders = signal<OrderSummary[]>([]);

  constructor() {
    this.http.get<OrderSummary[]>(`${environment.apiBaseUrl}/orders/mine`).subscribe({
      next: (items) => { this.orders.set(items ?? []); this.loading.set(false); },
      error: () => { this.error.set('خطا در دریافت سفارش‌ها.'); this.loading.set(false); },
    });
  }

  statusLabel(status: string): string {
    const map: Record<string, string> = {
      AwaitingPayment: 'در انتظار پرداخت',
      Processing: 'در حال پردازش',
      Shipped: 'ارسال شده',
      Delivered: 'تحویل شده',
      Cancelled: 'لغو شده',
    };
    return map[status] ?? status;
  }

  paymentLabel(status: string): string {
    const map: Record<string, string> = { Pending: 'پرداخت نشده', Paid: 'پرداخت شده', Failed: 'ناموفق' };
    return map[status] ?? status;
  }

  logout(): void { this.auth.logout('/'); }
}
