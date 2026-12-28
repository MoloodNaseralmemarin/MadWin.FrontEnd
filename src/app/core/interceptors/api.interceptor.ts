import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

const AUTH_KEY = 'madwin.auth';

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const { apiBaseUrl } = environment;
  let url = req.url;

  if (apiBaseUrl && !/^(https?:)?\/\//i.test(url) && !url.startsWith('/')) {
    url = `${apiBaseUrl}/${url.replace(/^\/+/, '')}`;
  }

  let headers = req.headers;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.token) headers = headers.set('Authorization', `Bearer ${parsed.token}`);
    }
  } catch { /* ignore */ }

  return next(req.clone({ url, headers }));
};
