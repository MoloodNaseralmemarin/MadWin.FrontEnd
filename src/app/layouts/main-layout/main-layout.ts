import { ChangeDetectionStrategy, Component, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { FooterComponent } from '../../shared/components/footer/footer.component';
import { HeaderComponent } from '../../shared/components/header/header.component';
import { ShoppingCartComponent } from '../../shared/components/shopping-cart/shopping-cart.component';

@Component({
  selector: 'app-main-layout',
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
  @ViewChild('cart') readonly cart?: ShoppingCartComponent;
}
