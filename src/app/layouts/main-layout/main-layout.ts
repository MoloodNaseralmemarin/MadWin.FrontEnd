<<<<<<< HEAD
﻿import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
=======
import {
  ChangeDetectionStrategy,
  Component,
  ViewChild,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { FooterComponent } from '../../shared/components/footer/footer.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import {
  ShoppingCartComponent,
} from '../../shared/components/shopping-cart/shopping-cart.component';

/**
 * Application shell: sticky header, routed page content, footer, and the
 * slide-in cart drawer. The header owns the menu; the layout owns the cart
 * panel because several pages can trigger it.
 */
@Component({
  selector: 'app-main-layout',
>>>>>>> f4e83cc3a36ca332222043f9519f8203bf2adb33
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, ShoppingCartComponent],
  template: `
    <a class="sr-only focus:not-sr-only" href="#main-content">پرش به محتوای اصلی</a>

    <app-header (cartClick)="cart.open()" />

    <main id="main-content" class="min-h-[calc(100vh-10rem)]">
      <router-outlet />
    </main>

    <app-footer />

    <app-shopping-cart #cart />
  `,
})
export class MainLayout {
<<<<<<< HEAD
  readonly year = new Date().getFullYear();
=======
  /** The cart drawer, opened from the header badge. */
  @ViewChild('cart') readonly cart?: ShoppingCartComponent;
>>>>>>> f4e83cc3a36ca332222043f9519f8203bf2adb33
}
