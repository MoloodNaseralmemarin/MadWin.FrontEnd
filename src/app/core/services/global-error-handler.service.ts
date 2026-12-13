import { ErrorHandler, Injectable } from '@angular/core';

import { environment } from '../../../environments/environment';

/**
 * Central error sink for the application.
 *
 * Uncaught exceptions arrive here directly through Angular's ErrorHandler
 * contract; HTTP failures are routed here by the error interceptor. Replace
 * the development logging with a remote reporting service when one is chosen.
 */
@Injectable({ providedIn: 'root' })
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: unknown): void {
    const message = this.resolveMessage(error);

    if (environment.production) {
      console.error('[GlobalErrorHandler]', message);
      // TODO: forward the error to a remote reporting service.
    } else {
      console.error('[GlobalErrorHandler]', message, error);
    }
  }

  private resolveMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }

    if (typeof error === 'string') {
      return error;
    }

    if (error && typeof error === 'object' && 'message' in error) {
      return String((error as { message: unknown }).message);
    }

    return 'Unknown error';
  }
}
