# MadWin FrontEnd

Angular frontend for the MadWin online curtain store. This repository is
**frontend only**.

## Status

Initial architecture — pages and features are implemented step by step. No
e-commerce pages or business logic are included yet; every feature route
renders the shared placeholder component until its page is built.

## Tech stack

- Angular 22 — standalone components, lazy-loaded feature routes, zoneless
  change detection
- TypeScript in strict mode
- Angular Router, Reactive Forms (`@angular/forms`)
- SCSS with a simplified 7-1 architecture (`src/styles`)
- Persian (`fa-IR`) locale, RTL layout
- Vitest + jsdom unit tests

## Commands

| Command           | Description                                             |
| ----------------- | ------------------------------------------------------- |
| `npm start`       | Dev server at http://localhost:4200                     |
| `npm run build`   | Production build → `dist/madwin-front-end`              |
| `npm run watch`   | Rebuild on change (development configuration)           |
| `npm test`        | Unit tests (Vitest)                                     |

## Structure

```
src/
  app/
    core/          # application-wide singletons
      constants/   #   AppConstants
      guards/      #   route guards (reserved)
      interceptors/  # apiInterceptor (base URL), errorInterceptor
      models/      #   ApiResponse, PageQuery/PageResult
      services/    #   GlobalErrorHandler
    shared/        # reusable, stateless building blocks
      components/  #   Placeholder
      directives/  #   (reserved)
      models/      #   NavItem
      pipes/       #   (reserved)
    layouts/
      main-layout/ # application shell (header/footer added later)
    features/      # lazy-loaded route segments
      home/ products/ categories/ cart/ account/
    app.config.ts  # providers: router, HTTP, locale, error handling
    app.routes.ts  # layout shell + lazy feature routes + wildcard
  assets/          # images, icons, fonts — served from /assets
  environments/    # environment.ts (prod) · environment.development.ts (dev)
  styles/          # abstracts · base (tokens, reset, typography) · components · utilities
  styles.scss      # global stylesheet entry
```

## Notes

- **HTTP foundation:** keep API calls relative (`products`, `cart/…`);
  `apiInterceptor` prefixes them with `environment.apiBaseUrl`. HTTP failures
  pass through `errorInterceptor` into `GlobalErrorHandler`.
- **Design tokens** in `src/styles/base/_tokens.scss` are placeholders until
  the design phase finalizes colors, typography and spacing.
- **Localization:** document language is `fa` / RTL; `LOCALE_ID` is `fa-IR`
  with registered `fa` locale data (see `app.config.ts`).
