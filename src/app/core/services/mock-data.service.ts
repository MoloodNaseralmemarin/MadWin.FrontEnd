import { Injectable } from '@angular/core';

import { Category, Product, PromoBanner, Slide } from '../models';
import { backdropSvg, curtainSvg } from '../util/curtain-svg';

/**
 * Mock catalog.
 *
 * Categories mirror the live `dbo.ProductGroups` tree exactly (twelve groups,
 * of which seven are menu-visible) and prices come from the madwin.ir
 * catalogue in Rials. The class is shaped so values can later be served by
 * `HttpClient` instead — the public API returns the same models either way.
 */
@Injectable({ providedIn: 'root' })
export class MockDataService {
  /** Standard heights every product is offered at. */
  private readonly HEIGHT_CM = 230;

  /**
   * Every group in `dbo.ProductGroups`; `showInMenu` is the column with the
   * same name in the live database. Roots carry `parentId: null`.
   */
  readonly categories: Category[] = [
    {
      id: 1,
      name: 'پرده',
      slug: 'pardeh',
      description: 'انواع پرده‌های طلقی و توری آماده در سایزهای استاندارد.',
      image: curtainSvg('panel-dark', 'card'),
      accent: 'from-brand-600 to-brand-800',
      parentId: null,
      showInMenu: true,
    },
    {
      id: 2,
      name: 'طلقی',
      slug: 'talghe',
      description: 'پرده‌های طلقی ایرانی و خارجی — مات، شفاف و طرح‌دار.',
      image: curtainSvg('panel-light', 'card'),
      accent: 'from-gold-500 to-gold-600',
      parentId: 1,
      showInMenu: true,
    },
    {
      id: 4,
      name: 'رویال ایرانی (ضخامت ۰.۲۵)',
      slug: 'royal-iranian',
      description: 'طلقی رویال ایرانی، دوام بالا و ظاهر کلاسیک.',
      image: curtainSvg('panel-dark', 'card'),
      accent: 'from-brand-600 to-brand-800',
      parentId: 2,
      showInMenu: true,
    },
    {
      id: 5,
      name: 'خارجی (ضخامت ۰.۲۵)',
      slug: 'foreign',
      description: 'طلقی خارجی کریستال، آی‌سو و پازل — طرح‌های مدرن.',
      image: curtainSvg('panel-light', 'card'),
      accent: 'from-gold-500 to-gold-600',
      parentId: 2,
      showInMenu: true,
    },
    {
      id: 8,
      name: 'طلق کریستال F.I.T (ضخامت ۰.۸۰)',
      slug: 'crystal-fit-080',
      description: 'طلق کریستال درجه‌یک با ضخامت بالا برای طولانی‌ترین دوام.',
      image: curtainSvg('panel-light', 'card'),
      accent: 'from-gold-400 to-gold-600',
      parentId: 2,
      showInMenu: false,
    },
    {
      id: 9,
      name: 'طلق کریستال F.I.T (ضخامت ۰.۵۰)',
      slug: 'crystal-fit-050',
      description: 'طلق کریستال سبک‌تر برای فضاهای داخلی روشن.',
      image: curtainSvg('panel-light', 'card'),
      accent: 'from-gold-400 to-gold-500',
      parentId: 2,
      showInMenu: false,
    },
    {
      id: 3,
      name: 'توری',
      slug: 'tori',
      description: 'توری‌های فایبرگلس یک‌لایه و پلاس برای پنجره و درب.',
      image: curtainSvg('mesh-light', 'card'),
      accent: 'from-emerald-500 to-brand-700',
      parentId: 1,
      showInMenu: true,
    },
    {
      id: 6,
      name: 'یک لایه',
      slug: 'single-layer',
      description: 'توری فایبرگلس یک‌لایه — جریان هوا با محافظت در برابر حشرات.',
      image: curtainSvg('mesh-light', 'card'),
      accent: 'from-emerald-500 to-brand-700',
      parentId: 3,
      showInMenu: true,
    },
    {
      id: 7,
      name: 'پلاس',
      slug: 'plus',
      description: 'توری دولایه با پارچه‌ی ضخیم دوخته‌شده در وسط — عایق بهتر.',
      image: curtainSvg('mesh-double', 'card'),
      accent: 'from-ink-600 to-ink-800',
      parentId: 3,
      showInMenu: true,
    },
    {
      id: 10,
      name: 'آلومینیوم',
      slug: 'aluminium',
      description: 'پرده‌های آلومینیومی مقاوم و سبک.',
      image: curtainSvg('mesh-double', 'card'),
      accent: 'from-ink-500 to-brand-700',
      parentId: null,
      showInMenu: false,
    },
    {
      id: 11,
      name: 'رولینگ',
      slug: 'rolling',
      description: 'پرده‌های رولینگ راهرویی و پارکینگی.',
      image: curtainSvg('mesh-double', 'card'),
      accent: 'from-ink-600 to-ink-800',
      parentId: null,
      showInMenu: false,
    },
    {
      id: 12,
      name: 'ملزومات',
      slug: 'accessories',
      description: 'زیرسازی، گیره و اکسسوری نصب پرده.',
      image: backdropSvg('square', 'gold'),
      accent: 'from-gold-500 to-brand-700',
      parentId: null,
      showInMenu: false,
    },
  ];

  /** Hero carousel slides. */
  readonly slides: Slide[] = [
    {
      id: 1,
      title: 'پرده‌های طلقی ایرانی',
      subtitle: 'کیفیت رویال با ضخامت ۰/۰۲۵ — در ۸ سایز استاندارد، آماده‌ی ارسال.',
      cta: 'مشاهده محصولات',
      ctaRoute: '/categories/talghe',
      image: curtainSvg('panel-dark', 'wide'),
      theme: 'from-brand-800 to-brand-600',
    },
    {
      id: 2,
      title: 'توری فایبرگلس، هوای تمیز',
      subtitle: 'توری یک‌لایه و پلاس ضد حشره و ضد آتش برای پنجره و درب راهرو.',
      cta: 'خرید توری',
      ctaRoute: '/categories/tori',
      image: curtainSvg('mesh-light', 'wide'),
      theme: 'from-emerald-600 to-brand-700',
    },
    {
      id: 3,
      title: 'سفارش در سایز دلخواه شما',
      subtitle: 'هر اندازه‌ای که لازم دارید — سفارش‌سازی دقیق با قیمت عادلانه.',
      cta: 'ثبت سفارش',
      ctaRoute: '/products',
      image: curtainSvg('panel-light', 'wide'),
      theme: 'from-gold-500 to-gold-600',
    },
  ];

  /** Promotional banners for the special-offers section. */
  readonly banners: PromoBanner[] = [
    {
      id: 1,
      title: 'جشنواره طلقی ایرانی',
      subtitle: 'تا ۱۵٪ تخفیف روی سایزهای پرطرفدار',
      cta: 'خرید',
      ctaRoute: '/categories/royal-iranian',
      image: backdropSvg('square', 'teal'),
      theme: 'from-brand-700 to-brand-900',
    },
    {
      id: 2,
      title: 'توری پلاس، محافظت دوبرابر',
      subtitle: 'برای آشپزخانه و راهروهای پرتردد',
      cta: 'مشاهده',
      ctaRoute: '/categories/plus',
      image: backdropSvg('square', 'gold'),
      theme: 'from-gold-500 to-gold-600',
    },
  ];

  /** Full catalogue — mirrors the reference store's families and pricing. */
  readonly products: Product[] = this.buildCatalogue();

  /** Featured products ordered by popularity. */
  readonly featured: Product[] = [...this.products]
    .sort((a, b) => a.popularity - b.popularity)
    .slice(0, 8);

  /** Products carrying an active discount. */
  readonly offers: Product[] = this.products.filter((p) => p.discountedPrice !== undefined);

  /** Looks a product up by its slug. */
  findBySlug(slug: string): Product | undefined {
    return this.products.find((product) => product.slug === slug);
  }

  /** Looks a category up by its slug. */
  categoryBySlug(slug: string): Category | undefined {
    return this.categories.find((category) => category.slug === slug);
  }

  /** Products of one category, including its descendants. */
  productsOf(categoryId: number): Product[] {
    const ids = this.descendantIds(categoryId);
    return this.products.filter((product) => ids.has(product.categoryId));
  }

  /** All descendant ids of a category, including the category itself. */
  private descendantIds(categoryId: number): Set<number> {
    const ids = new Set<number>([categoryId]);
    let added = true;
    while (added) {
      added = false;
      for (const category of this.categories) {
        const parentId = category.parentId ?? undefined;
        if (parentId !== undefined && ids.has(parentId) && !ids.has(category.id)) {
          ids.add(category.id);
          added = true;
        }
      }
    }
    return ids;
  }

  /** Builds the catalogue from the reference store's size × family grid. */
  private buildCatalogue(): Product[] {
    const families: Array<{
      categoryId: number;
      kind: 'panel-dark' | 'panel-light' | 'mesh-light' | 'mesh-double';
      prefix: string;
      sizes: Array<{ width: number; base: number }>;
    }> = [
      {
        categoryId: 4,
        kind: 'panel-dark',
        prefix: 'پرده طلقی (ایرانی رویال ضخامت ۰/۰۲۵)',
        sizes: [
          { width: 80, base: 11_850_000 },
          { width: 100, base: 13_250_000 },
          { width: 120, base: 14_650_000 },
          { width: 150, base: 16_750_000 },
        ],
      },
      {
        categoryId: 5,
        kind: 'panel-light',
        prefix: 'پرده طلقی (خارجی ضخامت ۰/۰۲۵)',
        sizes: [
          { width: 80, base: 10_000_000 },
          { width: 100, base: 11_000_000 },
          { width: 130, base: 12_000_000 },
          { width: 150, base: 12_500_000 },
        ],
      },
      {
        categoryId: 6,
        kind: 'mesh-light',
        prefix: 'پرده توری یک‌لایه (فایبرگلس خارجی)',
        sizes: [
          { width: 80, base: 2_400_000 },
          { width: 100, base: 2_900_000 },
          { width: 120, base: 3_400_000 },
          { width: 150, base: 4_100_000 },
        ],
      },
      {
        categoryId: 7,
        kind: 'mesh-double',
        prefix: 'پرده توری پلاس (فایبرگلس خارجی)',
        sizes: [
          { width: 80, base: 4_100_000 },
          { width: 100, base: 4_900_000 },
          { width: 120, base: 5_600_000 },
          { width: 150, base: 6_800_000 },
        ],
      },
    ];

    let popularity = 0;
    const products: Product[] = [];
    let id = 1;

    for (const family of families) {
      for (const size of family.sizes) {
        popularity += 1;
        const width = size.width;
        const name = `${family.prefix} سایز ${width}×${this.HEIGHT_CM}`;
        // Broad sizes get a modest launch discount so the offers strip has content.
        const discounted = width >= 120 ? Math.round(size.base * 0.88) : undefined;

        products.push({
          id: id++,
          name,
          shortDescription: `${family.prefix.split(' (')[0]} — عرض ${width} سانتی‌متر، ارتفاع ${this.HEIGHT_CM} سانتی‌متر.`,
          slug: `${family.prefix.split(' (')[0].replace(/\s+/g, '-')}--${width}`,
          categoryId: family.categoryId,
          image: curtainSvg(family.kind, 'card'),
          price: size.base,
          discountedPrice: discounted,
          size: `${width}×${this.HEIGHT_CM}`,
          inStock: width !== 150,
          badge: width === 100 ? 'پرفروش' : width >= 120 ? 'تخفیف' : undefined,
          popularity,
        });
      }
    }

    return products;
  }
}
