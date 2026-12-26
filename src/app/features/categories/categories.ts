import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Category, Product } from '../../core/models';
import { CatalogService } from '../../core/services/catalog.service';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

/**
 * Category pages: `/categories` lists every family, `/categories/:slug`
 * shows the products of one family (including its sub-categories).
 */
@Component({
  selector: 'app-categories',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent, ProductCardComponent],
  template: `
    <section class="bg-white">
      <div class="container-page py-8 md:py-12">
        @if (category(); as active) {
          <!-- ============ One family ============ -->
          <a
            routerLink="/categories"
            class="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500 transition-colors hover:text-brand-700"
          >
            <app-icon name="chevron-right" [size]="15" />
            همه دسته‌بندی‌ها
          </a>

          <header class="mb-8 flex flex-col gap-2">
            <h1 class="text-2xl font-bold text-ink-900 sm:text-3xl">{{ active.name }}</h1>
            <p class="max-w-2xl text-sm leading-relaxed text-ink-500">{{ active.description }}</p>
          </header>

          <!-- Sub-category chips -->
          @if (children().length) {
            <div class="mb-8">
              <h2 class="mb-3 text-xs font-bold text-ink-400">زیردسته‌ها</h2>
              <ul class="flex flex-wrap gap-2" role="list">
                @for (child of children(); track child.id) {
                  <li>
                    <a
                      [routerLink]="['/categories', child.slug]"
                      class="inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-4 py-2 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-700"
                    >
                      {{ child.name }}
                    </a>
                  </li>
                }
              </ul>
            </div>
          }

          @if (group().length) {
            <div class="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              @for (item of group(); track item.id) {
                <app-product-card [product]="item" />
              }
            </div>
          } @else {
            <div
              class="flex flex-col items-center justify-center gap-3 rounded-3xl border border-ink-100 bg-ink-50 py-16 text-center"
            >
              <span class="flex h-16 w-16 items-center justify-center rounded-full bg-white text-ink-400">
                <app-icon name="search" [size]="30" />
              </span>
              <h2 class="text-sm font-bold text-ink-900">محصولی در این دسته یافت نشد</h2>
              <p class="text-xs text-ink-500">به زودی محصولات جدیدی به این دسته اضافه می‌شود.</p>
            </div>
          }
        } @else {
          <!-- ============ All families ============ -->
          <div class="mb-8 flex flex-col gap-2">
            <h1 class="text-2xl font-bold text-ink-900 sm:text-3xl">دسته‌بندی محصولات</h1>
            <p class="max-w-2xl text-sm leading-relaxed text-ink-500">
              پرده‌های مادوین در چند خانواده‌ی اصلی — هرکدام برای کاربردی خاص طراحی شده‌اند.
            </p>
          </div>

          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2">
            @for (entry of families(); track entry.category.id) {
              <article
                class="flex flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
              >
                <div class="relative h-44 overflow-hidden bg-ink-50 sm:h-52">
                  <img
                    [src]="entry.category.image"
                    [alt]="entry.category.name"
                    class="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                  <div class="absolute inset-0 bg-gradient-to-t from-ink-950/65 to-transparent"></div>
                  <h2 class="absolute bottom-4 right-5 text-lg font-bold text-white">
                    {{ entry.category.name }}
                  </h2>
                  <span
                    class="absolute bottom-4 left-5 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold text-brand-700 num"
                  >
                    {{ entry.count }} محصول
                  </span>
                </div>

                <div class="flex flex-1 flex-col gap-4 p-5">
                  <p class="text-xs leading-relaxed text-ink-500">{{ entry.category.description }}</p>

                  <!-- Sub-categories -->
                  @if (entry.children.length) {
                    <ul class="flex flex-wrap gap-2" role="list">
                      @for (child of entry.children; track child.id) {
                        <li>
                          <a
                            [routerLink]="['/categories', child.slug]"
                            class="inline-flex rounded-lg bg-ink-50 px-2.5 py-1 text-[11px] font-medium text-ink-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
                          >
                            {{ child.name }}
                          </a>
                        </li>
                      }
                    </ul>
                  }

                  <!-- Preview of the first sizes -->
                  <ul class="flex flex-wrap gap-2" role="list">
                    @for (product of entry.preview; track product.id) {
                      <li class="rounded-lg bg-ink-50 px-2.5 py-1 text-[11px] font-medium text-ink-600 num">
                        {{ product.size }}
                      </li>
                    }
                  </ul>

                  <a
                    [routerLink]="['/categories', entry.category.slug]"
                    class="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-50 py-3 text-xs font-bold text-brand-700 transition-all hover:gap-3 hover:bg-brand-100"
                  >
                    مشاهده محصولات
                    <app-icon name="chevron-left" [size]="15" />
                  </a>
                </div>
              </article>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class CategoriesPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(CatalogService);

  /** All categories. */
  private readonly all = this.catalog.categories();

  /** The category currently being browsed, if a slug is present. */
  protected readonly category = signal<Category | undefined>(undefined);

  /** Products of the active category, including its sub-categories. */
  protected readonly group = signal<Product[]>([]);

  /** Direct children of the active category. */
  protected readonly children = signal<Category[]>([]);

  /** Family summaries for the overview grid, each with a size preview. */
  protected readonly families = signal(
    this.all
      .filter((category) => category.parentId === undefined || category.parentId === null)
      .map((category) => ({
        category,
        children: this.all.filter((child) => child.parentId === category.id),
        count: this.catalog.byCategory(category.slug).length,
        preview: this.catalog.byCategory(category.slug).slice(0, 4),
      })),
  );

  /** Reads the category slug from the route on first paint. */
  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const slug = params.get('slug');
      const found = slug ? this.all.find((c) => c.slug === slug) : undefined;
      this.category.set(found);
      this.group.set(found ? this.catalog.byCategory(found.slug) : []);
      this.children.set(
        found ? this.all.filter((child) => child.parentId === found.id) : [],
      );
    });
  }
}
