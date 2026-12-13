import { HttpInterceptorFn } from '@angular/common/http';

import { environment } from '../../../environments/environment';

/**
 * Prefixes relative request URLs with the configured backend base URL.
 *
 * Absolute URLs (http/https) and root-relative URLs (starting with `/`) are
 * passed through unchanged. Keep API calls relative (`products`, `cart/…`)
 * so the backend address stays a single configuration point.
 */
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const { apiBaseUrl } = environment;

  if (!apiBaseUrl || /^(https?:)?\/\//i.test(req.url) || req.url.startsWith('/')) {
    return next(req);
  }

  return next(req.clone({ url: `${apiBaseUrl}/${req.url.replace(/^\/+/, '')}` }));
};
