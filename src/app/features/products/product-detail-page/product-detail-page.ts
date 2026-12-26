import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { catchError, of, switchMap } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { ProductDetail, productImageUrl } from '../../../core/models/product.model';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-product-detail-page',
  imports: [RouterLink, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-detail-page.html',
  styleUrl: './product-detail-page.scss',
})
export class ProductDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly productsService = inject(ProductService);

  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly product = signal<ProductDetail | null>(null);
  readonly selectedImage = signal<string | null>(null);

  readonly images = computed(() => {
    const p = this.product();
    if (!p) return [] as { src: string; alt: string }[];
    const list: { src: string; alt: string }[] = [];
    const main = productImageUrl(p.mainImageFileName, environment.apiBaseUrl);
    if (main) list.push({ src: main, alt: p.title });
    for (const g of p.galleries ?? []) {
      const src = productImageUrl(g.fileName, environment.apiBaseUrl);
      if (src && !list.some(x => x.src === src)) list.push({ src, alt: g.alt || g.title || p.title });
    }
    return list;
  });

  readonly activeImage = computed(() => this.selectedImage() ?? this.images()[0]?.src ?? null);

  constructor() {
    this.route.paramMap.pipe(
      switchMap((params) => {
        this.loading.set(true);
        this.notFound.set(false);
        this.selectedImage.set(null);
        const slug = params.get('slug') ?? '';
        return this.productsService.getBySlug(slug).pipe(catchError(() => of(null)));
      })
    ).subscribe((product) => {
      this.product.set(product);
      this.notFound.set(!product);
      this.loading.set(false);
    });
  }

  selectImage(src: string) { this.selectedImage.set(src); }
  finalPrice(p: ProductDetail): number { return p.discountedPrice ?? p.price; }
  hasDiscount(p: ProductDetail): boolean { return p.discountedPrice != null && p.discountedPrice < p.price; }
}
