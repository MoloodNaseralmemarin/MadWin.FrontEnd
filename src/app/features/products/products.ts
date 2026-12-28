import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Category, Product } from '../../core/models';
import { CartService } from '../../core/services/cart.service';
import { CatalogService } from '../../core/services/catalog.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { toPersianDigits } from '../../shared/pipes/fa-price.pipe';

/**
 * Product listing page.
 *
 * Opens on the full catalogue and on `/products/:slug` renders the details
 * of one product â€” name, blurb, price, sizing and related items â€” with an
 * add-to-cart stepper.
 */
@Component({
  selector: 'app-products',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, ProductCardComponent],
  templateUrl: './products.html',
  styleUrl: './products.css',

})
export class ProductsPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(CatalogService);
  private readonly cartService = inject(CartService);

  /** Categories that actually hold products, for the filter pills. */
  protected get families(): Category[] {
    return this.catalog.categories();
  }

  /** Active family filter (`all` = no filter). */
  protected readonly activeFamily = signal<string>('all');

  /** Selected quantity on the details view. */
  protected readonly quantity = signal(1);

  private readonly slug = signal('');
  /** The product whose details are showing, if any. */
  protected readonly product = computed(() => {
    const slug = this.slug();
    return slug ? this.catalog.bySlug(slug) : undefined;
  });

  /** Products currently shown in the grid, honouring the family filter. */
  protected readonly lineup = computed(() => {
    const family = this.activeFamily();
    const all = this.catalog.products();
    return family === 'all' ? all : this.catalog.byCategory(family);
  });

  /** Products related to the selected one, from the same family. */
  protected readonly related = computed(() => {
    const selected = this.product();
    if (!selected) return [];
    return this.catalog
      .products()
      .filter((p) => p.categoryId === selected.categoryId && p.id !== selected.id)
      .slice(0, 4);
  });

  /** Reads the selected product's slug from the route on first paint. */
  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.slug.set(params.get('slug') ?? '');
      this.quantity.set(1);
    });
  }

  /** Whether the given product has an active discount. */
  hasDiscount(item: Product): boolean {
    return item.discountedPrice !== undefined && item.discountedPrice < item.price;
  }

  /** Final price of the given product, formatted with Persian digits. */
  priceOf(item: Product): string {
    return toPersianDigits((item.discountedPrice ?? item.price).toLocaleString('en-US'));
  }

  /** Unit price (price per single piece), formatted with Persian digits. */
  unitPriceOf(item: Product): string {
    const total = item.discountedPrice ?? item.price;
    const up = item.unitPrice ?? (item.unitSize > 0 ? total / item.unitSize : total);
    return toPersianDigits(Math.round(up).toLocaleString('en-US'));
  }

  /** Pre-discount price of the given product, formatted with Persian digits. */
  originalPriceOf(item: Product): string {
    return toPersianDigits(item.price.toLocaleString('en-US'));
  }
  /** Total price (unit * quantity), formatted with Persian digits. */
  totalPriceOf(item: Product): string {
    return toPersianDigits(((item.discountedPrice ?? item.price) * this.quantity()).toLocaleString('en-US'));
  }

  /** Total original price (unit * quantity), formatted with Persian digits. */
  totalOriginalPriceOf(item: Product): string {
    return toPersianDigits((item.price * this.quantity()).toLocaleString('en-US'));
  }

  /** Quantity in Persian digits. */
  quantityFa(): string {
    return toPersianDigits(this.quantity());
  }
  /** Total pieces (quantity * unitSize), formatted with Persian digits. */
  totalPiecesFa(item: Product): string {
    return toPersianDigits(this.quantity() * (item.unitSize || 1));
  }

  /** Whole-percent saving of the given product, in Persian digits. */
  percentOf(item: Product): string {
    if (item.discountedPrice === undefined) return 'Û°';
    const saved = item.price - item.discountedPrice;
    return toPersianDigits(Math.round((saved / item.price) * 100));
  }

  /** Labels the quantity stepper up, starting at one. */
  increment(): void {
    this.quantity.update((value) => value + 1);
  }

  /** Labels the quantity stepper down, never below one. */
  decrement(): void {
    this.quantity.update((value) => Math.max(1, value - 1));
  }

  /** Sets quantity from manual input (minimum 1). */
  setQuantity(raw: string): void {
    const n = Number.parseInt(raw, 10);
    this.quantity.set(Number.isFinite(n) && n >= 1 ? n : 1);
  }

  /** Adds the current quantity of a product to the session cart. */
  addToCart(item: Product): void {
    const unitPrice = item.discountedPrice ?? item.price;
    this.cartService.add(
      {
        productId: item.id,
        name: item.name,
        unitPrice,
        originalPrice: item.discountedPrice !== undefined ? item.price : undefined,
        image: item.image,
        size: item.size,
        unitName: item.unitName,
        unitSize: item.unitSize,
      },
      this.quantity(),
    );
  }

  /** Service points shown under the details view. */
  protected readonly assurance = [
    'Ø§Ø±Ø³Ø§Ù„ Ø¨Ù‡ Ø³Ø±Ø§Ø³Ø± Ú©Ø´ÙˆØ±',
    'Ù¾Ø´ØªÛŒØ¨Ø§Ù†ÛŒ ØªÙ„ÙÙ†ÛŒ Ù¾Ø³ Ø§Ø² Ø®Ø±ÛŒØ¯',
    'Ø§Ù…Ú©Ø§Ù† Ø³ÙØ§Ø±Ø´ Ø¯Ø± Ø³Ø§ÛŒØ² Ø¯Ù„Ø®ÙˆØ§Ù‡',
    'Ø¶Ù…Ø§Ù†Øª Ú©ÛŒÙÛŒØª Ù…Ø­ØµÙˆÙ„',
  ] as const;
}

