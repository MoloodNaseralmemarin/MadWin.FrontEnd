import { Injectable, computed, effect, signal } from '@angular/core';

import { CartItem, CartItemInput } from '../models';

const STORAGE_KEY = 'madwin.cart';
const STORAGE_QUOTA = 512 * 1024;

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly items = signal<CartItem[]>(this.restore());
  readonly lines = this.items.asReadonly();
  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
  readonly listTotal = computed(() => this.items().reduce((sum, item) => sum + (item.originalPrice ?? item.unitPrice) * item.quantity, 0));
  readonly savings = computed(() => Math.max(0, this.listTotal() - this.subtotal()));
  readonly isEmpty = computed(() => this.items().length === 0);

  constructor() {
    effect(() => this.persist(this.items()));
  }

  add(input: CartItemInput, quantity = 1): void {
    const qty = Math.max(1, Math.floor(quantity));
    this.items.update((lines) => {
      const existing = lines.find((line) => line.productId === input.productId);
      if (existing) {
        return lines.map((line) =>
          line.productId === input.productId
            ? { ...line, ...input, quantity: line.quantity + qty }
            : line,
        );
      }
      return [...lines, { ...input, quantity: qty }];
    });
  }

  setQuantity(productId: number | string, quantity: number): void {
    if (quantity < 1) {
      this.remove(productId);
      return;
    }
    this.items.update((lines) =>
      lines.map((line) => (line.productId === productId ? { ...line, quantity } : line)),
    );
  }

  increment(productId: number | string): void {
    const line = this.items().find((item) => item.productId === productId);
    if (line) this.setQuantity(productId, line.quantity + 1);
  }

  decrement(productId: number | string): void {
    const line = this.items().find((item) => item.productId === productId);
    if (line) this.setQuantity(productId, line.quantity - 1);
  }

  remove(productId: number | string): void {
    this.items.update((lines) => lines.filter((line) => line.productId !== productId));
  }

  clear(): void {
    this.items.set([]);
  }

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

  private isLine(value: unknown): value is CartItem {
    if (typeof value !== 'object' || value === null) return false;
    const line = value as Record<string, unknown>;
    return (
      (typeof line['productId'] === 'number' || typeof line['productId'] === 'string') &&
      typeof line['name'] === 'string' &&
      typeof line['unitPrice'] === 'number' &&
      typeof line['image'] === 'string' &&
      typeof line['size'] === 'string' &&
      typeof line['quantity'] === 'number' &&
      line['quantity'] >= 1
    );
  }

  private persist(lines: CartItem[]): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const json = JSON.stringify(lines);
      if (json.length > STORAGE_QUOTA) return;
      localStorage.setItem(STORAGE_KEY, json);
    } catch {}
  }
}
