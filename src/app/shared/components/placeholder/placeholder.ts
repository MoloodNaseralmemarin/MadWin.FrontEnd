import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-placeholder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section style="padding:48px 16px;max-width:1200px;margin:0 auto;">
      <h1 style="margin:0 0 12px;font-size:2rem;">{{ heading() || 'در حال آماده‌سازی' }}</h1>
      <p style="margin:0;color:#5f6368;">این بخش در مراحل بعدی توسعه داده می‌شود.</p>
    </section>
  `,
})
export class Placeholder {
  readonly heading = input<string>('');
}
