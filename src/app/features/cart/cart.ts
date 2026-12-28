import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartItem } from '../../core/models';
import { CartService } from '../../core/services/cart.service';
import { FaPricePipe, FaNumPipe } from '../../shared/pipes/fa-price.pipe';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-cart-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FaPricePipe, FaNumPipe, IconComponent],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class CartPage {
  protected readonly cart = inject(CartService);

  unitPriceOf(line: CartItem): number {
    const size = line.unitSize && line.unitSize > 0 ? line.unitSize : 1;
    return line.unitPrice / size;
  }

  totalUnits(line: CartItem): number {
    return line.quantity * (line.unitSize && line.unitSize > 0 ? line.unitSize : 1);
  }

  setQty(productId: number | string, raw: string): void {
    const latin = String(raw ?? '').replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٬,]/g, '').trim();
    const n = Number.parseInt(latin, 10);
    if (Number.isFinite(n) && n >= 1) this.cart.setQuantity(productId, n);
  }
}
