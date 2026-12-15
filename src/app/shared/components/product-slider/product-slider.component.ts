import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  ViewChild,
  afterNextRender,
  signal,
} from '@angular/core';

import { Product } from '../../../core/models';
import { ProductCardComponent } from '../product-card/product-card.component';
import { IconComponent } from '../icon/icon.component';

/**
 * Horizontally scrolling product strip with arrow controls.
 *
 * The rail is a real scroll container, so trackpads and phones scroll it
 * natively; the buttons page through it one viewport at a time. No carousel
 * library, no flux state — just a scrolled list.
 */
@Component({
  selector: 'app-product-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ProductCardComponent, IconComponent],
  template: `
    <div class="relative">
      <!-- Rail -->
      <ul
        #rail
        class="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2"
        tabindex="0"
        role="list"
        [attr.aria-label]="ariaLabel"
        (scroll)="onScroll()"
      >
        @for (product of products; track product.id) {
          <li class="w-[260px] shrink-0 snap-start sm:w-[280px]">
            <app-product-card [product]="product" />
          </li>
        }
      </ul>

      <!-- Controls -->
      @if (showControls()) {
        <button
          type="button"
          (click)="slideBy(-1)"
          class="absolute top-1/2 right-0 z-10 hidden h-11 w-11 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 shadow-[var(--shadow-soft)] transition-all hover:border-brand-300 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 md:inline-flex"
          [attr.aria-label]="'محصول قبلی'"
          [disabled]="atStart()"
        >
          <app-icon name="chevron-right" [size]="20" />
        </button>

        <button
          type="button"
          (click)="slideBy(1)"
          class="absolute top-1/2 left-0 z-10 hidden h-11 w-11 -translate-y-1/2 -translate-x-1/2 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 shadow-[var(--shadow-soft)] transition-all hover:border-brand-300 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 md:inline-flex"
          [attr.aria-label]="'محصول بعدی'"
          [disabled]="atEnd()"
        >
          <app-icon name="chevron-left" [size]="20" />
        </button>
      }
    </div>
  `,
})
export class ProductSliderComponent {
  /** Products shown in the strip. */
  @Input({ required: true }) products: Product[] = [];

  /** Accessible label for the scroll region. */
  @Input() ariaLabel = 'فهرست محصولات';

  /** The scrollable list element. */
  @ViewChild('rail') rail?: ElementRef<HTMLElement>;

  /** Whether the rail is wide enough to need arrow controls. */
  protected readonly showControls = signal(false);
  /** Whether the rail is scrolled to its start. */
  protected readonly atStart = signal(true);
  /** Whether the rail is scrolled to its end. */
  protected readonly atEnd = signal(false);

  constructor() {
    // The rail exists on first render in a template-only component, so a
    // single deferred read is enough; scroll events keep the flags fresh.
    afterNextRender(() => this.evaluate());
  }

  /** Recomputes the edge flags while the user scrolls. */
  onScroll(): void {
    this.evaluate();
  }

  /** Pages the rail by one viewport in the given direction. */
  slideBy(direction: number): void {
    const rail = this.rail?.nativeElement;
    if (!rail) return;
    // Flipped for RTL: "next" (+1) scrolls the rail toward its left edge.
    const distance = rail.clientWidth * 0.85;
    rail.scrollBy({ left: direction * -distance, behavior: 'smooth' });
  }

  /** Recomputes overflow and edge flags from live scroll geometry. */
  private evaluate(): void {
    const rail = this.rail?.nativeElement;
    if (!rail) return;
    const overflow = rail.scrollWidth - rail.clientWidth;
    this.showControls.set(overflow > 24);
    // In RTL the scroll origin is negative: start ≈ 0, end ≈ -overflow.
    const left = rail.scrollLeft;
    this.atStart.set(left >= -4);
    this.atEnd.set(left <= -(overflow - 4));
  }
}
