import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AppConstants } from '../../../core/constants/app.constants';
import { CatalogService, MenuNode } from '../../../core/services/catalog.service';
import { CartService } from '../../../core/services/cart.service';
import { IconComponent } from '../icon/icon.component';

/**
 * Sticky storefront header: brand, primary nav, category menu, search,
 * cart badge and authentication entry points.
 *
 * The category menu is a wide two-column panel laid out horizontally: the
 * roots sit side by side as sections, their children as columns, leaves as
 * compact rows beneath — everything visible at a glance, no vertical
 * scrolling, regardless of how many categories exist. The mobile drawer
 * uses the same tree as a straightforward nested list.
 */
@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink, RouterLinkActive, IconComponent],
  template: `
    <header class="sticky top-0 z-50 border-b border-ink-200/70 bg-white/90 backdrop-blur-md">
      <!-- Utility strip -->
      <div class="hidden bg-brand-800 text-white md:block">
        <div class="container-page flex h-9 items-center justify-between text-[11px]">
          <span class="flex items-center gap-1.5">
            <app-icon name="pin" [size]="13" />
            همدان - میدان امام حسین - ابتدای ۲۴ متری صنعت
          </span>
          <span class="flex items-center gap-4">
            <span class="flex items-center gap-1.5">
              <app-icon name="clock" [size]="13" />
              شنبه تا پنج‌شنبه ۸:۳۰ - ۱۲:۳۰ و ۱۶ - ۱۹
            </span>
            <a
              href="tel:09180580270"
              class="flex items-center gap-1.5 transition-opacity hover:opacity-80"
              dir="ltr"
            >
              <app-icon name="phone" [size]="13" />
              09180580270
            </a>
          </span>
        </div>
      </div>

      <!-- Main bar -->
      <div class="container-page flex h-16 items-center gap-3 md:h-20">
        <!-- Mobile menu toggle -->
        <button
          type="button"
          (click)="menuOpen = !menuOpen"
          class="inline-flex h-10 w-10 items-center justify-center rounded-xl text-ink-700 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 lg:hidden"
          [attr.aria-expanded]="menuOpen"
          aria-controls="mobile-menu"
          aria-label="منوی اصلی"
        >
          <app-icon [name]="menuOpen ? 'close' : 'menu'" [size]="22" />
        </button>

        <!-- Brand -->
        <a
          routerLink="/"
          class="flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
          [attr.aria-label]="appName"
        >
          <span
            class="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-[var(--shadow-soft)]"
          >
            <app-icon name="cart" [size]="20" />
          </span>
          <span class="flex flex-col leading-none">
            <span class="text-lg font-extrabold tracking-tight text-brand-800">{{ appName }}</span>
            <span class="text-[10px] font-medium text-ink-400">فروشگاه اینترنتی پرده</span>
          </span>
        </a>

        <!-- Primary navigation -->
        <nav class="mr-2 hidden items-center gap-1 lg:flex" aria-label="منوی اصلی">
          <a
            routerLink="/"
            routerLinkActive="bg-brand-50 text-brand-700"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100 hover:text-brand-700"
          >
            خانه
          </a>
          <a
            routerLink="/products"
            routerLinkActive="bg-brand-50 text-brand-700"
            class="rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100 hover:text-brand-700"
          >
            محصولات
          </a>

          <!-- Categories mega panel -->
          <div class="group relative">
            <button
              type="button"
              class="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
              aria-haspopup="true"
              [attr.aria-expanded]="false"
            >
              دسته‌بندی‌ها
              <app-icon name="chevron-down" [size]="15" />
            </button>
            <div
              class="invisible absolute right-0 top-full z-50 w-[34rem] rounded-2xl border border-ink-200 bg-white p-3 opacity-0 shadow-[var(--shadow-lift)] transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
            >
              <!-- Root sections side by side -->
              <ul class="grid grid-cols-2 gap-x-4 gap-y-5" role="list">
                @for (node of menu; track node.category.id) {
                  <li class="flex min-w-0 flex-col gap-2.5">
                    <!-- Section heading -->
                    <a
                      [routerLink]="['/categories', node.category.slug]"
                      class="group/head inline-flex w-fit items-center gap-1.5 text-sm font-extrabold text-ink-900 transition-colors hover:text-brand-700"
                    >
                      <span class="h-4 w-1 rounded-full bg-brand-600"></span>
                      {{ node.category.name }}
                    </a>
                    <!-- Columns of this section's children -->
                    @if (node.children.length) {
                      <ul class="grid grid-cols-2 gap-x-3" role="list">
                        @for (child of node.children; track child.category.id) {
                          <li class="flex min-w-0 flex-col gap-1">
                            <a
                              [routerLink]="['/categories', child.category.slug]"
                              class="w-fit rounded-md text-[13px] font-bold text-brand-700 transition-colors hover:text-brand-800"
                            >
                              {{ child.category.name }}
                            </a>
                            @if (child.children.length) {
                              <ul class="flex flex-col" role="list">
                                @for (leaf of child.children; track leaf.category.id) {
                                  <li>
                                    <a
                                      [routerLink]="['/categories', leaf.category.slug]"
                                      class="block rounded-lg px-2 py-1 text-[12.5px] leading-relaxed text-ink-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
                                    >
                                      {{ leaf.category.name }}
                                    </a>
                                  </li>
                                }
                              </ul>
                            }
                          </li>
                        }
                      </ul>
                    }
                  </li>
                }
              </ul>
            </div>
          </div>

          <a
            routerLink="/cart"
            routerLinkActive="bg-brand-50 text-brand-700"
            class="rounded-lg px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-ink-100 hover:text-brand-700"
          >
            سبد خرید
          </a>
        </nav>

        <!-- Search -->
        <div class="mr-auto hidden flex-1 md:block md:max-w-xs lg:max-w-sm">
          <form (submit)="$event.preventDefault()" class="relative">
            <label class="sr-only" for="header-search">جستجوی محصولات</label>
            <input
              id="header-search"
              type="search"
              [(ngModel)]="query"
              name="query"
              (keyup.enter)="onSearch()"
              placeholder="جستجوی محصول یا دسته…"
              class="w-full rounded-full border border-ink-200 bg-ink-50 py-2.5 pr-11 pl-4 text-sm text-ink-800 transition-colors placeholder:text-ink-400 focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
            />
            <button
              type="submit"
              class="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-400 transition-colors hover:text-brand-700"
              aria-label="جستجو"
            >
              <app-icon name="search" [size]="17" />
            </button>
          </form>
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-2 md:mr-0">
          <!-- Cart with badge -->
          <button
            type="button"
            (click)="cartClick.emit()"
            class="relative inline-flex h-11 w-11 items-center justify-center rounded-xl text-ink-700 transition-colors hover:bg-ink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            [attr.aria-label]="'سبد خرید، ' + count + ' کالا'"
          >
            <app-icon name="cart" [size]="22" />
            @if (count > 0) {
              <span
                class="absolute -top-0.5 -right-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white num"
              >
                {{ count }}
              </span>
            }
          </button>

          <!-- Auth buttons -->
          <div class="hidden items-center gap-1.5 sm:flex">
            <a
              routerLink="/auth/login"
              class="inline-flex items-center gap-1.5 rounded-xl border border-ink-200 px-3.5 py-2 text-xs font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
            >
              <app-icon name="login" [size]="15" />
              ورود
            </a>
            <a
              routerLink="/auth/register"
              class="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2"
            >
              <app-icon name="register" [size]="15" />
              ثبت‌نام
            </a>
          </div>
        </div>
      </div>

      <!-- Mobile menu -->
      @if (menuOpen) {
        <nav
          id="mobile-menu"
          class="border-t border-ink-100 bg-white lg:hidden"
          aria-label="منوی موبایل"
        >
          <div class="container-page flex max-h-[70vh] flex-col gap-1 overflow-y-auto py-4">
            <!-- Mobile search -->
            <form (submit)="$event.preventDefault()" class="relative mb-2 md:hidden">
              <label class="sr-only" for="mobile-search">جستجوی محصولات</label>
              <input
                id="mobile-search"
                type="search"
                [(ngModel)]="query"
                name="query"
                (keyup.enter)="onSearch()"
                placeholder="جستجوی محصول یا دسته…"
                class="w-full rounded-full border border-ink-200 bg-ink-50 py-2.5 pr-11 pl-4 text-sm text-ink-800 placeholder:text-ink-400 focus:border-brand-300 focus:bg-white focus:outline-none"
              />
              <span class="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400">
                <app-icon name="search" [size]="17" />
              </span>
            </form>

            <a
              routerLink="/"
              (click)="menuOpen = false"
              routerLinkActive="bg-brand-50 text-brand-700"
              [routerLinkActiveOptions]="{ exact: true }"
              class="rounded-xl px-4 py-3 text-sm font-semibold text-ink-800 transition-colors hover:bg-ink-100"
            >
              خانه
            </a>
            <a
              routerLink="/products"
              (click)="menuOpen = false"
              routerLinkActive="bg-brand-50 text-brand-700"
              class="rounded-xl px-4 py-3 text-sm font-semibold text-ink-800 transition-colors hover:bg-ink-100"
            >
              محصولات
            </a>

            <div class="mt-1 border-t border-ink-100 pt-2">
              <p class="px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-400">
                دسته‌بندی‌ها
              </p>
              <ul role="list">
                @for (node of menu; track node.category.id) {
                  <li>
                    <a
                      [routerLink]="['/categories', node.category.slug]"
                      (click)="menuOpen = false"
                      class="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-ink-900 transition-colors hover:bg-ink-100"
                    >
                      <span class="h-4 w-1 rounded-full bg-brand-600"></span>
                      {{ node.category.name }}
                    </a>
                    @if (node.children.length) {
                      <ul class="pr-6" role="list">
                        @for (child of node.children; track child.category.id) {
                          <li>
                            <a
                              [routerLink]="['/categories', child.category.slug]"
                              (click)="menuOpen = false"
                              class="block rounded-lg px-4 py-2 text-[13px] font-bold text-brand-700 transition-colors hover:bg-ink-100"
                            >
                              {{ child.category.name }}
                            </a>
                            @if (child.children.length) {
                              <ul class="pr-4" role="list">
                                @for (leaf of child.children; track leaf.category.id) {
                                  <li>
                                    <a
                                      [routerLink]="['/categories', leaf.category.slug]"
                                      (click)="menuOpen = false"
                                      class="block rounded-lg px-4 py-1.5 text-xs text-ink-500 transition-colors hover:bg-ink-100"
                                    >
                                      {{ leaf.category.name }}
                                    </a>
                                  </li>
                                }
                              </ul>
                            }
                          </li>
                        }
                      </ul>
                    }
                  </li>
                }
              </ul>
            </div>

            <div class="mt-2 grid grid-cols-2 gap-2 border-t border-ink-100 pt-3">
              <a
                routerLink="/auth/login"
                (click)="menuOpen = false"
                class="rounded-xl border border-ink-200 px-3 py-2.5 text-center text-xs font-semibold text-ink-700"
              >
                ورود
              </a>
              <a
                routerLink="/auth/register"
                (click)="menuOpen = false"
                class="rounded-xl bg-brand-700 px-3 py-2.5 text-center text-xs font-semibold text-white"
              >
                ثبت‌نام
              </a>
            </div>
          </div>
        </nav>
      }
    </header>
  `,
})
export class HeaderComponent {
  protected readonly cart = inject(CartService);
  private readonly catalog = inject(CatalogService);

  /** Fired when the cart icon should open the drawer owned by the layout. */
  @Output() readonly cartClick = new EventEmitter<void>();

  /** Store display name. */
  protected readonly appName = AppConstants.appName;

  /** Category tree for the desktop panel and the mobile menu. */
  protected readonly menu: MenuNode[] = this.catalog.menuTree();

  /** Mobile drawer state. */
  protected menuOpen = false;

  /** Search box value. */
  protected query = '';

  /** Units in the cart — reactively drives the header badge. */
  get count(): number {
    return this.cart.count();
  }

  /** Runs the search against the product list. */
  onSearch(): void {
    // Phase 2: route to /products with a `q` query param once the list page
    // implements filtering. The binding already captures the query here.
    this.menuOpen = false;
  }
}
