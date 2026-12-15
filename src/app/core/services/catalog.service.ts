import { Injectable, inject } from '@angular/core';

import { Category, Product } from '../models';
import { MockDataService } from './mock-data.service';

/**
 * Catalog facade.
 *
 * Today this reads from the in-app mock data; the moment the MadWin.BackEnd
 * product endpoint is ready, only the bodies of these methods change to
 * HttpClient calls. Components subscribe through this service and never need
 * to know where the data came from, which is what keeps the swap cheap.
 */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly mock = inject(MockDataService);

  /** All categories, in display order. */
  categories(): Category[] {
    return this.mock.categories;
  }

  /**
   * The full category tree: every root, each carrying its children. Navigation
   * uses {@link menuTree}; this is for pages that list the catalogue itself.
   */
  categoryTree(): MenuNode[] {
    const all = this.mock.categories;
    const childrenOf = (parentId: number): MenuNode[] =>
      all
        .filter((category) => category.parentId === parentId)
        .map((category) => ({ category, children: childrenOf(category.id) }));

    return all
      .filter((category) => category.parentId === undefined || category.parentId === null)
      .map((category) => ({ category, children: childrenOf(category.id) }));
  }

  /**
   * Categories shown in navigation: the same tree pruned to the groups the
   * store flags as menu-visible (backend `IsShowMenu`). A hidden node's
   * surviving children are hoisted into its place, so hiding a family never
   * orphans its sub-categories. New leaves appended at any level appear here
   * automatically — the menu never needs a structural change.
   */
  menuTree(): MenuNode[] {
    return prune(this.categoryTree());
  }

  /** All products. */
  products(): Product[] {
    return this.mock.products;
  }

  /** Featured / best-selling products for the homepage strip. */
  featured(): Product[] {
    return this.mock.featured;
  }

  /** Discounted products, highest saving first. */
  offers(): Product[] {
    return [...this.mock.offers].sort((a, b) => saving(b) - saving(a));
  }

  /** One product by slug. */
  bySlug(slug: string): Product | undefined {
    return this.mock.findBySlug(slug);
  }

  /** products of a single category, including its sub-categories. */
  byCategory(slug: string): Product[] {
    const category = this.mock.categoryBySlug(slug);
    return category ? this.mock.productsOf(category.id) : [];
  }

  /** The category a product belongs to, if any. */
  categoryOf(product: Product): Category | undefined {
    return this.mock.categories.find((category) => category.id === product.categoryId);
  }

  /** The hero slides. */
  slides() {
    return this.mock.slides;
  }

  /** The promo banners. */
  banners() {
    return this.mock.banners;
  }
}

/** A category plus its children, used by navigation menus. */
export interface MenuNode {
  category: Category;
  children: MenuNode[];
}

/**
 * Drops `showInMenu === false` nodes, hoisting their surviving children into
 * the removed node's slot so nothing is orphaned.
 */
function prune(nodes: MenuNode[]): MenuNode[] {
  const kept: MenuNode[] = [];
  for (const node of nodes) {
    const children = prune(node.children);
    if (node.category.showInMenu === false) {
      kept.push(...children);
    } else {
      kept.push({ category: node.category, children });
    }
  }
  return kept;
}

/** Saving, in Rials, of a discounted product. */
function saving(product: Product): number {
  return product.discountedPrice !== undefined ? product.price - product.discountedPrice : 0;
}
