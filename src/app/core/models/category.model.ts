/**
 * Category contracts.
 */

export interface CategoryMenuItem {
  id: string;
  title: string;
  slug: string;
  displayOrder: number;
}

/** Legacy category shape used by older components. */
export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  accent: string;
  parentId?: number | null;
  showInMenu?: boolean;
}
