import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';

import { environment } from '../../../environments/environment';
import { Category, CategoryMenuItem, Product, ProductListItem, PromoBanner, Slide, productImageUrl } from '../models';

export interface MenuNode {
  category: Category;
  children: MenuNode[];
}

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  private readonly categoriesSignal = signal<Category[]>([]);
  private readonly productsSignal = signal<Product[]>([]);
  private loaded = false;

  constructor() {
    this.load();
  }

  load(): void {
    if (this.loaded) return;
    this.loaded = true;

    this.http.get<CategoryMenuItem[]>(`${this.baseUrl}/categories/menu`).subscribe({
      next: (items) => {
        if (items?.length) {
          this.categoriesSignal.set(items.map((c) => this.mapCategory(c)));
        } else {
          this.categoriesSignal.set([]);
        }
      },
      error: (err) => console.error('Categories could not be loaded', err),
    });

    this.http.get<ProductListItem[]>(`${this.baseUrl}/products`).subscribe({
      next: (items) => {
        this.productsSignal.set((items ?? []).map((p, i) => this.mapProduct(p, i)));
      },
      error: (err) => console.error('Products could not be loaded', err),
    });
  }

  private mapCategory(c: CategoryMenuItem): Category {
    return {
      id: c.id,
      name: c.title,
      slug: c.slug,
      description: '',
      image: categoryImageUrl(c.imageFileName, this.baseUrl),
      parentId: null,
      showInMenu: true,
    };
  }

  private mapProduct(p: ProductListItem, index: number): Product {
    const img = productImageUrl(p.mainImageFileName, this.baseUrl) || '/assets/favicon.ico';
    return {
      id: p.id,
      productCode: p.productCode ?? null,
      name: p.title,
      shortDescription: p.categoryTitle || '',
      slug: p.slug || p.id,
      categoryId: (p as any).categoryId || p.categorySlug || '',
      image: img,
      price: p.price,
      discountedPrice: p.discountedPrice ?? undefined,
      unitPrice: p.unitPrice ?? (p.unitSize ? p.price / p.unitSize : p.price),
      unitName: p.unitName || 'عدد',
      unitSize: p.unitSize || 1,
      size: '',
      inStock: p.isAvailable,
      badge: p.discountedPrice != null && p.discountedPrice < p.price ? 'تخفیف' : undefined,
      popularity: index + 1,
    };
  }

  categories(): Category[] { return this.categoriesSignal(); }
  products(): Product[] { return this.productsSignal(); }
  featured(): Product[] { return this.productsSignal().slice(0, 8); }
  offers(): Product[] { return this.productsSignal().filter(p => p.discountedPrice != null && p.discountedPrice < p.price); }
  slides(): Slide[] { return []; }
  banners(): PromoBanner[] { return []; }

  bySlug(slug: string): Product | undefined {
    return this.productsSignal().find(p => p.slug === slug || String(p.id) === slug);
  }

  byCategory(slug: string): Product[] {
    const all = this.productsSignal();
    const cat = this.categoriesSignal().find(c => c.slug === slug);
    if (!cat) return [];
    return all.filter(p => String(p.categoryId) === String(cat.id) || (p as any).categorySlug === slug || p.categoryId === cat.slug);
  }

  categoryOf(product: Product): Category | undefined {
    return this.categoriesSignal().find(c => String(c.id) === String(product.categoryId) || c.slug === product.categoryId);
  }

  categoryTree(): MenuNode[] {
    const all = this.categoriesSignal();
    const roots = all.filter(c => c.parentId == null);
    return roots.map(c => ({ category: c, children: [] }));
  }

  menuTree(): MenuNode[] {
    return prune(this.categoryTree());
  }
}

function prune(nodes: MenuNode[]): MenuNode[] {
  const kept: MenuNode[] = [];
  for (const node of nodes) {
    const children = prune(node.children);
    if (node.category.showInMenu === false) kept.push(...children);
    else kept.push({ category: node.category, children });
  }
  return kept;
}

export function categoryImageUrl(fileName: string | null | undefined, baseUrl: string): string {
  if (!fileName) return '/assets/favicon.ico';
  if (/^https?:\/\//i.test(fileName)) return fileName;
  const clean = fileName.replace(/^\/+/, '');
  const origin = baseUrl.replace(/\/api\/?$/, '');
  if (clean.startsWith('images/') || clean.startsWith('assets/')) return `${origin}/${clean}`;
  return `${origin}/images/categories/${clean}`;
}
