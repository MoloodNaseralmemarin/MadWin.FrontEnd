import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Category } from '../../../core/models';
import { CatalogService } from '../../../core/services/catalog.service';

/**
 * Category tile: illustration, name, short blurb and a count of products.
 * Links straight into the category route.
 */
@Component({
  selector: 'app-category-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <a
      [routerLink]="['/categories', category.slug]"
      class="group relative flex h-full flex-col items-center gap-3 overflow-hidden rounded-2xl border border-ink-200/70 bg-white p-5 text-center shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-[var(--shadow-lift)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
    >
      <div
        class="relative h-28 w-28 overflow-hidden rounded-full ring-4 ring-ink-100 transition-transform duration-300 group-hover:scale-105 sm:h-32 sm:w-32"
      >
        <img
          [src]="category.image"
          [alt]="category.name"
          class="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      </div>

      <div class="flex flex-col gap-1">
        <h3 class="text-sm font-bold text-ink-900 transition-colors group-hover:text-brand-700 sm:text-base">
          {{ category.name }}
        </h3>
        <p class="line-clamp-2 text-[11px] leading-relaxed text-ink-500 sm:text-xs">
          {{ category.description }}
        </p>
      </div>

      <span
        class="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      >
        مشاهده محصولات
        <span class="num">{{ count }}</span>
      </span>
    </a>
  `,
})
export class CategoryCardComponent {
  private readonly catalog = inject(CatalogService);

  /** The category this tile renders. */
  @Input({ required: true }) category!: Category;

  /** Products available in this category, including sub-categories. */
  get count(): number {
    return this.catalog.byCategory(this.category.slug).length;
  }
}
