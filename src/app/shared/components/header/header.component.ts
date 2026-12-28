import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AppConstants } from '../../../core/constants/app.constants';
import { CategoryMenuService } from '../../../core/services/category-menu.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { IconComponent } from '../icon/icon.component';
import { FaNumPipe } from '../../pipes/fa-price.pipe';

/**
 * Sticky storefront header: brand, primary nav, category menu, search,
 * cart badge and authentication entry points.
 *
 * The category menu is the live list served by `/api/categories/menu` —
 * ready-made categories only, each rendered as a single named link in
 * `displayOrder`. Desktop opens them in a compact dropdown panel, mobile in
 * a nested section of the drawer.
 */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, RouterLinkActive, IconComponent, FaNumPipe],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',

})
export class HeaderComponent {
  protected readonly cart = inject(CartService);
  protected readonly auth = inject(AuthService);
  private readonly categoryMenu = inject(CategoryMenuService);

  /** Fired when the cart icon should open the drawer owned by the layout. */
  @Output() readonly cartClick = new EventEmitter<void>();

  /** Store display name. */
  protected readonly appName = AppConstants.appName;

  /**
   * Category menu from the backend — ready-made categories only, in
   * `displayOrder`. Fetched once on first header render.
   */
  protected readonly menuItems = this.categoryMenu.items;

  /** Mobile drawer state. */
  protected menuOpen = false;

  /** Search box value. */
  protected query = '';

  constructor() {
    this.categoryMenu.load();
  }

  /** Units in the cart — reactively drives the header badge. */
  get count(): number {
    return this.cart.count();
  }

  /** Runs the search against the product list. */
  onSearch(): void {
    // Phase 2: route to /products with a `q` query param once the list page
    // implements filtering. The binding already captures the query here.
    this.menuOpen = false;
  }
}
