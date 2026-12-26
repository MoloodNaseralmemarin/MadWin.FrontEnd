import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CartService } from '../../../core/services/cart.service';
import { FaPricePipe } from '../../pipes/fa-price.pipe';
import { IconComponent } from '../icon/icon.component';

/**
 * Slide-in cart drawer.
 *
 * Rendered once by the main layout and opened through its public `open()`
 * method. Reads the session cart directly, so quantity changes here are
 * reflected in the header badge instantly.
 */
@Component({
  selector: 'app-shopping-cart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FaPricePipe, IconComponent],
  template: `
    <!-- Backdrop -->
    @if (openModel()) {
      <div
        class="fixed inset-0 z-[90] bg-ink-950/40 backdrop-blur-sm transition-opacity duration-300"
        (click)="close()"
        aria-hidden="true"
      ></div>
    }

    <!-- Panel — slides in from the leading (right, in RTL) edge -->
    <aside
      class="fixed inset-y-0 right-0 z-[100] flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out"
      [class.translate-x-0]="openModel()"
      [class.translate-x-full]="!openModel()"
      role="dialog"
      aria-modal="true"
      [attr.aria-label]="'سبد خرید'"
    >
      <header class="flex items-center justify-between border-b border-ink-100 p-4">
        <h2 class="flex items-center gap-2 text-base font-bold text-ink-900">
          <app-icon name="cart" [size]="20" />
          سبد خرید
          @if (cart.count() > 0) {
            <span class="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-semibold text-brand-700 num">
              {{ cart.count() }}
            </span>
          }
        </h2>
        <button
          type="button"
          (click)="close()"
          class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          aria-label="بستن سبد خرید"
        >
          <app-icon name="close" [size]="20" />
        </button>
      </header>

      <div class="flex-1 overflow-y-auto p-4">
        @if (cart.isEmpty()) {
          <div class="flex h-full flex-col items-center justify-center gap-4 text-center">
            <div class="flex h-20 w-20 items-center justify-center rounded-full bg-ink-100 text-ink-400">
              <app-icon name="cart" [size]="36" />
            </div>
            <div>
              <p class="text-sm font-semibold text-ink-800">سبد خرید شما خالی است</p>
              <p class="mt-1 text-xs text-ink-500">محصولات مورد علاقه را به سبد اضافه کنید.</p>
            </div>
            <button
              type="button"
              (click)="close()"
              class="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-800"
            >
              مشاهده محصولات
            </button>
          </div>
        } @else {
          <ul class="flex flex-col gap-3" role="list">
            @for (line of cart.lines(); track line.productId) {
              <li class="flex gap-3 rounded-2xl border border-ink-100 bg-white p-3 shadow-[var(--shadow-card)]">
                <img
                  [src]="line.image"
                  [alt]="line.name"
                  class="h-16 w-16 shrink-0 rounded-xl object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div class="flex min-w-0 flex-1 flex-col gap-1">
                  <h3 class="line-clamp-2 text-xs font-semibold leading-relaxed text-ink-900">
                    {{ line.name }}
                  </h3>
                  <div class="flex items-baseline gap-1.5">
                    <span class="text-sm font-bold text-brand-700 num">
                      {{ line.unitPrice | faPrice }}
                    </span>
                    <span class="text-[11px] text-ink-400">تومان</span>
                  </div>
                  <div class="mt-1 flex items-center justify-between gap-2">
                    <div class="flex items-center rounded-lg border border-ink-200">
                      <button
                        type="button"
                        (click)="cart.decrement(line.productId)"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-r-lg text-ink-600 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                        [attr.aria-label]="'کاهش تعداد ' + line.name"
                      >
                        <app-icon name="minus" [size]="15" />
                      </button>
                      <span
                        class="inline-flex h-8 min-w-[2.25rem] items-center justify-center border-x border-ink-200 text-xs font-bold text-ink-900 num"
                        aria-live="polite"
                      >
                        {{ line.quantity }}
                      </span>
                      <button
                        type="button"
                        (click)="cart.increment(line.productId)"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-l-lg text-ink-600 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
                        [attr.aria-label]="'افزایش تعداد ' + line.name"
                      >
                        <app-icon name="plus" [size]="15" />
                      </button>
                    </div>
                    <button
                      type="button"
                      (click)="cart.remove(line.productId)"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-400 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                      [attr.aria-label]="'حذف ' + line.name + ' از سبد'"
                    >
                      <app-icon name="trash" [size]="15" />
                    </button>
                  </div>
                </div>
              </li>
            }
          </ul>
        }
      </div>

      @if (!cart.isEmpty()) {
        <footer class="border-t border-ink-100 p-4">
          @if (cart.savings() > 0) {
            <div class="mb-2 flex items-center justify-between text-xs">
              <span class="text-ink-500">سود شما از این خرید</span>
              <span class="font-semibold text-gold-600 num">
                {{ cart.savings() | faPrice }} تومان
              </span>
            </div>
          }
          <div class="flex items-center justify-between text-sm">
            <span class="font-semibold text-ink-700">مبلغ کل</span>
            <span class="text-lg font-bold text-brand-700 num">
              {{ cart.subtotal() | faPrice }}
              <span class="text-xs font-normal text-ink-400">تومان</span>
            </span>
          </div>
          <button
            type="button"
            (click)="close()"
            class="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
          >
            ادامه فرآیند خرید
            <app-icon name="chevron-left" [size]="16" />
          </button>
          <a
            routerLink="/cart"
            (click)="close()"
            class="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-ink-200 py-2.5 text-xs font-semibold text-ink-600 transition-colors hover:border-brand-300 hover:text-brand-700"
          >
            مشاهده سبد کامل
          </a>
        </footer>
      }
    </aside>
  `,
})
export class ShoppingCartComponent {
  protected readonly openModel = signal(false);
  protected readonly cart = inject(CartService);
  readonly isOpen = computed(() => this.openModel());

  open(): void {
    this.openModel.set(true);
  }

  close(): void {
    this.openModel.set(false);
  }
}
