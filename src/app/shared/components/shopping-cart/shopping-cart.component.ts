import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartItem } from '../../../core/models';
import { CartService } from '../../../core/services/cart.service';
import { FaPricePipe, FaNumPipe } from '../../pipes/fa-price.pipe';
import { IconComponent } from '../icon/icon.component';

/**
 * Slide-in cart drawer.
 * Rendered once by the main layout and opened through its public `open()` method.
 */
@Component({
  selector: 'app-shopping-cart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FaPricePipe, FaNumPipe, IconComponent],
  templateUrl: './shopping-cart.component.html',
  styleUrl: './shopping-cart.component.css',
})
export class ShoppingCartComponent {
  protected readonly openModel = signal(false);
  protected readonly cart = inject(CartService);
  readonly isOpen = computed(() => this.openModel());

  unitPriceOf(line: CartItem): number {
    const size = line.unitSize && line.unitSize > 0 ? line.unitSize : 1;
    return line.unitPrice / size;
  }

  totalUnits(line: CartItem): number {
    return line.quantity * (line.unitSize && line.unitSize > 0 ? line.unitSize : 1);
  }

  open(): void {
    this.openModel.set(true);
  }

  close(): void {
    this.openModel.set(false);
  }
}
