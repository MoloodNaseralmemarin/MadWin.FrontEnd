export interface ProductGallery {
  id: string;
  fileName: string;
  title: string | null;
  alt: string | null;
  displayOrder: number;
}

export interface ProductColor {
  id: string;
  title: string;
  hexCode: string | null;
  displayOrder: number;
}

export interface ProductListItem {
  id: string;
  productCode: string | null;
  title: string;
  slug: string | null;
  price: number;
  discountedPrice: number | null;
  unitPrice: number | null;
  unitName: string;
  unitSize: number;
  mainImageFileName: string | null;
  isAvailable: boolean;
  categoryTitle: string | null;
  categorySlug: string | null;
  brandTitle: string | null;
  colors: ProductColor[];
  galleries: ProductGallery[];
}

export interface ProductDetail {
  id: string;
  productCode: string | null;
  title: string;
  slug: string | null;
  shortDescription: string | null;
  fullDescription: string | null;
  price: number;
  discountedPrice: number | null;
  unitPrice: number | null;
  unitName: string;
  unitSize: number;
  mainImageFileName: string | null;
  tags: string | null;
  isAvailable: boolean;
  categoryId: string;
  categoryTitle: string | null;
  categorySlug: string | null;
  brandId: string | null;
  brandTitle: string | null;
  colors: ProductColor[];
  galleries: ProductGallery[];
}

export function productImageUrl(fileName: string | null | undefined, apiBaseUrl = ''): string | null {
  if (!fileName) return null;
  const clean = fileName.replace(/^\/+/, '');
  const origin = apiBaseUrl.replace(/\/api\/?$/, '');
  return `${origin}/images/products/${clean}`;
}

export function productDetailLink(product: Pick<ProductListItem, 'id' | 'slug'>): string[] {
  return ['/products', product.slug || product.id];
}

/** Legacy product shape used by older components. */
export interface Product {
  id: number | string;
  productCode?: string | null;
  name: string;
  shortDescription: string;
  slug: string;
  categoryId: number | string;
  image: string;
  price: number;
  discountedPrice?: number;
  unitPrice?: number | null;
  unitName: string;
  unitSize: number;
  size: string;
  inStock: boolean;
  badge?: string;
  popularity: number;
}

export interface Slide {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  ctaRoute: string;
  image: string;
  theme: string;
}

export interface PromoBanner {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  ctaRoute: string;
  image: string;
  theme: string;
}
