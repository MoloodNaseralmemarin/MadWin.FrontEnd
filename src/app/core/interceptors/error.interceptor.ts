import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

import { GlobalErrorHandler } from '../services/global-error-handler.service';

/**
 * Global HTTP error handling. Converts failed responses into a user-facing
 * Persian message, reports them through the GlobalErrorHandler, and re-throws
 * the original error so feature code can still react to it.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const errorHandler = inject(GlobalErrorHandler);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'خطای ناشناخته‌ای رخ داد.';

      if (error.status === 0) {
        message = 'ارتباط با سرور برقرار نشد؛ لطفاً اتصال اینترنت خود را بررسی کنید.';
      } else if (
        typeof error.error === 'object' &&
        error.error !== null &&
        'message' in error.error
      ) {
        message = String((error.error as { message: unknown }).message);
      } else if (error.statusText) {
        message = error.statusText;
      }

      errorHandler.handleError(new Error(`[HTTP ${error.status || '?'}] ${message}`));
      return throwError(() => error);
    }),
  );
};
