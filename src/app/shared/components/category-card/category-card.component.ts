import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Category } from '../../../core/models';

/**
 * Category tile for the home page: image-only card sized to the image.
 */
@Component({
  selector: 'app-category-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <a
      [routerLink]="['/categories', category.slug]"
      class="group block overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-[var(--shadow-lift)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
      [attr.aria-label]="category.name"
      [title]="category.name"
    >
      <img
        [src]="category.image"
        [alt]="category.name"
        class="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]"
        loading="lazy"
        decoding="async"
        (error)="onImgError($event)"
      />
    </a>
  `,
})
export class CategoryCardComponent {
  @Input({ required: true }) category!: Category;

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/favicon.ico';
  }
}
