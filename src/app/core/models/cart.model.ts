/**
 * Shopping cart domain models.
 */

/** A product line inside the cart. */
export interface CartItem {
  /** Identifier of the referenced product. */
  productId: number;
  /** Snapshot of the product name at the time it was added. */
  name: string;
  /** Snapshot of the unit price actually charged (discounted if present). */
  unitPrice: number;
  /** Snapshot of the original price, for strikethrough display. */
  originalPrice?: number;
  /** Snapshot of the product image. */
  image: string;
  /** Snapshot of the size label. */
  size: string;
  /** Quantity currently in the cart (always ≥ 1). */
  quantity: number;
}

/** Payload used when adding an item, so callers cannot forget the snapshot. */
export interface CartItemInput {
  productId: number;
  name: string;
  unitPrice: number;
  originalPrice?: number;
  image: string;
  size: string;
}
