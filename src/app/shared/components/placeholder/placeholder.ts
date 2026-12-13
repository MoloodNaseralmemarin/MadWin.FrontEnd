import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

/**
 * Temporary stand-in for feature pages. Every lazy feature route points here
 * until its real page is implemented; the heading comes from route `data`.
 */
@Component({
  selector: 'app-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './placeholder.html',
  styleUrl: './placeholder.scss',
})
export class Placeholder {
  private readonly route = inject(ActivatedRoute);

  protected readonly heading =
    this.route.snapshot.data['heading'] ?? this.route.snapshot.title ?? 'در حال آماده‌سازی';
}
