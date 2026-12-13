/** Reusable model for navigation links (header, footer, menus). */
export interface NavItem {
  label: string;
  /** Internal router path. */
  route?: string;
  /** Absolute external URL. */
  url?: string;
  /** Logical name of an icon (resolved later by the icon component). */
  icon?: string;
  children?: NavItem[];
}
