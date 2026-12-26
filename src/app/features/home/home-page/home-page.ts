import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { CategoryService } from '../../../core/services/category.service';
import { ProductService } from '../../../core/services/product.service';
import { CategoryMenuItem } from '../../../core/models/category.model';
import { ProductListItem, productDetailLink, productImageUrl } from '../../../core/models/product.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  private readonly productsService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  readonly loading = signal(true);
  readonly categories = signal<CategoryMenuItem[]>([]);
  readonly products = signal<ProductListItem[]>([]);
  readonly discounted = signal<ProductListItem[]>([]);

  readonly featured = computed(() => this.products().slice(0, 8));
  readonly hasDiscounted = computed(() => this.discounted().length > 0);

  constructor() {
    forkJoin({
      categories: this.categoryService.getMenu().pipe(catchError(() => of([] as CategoryMenuItem[]))),
      products: this.productsService.getProducts().pipe(catchError(() => of([] as ProductListItem[]))),
      discounted: this.productsService.getDiscounted(8).pipe(catchError(() => of([] as ProductListItem[]))),
    }).subscribe(({ categories, products, discounted }) => {
      this.categories.set(categories);
      this.products.set(products);
      this.discounted.set(discounted);
      this.loading.set(false);
    });
  }

  imageUrl(product: ProductListItem): string | null {
    return productImageUrl(product.mainImageFileName, environment.apiBaseUrl);
  }

  detailLink(product: ProductListItem): string[] {
    return productDetailLink(product);
  }

  finalPrice(product: ProductListItem): number {
    return product.discountedPrice ?? product.price;
  }

  hasDiscount(product: ProductListItem): boolean {
    return product.discountedPrice != null && product.discountedPrice < product.price;
  }
}

