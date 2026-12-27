import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats a number with thousands separators using Persian digits.
 *
 * `{{ 16500000 | price }}` renders `۱۶٬۵۰۰٬۰۰۰` — the separators are the
 * Persian thousands mark, matching how the reference store displays prices.
 */
@Pipe({
  name: 'faPrice',
  standalone: true,
})
export class FaPricePipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || Number.isNaN(value)) return '—';
    return toPersianDigits(Math.round(value).toLocaleString('en-US'));
  }
}

/** Converts Latin digits in a string to their Persian forms. */
export function toPersianDigits(input: string | number): string {
  const map = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(input).replace(/[0-9]/g, (digit) => map[Number(digit)]!);
}

@Pipe({
  name: 'faNum',
  standalone: true,
})
export class FaNumPipe implements PipeTransform {
  transform(value: string | number | null | undefined): string {
    if (value === null || value === undefined) return '';
    return toPersianDigits(value);
  }
}
