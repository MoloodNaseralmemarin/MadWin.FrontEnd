import { Injectable, computed, effect, signal } from '@angular/core';

import { CartItem, CartItemInput } from '../models';

/** Storage key and budget for the localStorage mirror of the cart. */
const STORAGE_KEY = 'madwin.cart';
const STORAGE_QUOTA = 512 * 1024;

/**
 * Shopping cart built on Angular signals, mirrored to localStorage so a
 * reload or a returned visitor does not lose what they gathered.
 *
 * Deliberately frontend-only: when the backend grows a cart endpoint, the
 * commands can be rerouted through HttpClient without touching any UI, and
 * the local mirror simply becomes the optimistic cache.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  /** Ordered lines in the cart. */
  private readonly items = signal<CartItem[]>(this.restore());

  /** Read-only view of the lines. */
  readonly lines = this.items.asReadonly();

  /** Total number of physical units — drives the header badge. */
  readonly count = computed(() =>
    this.items().reduce((sum, item) => sum + item.quantity, 0),
  );

  /** Sum of the prices actually charged. */
  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
  );

  /** Sum of the pre-discount prices, for the saved-amount display. */
  readonly listTotal = computed(() =>
    this.items().reduce(
      (sum, item) => sum + (item.originalPrice ?? item.unitPrice) * item.quantity,
      0,
    ),
  );

  /** How much the discounts are worth, zero when nothing is reduced. */
  readonly savings = computed(() => Math.max(0, this.listTotal() - this.subtotal()));

  /** True when the cart has at least one line. */
  readonly isEmpty = computed(() => this.items().length === 0);

  constructor() {
    // Mirror the cart to storage whenever it changes. Signals do not have
    // a subscribe method — effect() is the Angular way to watch them.
    effect(() => this.persist(this.items()));
  }

  /** Adds a product, or raises its quantity when it is already present. */
  add(input: CartItemInput): void {
    this.items.update((lines) => {
      const existing = lines.find((line) => line.productId === input.productId);
      if (existing) {
        return lines.map((line) =>
          line.productId === input.productId
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }
      return [...lines, { ...input, quantity: 1 }];
    });
  }

  /** Sets an exact quantity; removing the line when it drops below one. */
  setQuantity(productId: number, quantity: number): void {
    if (quantity < 1) {
      this.remove(productId);
      return;
    }
    this.items.update((lines) =>
      lines.map((line) => (line.productId === productId ? { ...line, quantity } : line)),
    );
  }

  /** Increments a single line. */
  increment(productId: number): void {
    const line = this.items().find((item) => item.productId === productId);
    if (line) this.setQuantity(productId, line.quantity + 1);
  }

  /** Decrements a single line, dropping it at zero. */
  decrement(productId: number): void {
    const line = this.items().find((item) => item.productId === productId);
    if (line) this.setQuantity(productId, line.quantity - 1);
  }

  /** Removes a line outright. */
  remove(productId: number): void {
    this.items.update((lines) => lines.filter((line) => line.productId !== productId));
  }

  /** Empties the cart. */
  clear(): void {
    this.items.set([]);
  }

  /** Reads the cart back from storage, ignoring anything malformed. */
  private restore(): CartItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((line) => this.isLine(line));
    } catch {
      return [];
    }
  }

  /** Type guard for a restored line — never trusts storage blindly. */
  private isLine(value: unknown): value is CartItem {
    if (typeof value !== 'object' || value === null) return false;
    const line = value as Record<string, unknown>;
    return (
      typeof line['productId'] === 'number' &&
      typeof line['name'] === 'string' &&
      typeof line['unitPrice'] === 'number' &&
      typeof line['image'] === 'string' &&
      typeof line['size'] === 'string' &&
      typeof line['quantity'] === 'number' &&
      line['quantity'] >= 1
    );
  }

  /** Writes the cart to storage, best-effort: quota or privacy mode fails soft. */
  private persist(lines: CartItem[]): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const json = JSON.stringify(lines);
      if (json.length > STORAGE_QUOTA) return;
      localStorage.setItem(STORAGE_KEY, json);
    } catch {
      // Storage is unavailable (private mode, disabled cookies) — the cart
      // simply stays in memory for the session.
    }
  }
}
