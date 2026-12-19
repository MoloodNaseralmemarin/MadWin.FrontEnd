/**
 * Category contracts returned by MadWin.BackEnd.
 */

/**
 * One entry of the storefront menu (`GET /api/categories/menu`).
 *
 * The backend keeps this intentionally thin — it already filters out
 * everything navigation must not show (soft-deleted rows, inactive rows,
 * `ShowInMenu === false` and every `Kind` other than `Ready`), and returns
 * the survivors in `displayOrder`. The menu therefore shows only the title
 * and never needs to re-sort or re-filter client-side.
 */
export interface CategoryMenuItem {
  /** Category identifier (backend `Category.Id`). */
  id: string;
  /** Display name — the only field the menu renders. */
  title: string;
  /** Slug used for the `/categories/:slug` route. */
  slug: string;
  /** Sort rank; the endpoint already returns items ordered by it. */
  displayOrder: number;
}
