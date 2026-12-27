/**
 * Category contracts.
 */

export interface CategoryMenuItem {
  id: string;
  title: string;
  slug: string;
  imageFileName?: string | null;
}

/** Category shape used by UI components. */
export interface Category {
  id: string | number;
  name: string;
  slug: string;
  description?: string;
  image: string;
  accent?: string;
  parentId?: number | null;
  showInMenu?: boolean;
}
