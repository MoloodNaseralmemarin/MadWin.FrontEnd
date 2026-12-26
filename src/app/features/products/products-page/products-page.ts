import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { catchError, of, switchMap } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { ProductListItem, productDetailLink, productImageUrl } from '../../../core/models/product.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-products-page',
  imports: [RouterLink, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './products-page.html',
  styleUrl: './products-page.scss',
})
export class ProductsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly productsService = inject(ProductService);

  readonly loading = signal(true);
  readonly products = signal<ProductListItem[]>([]);

  constructor() {
    this.route.queryParamMap.pipe(
      switchMap((params) => {
        this.loading.set(true);
        const categoryId = params.get('categoryId') ?? undefined;
        return this.productsService.getProducts({ categoryId }).pipe(catchError(() => of([] as ProductListItem[])));
      })
    ).subscribe((products) => {
      this.products.set(products);
      this.loading.set(false);
    });
  }

  imageUrl(product: ProductListItem): string | null {
    return productImageUrl(product.mainImageFileName, environment.apiBaseUrl);
  }
  detailLink(product: ProductListItem): string[] { return productDetailLink(product); }
  finalPrice(product: ProductListItem): number { return product.discountedPrice ?? product.price; }
  hasDiscount(product: ProductListItem): boolean { return product.discountedPrice != null && product.discountedPrice < product.price; }
}
