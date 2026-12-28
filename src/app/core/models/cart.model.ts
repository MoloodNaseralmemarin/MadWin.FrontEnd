/**
 * Shopping cart domain models.
 */

export interface CartItem {
  productId: number | string;
  name: string;
  unitPrice: number;
  originalPrice?: number;
  image: string;
  size: string;
  unitName?: string;
  unitSize?: number;
  quantity: number;
}

export interface CartItemInput {
  productId: number | string;
  name: string;
  unitPrice: number;
  originalPrice?: number;
  image: string;
  size: string;
  unitName?: string;
  unitSize?: number;
}
