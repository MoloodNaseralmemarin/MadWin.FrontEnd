import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { ICON_PATHS } from './icon-paths';

/**
 * Renders a Lucide icon inline.
 *
 * The glyphs come from the local registry next to this file — the only ones
 * the storefront uses — so there is no icon-font payload and every glyph
 * inherits `currentColor`.
 */
@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span
    class="inline-flex shrink-0"
    [style.width.px]="size"
    [style.height.px]="size"
    [innerHTML]="markup"
    aria-hidden="true"
  ></span>`,
})
export class IconComponent {
  private readonly sanitizer = inject(DomSanitizer);

  /** Logical icon name — a key of {@link ICON_PATHS}. */
  @Input({ required: true }) name!: string;

  /** Edge length in pixels. */
  @Input() size = 20;

  /** Stroke width — 1.75 keeps the set delicate at small sizes. */
  @Input() strokeWidth = 1.75;

  protected markup: SafeHtml = '';

  ngOnChanges(): void {
    const inner = ICON_PATHS[this.name];
    if (inner === undefined) return;

    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${this.size}" height="${this.size}" ` +
      `viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
      `stroke-width="${this.strokeWidth}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

    this.markup = this.sanitizer.bypassSecurityTrustHtml(svg);
  }
}
