import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { environment } from '../../../environments/environment';
import { FaNumPipe, FaPricePipe } from '../../shared/pipes/fa-price.pipe';

interface OrderItemDto { productTitle: string; productCode?: string | null; quantity: number; unitPrice: number; lineTotal: number; }
interface OrderDetailDto {
  id: string; orderNumber: string; createdAt: string; recipientName: string; recipientPhone: string; city: string; shippingAddress: string; note?: string | null;
  deliveryMethodName: string; subTotal: number; deliveryAmount: number; totalAmount: number; paymentStatus: string; status: string; items: OrderItemDto[];
}

@Component({
  selector: 'app-order-invoice-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, FaNumPipe, FaPricePipe],
  templateUrl: './order-invoice.page.html',
  styleUrl: './order-invoice.page.css',
})
export class OrderInvoicePage {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly baseUrl = environment.apiBaseUrl;

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly order = signal<OrderDetailDto | null>(null);

  constructor() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.error.set('شناسه سفارش نامعتبر است.'); this.loading.set(false); return; }
    this.http.get<OrderDetailDto>(`${this.baseUrl}/orders/${id}`).subscribe({
      next: (o) => { this.order.set(o); this.loading.set(false); },
      error: (err) => { this.error.set(err?.status === 401 ? 'برای دیدن فاکتور وارد حساب شوید.' : 'فاکتور پیدا نشد.'); this.loading.set(false); }
    });
  }

  print(): void { window.print(); }
}
