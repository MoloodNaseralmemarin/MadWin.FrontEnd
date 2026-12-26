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
  title: string;
  slug: string | null;
  price: number;
  discountedPrice: number | null;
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
  title: string;
  slug: string | null;
  shortDescription: string | null;
  fullDescription: string | null;
  price: number;
  discountedPrice: number | null;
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

export interface CategoryMenuItem {
  id: string;
  title: string;
  slug: string;
  displayOrder: number;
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
