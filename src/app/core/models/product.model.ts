/**
 * Catalog domain models. These mirror the shape the MadWin.BackEnd API will
 * return, so switching from mock data to HTTP responses should not require
 * changing any UI components.
 */

/** A purchasable curtain product. */
export interface Product {
  /** Stable identifier (maps to the backend `Product.Id`). */
  id: number;
  /** Display name, e.g. "پرده طلقی ایرانی رویال". */
  name: string;
  /** One-line marketing summary shown on cards. */
  shortDescription: string;
  /** Slug used for the details route. */
  slug: string;
  /** Category identifier this product belongs to. */
  categoryId: number;
  /** Primary image URL (SVG data-URI for the mock data phase). */
  image: string;
  /** Price in Rials — the reference site quotes in Rials. */
  price: number;
  /** Optional discounted (final) price in Rials. */
  discountedPrice?: number;
  /** Width × height in centimetres, e.g. "80×230". */
  size: string;
  /** True when the product is in stock. */
  inStock: boolean;
  /** Badge label shown on the card ("پرفروش", "جدید", …). */
  badge?: string;
  /** Sort rank for featured listings. Lower comes first. */
  popularity: number;
}

/**
 * A product grouping.
 *
 * Mirrors `dbo.ProductGroups` in the live database: a self-referencing
 * hierarchy (`parentId`) where only some nodes are shown in the menu
 * (`showInMenu`). Today's tree is three levels deep — پرده › طلقی/توری ›
 * the four shop-able leaves — and new nodes can be appended at any level
 * without the menu or the cards needing changes.
 */
export interface Category {
  /** Stable identifier (maps to the backend `ProductGroup.Id`). */
  id: number;
  /** Display name. */
  name: string;
  /** Slug used for the category route. */
  slug: string;
  /** Short description shown on the category card. */
  description: string;
  /** Illustration (SVG data-URI in the mock data phase). */
  image: string;
  /** Accent tint used by the card illustration. */
  accent: string;
  /** Id of the parent group, `null` for roots (backend `ParentId`). */
  parentId?: number | null;
  /** Backend `IsShowMenu` — `false` keeps the group out of navigation. */
  showInMenu?: boolean;
}

/** A promotional slide for the hero carousel. */
export interface Slide {
  id: number;
  title: string;
  subtitle: string;
  /** Call-to-action label. */
  cta: string;
  /** Internal route the CTA navigates to. */
  ctaRoute: string;
  /** Background illustration (SVG data-URI). */
  image: string;
  /** Tailwind gradient classes for the slide backdrop. */
  theme: string;
}

/** A promotional banner for the special-offers grid. */
export interface PromoBanner {
  id: number;
  title: string;
  subtitle: string;
  cta: string;
  ctaRoute: string;
  image: string;
  theme: string;
}
