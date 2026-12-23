import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, Injectable, inject } from '@angular/core';
import { isChunkLoadingErrorMessage } from './chunk-loading-error';
import { convertToError } from './error-conversion';
import { sentryReporter } from './error-reporting';
import { ChunkErrorService } from '../../services/chunk-error.service';

/**
 * Custom error handler which sends all errors to Sentry
 */
@Injectable()
export class AlgErrorHandler extends ErrorHandler {
  private chunkErrorService = inject(ChunkErrorService);


  private isDialogOpen = false;
  /**
   * list of errors which have already been reported in this session so that we do not report the same one several times
   */
  private reportedErrors: string[] = [];

  override handleError(err: unknown): void {
    if (this.isChunkLoadingError(err)) {
      this.chunkErrorService.emitError();
      return;
    }
    // HTTP errors are network/backend issues, not local frontend bugs: do not capture or show
    // the crash dialog. They are also dropped by Sentry's beforeSend as a safety net.
    if (err instanceof HttpErrorResponse) return;
    const error = convertToError(err);
    const eventId = sentryReporter.captureException(error);

    if (!this.isDialogOpen && !this.reportedErrors.includes(error.toString())) {
      this.isDialogOpen = true;
      this.reportedErrors.push(error.toString());
      sentryReporter.showReportDialog({
        eventId,
        onClose: () => this.isDialogOpen = false,
        lang: crashModalLanguage(),
        // English source matches Sentry’s hosted dialog copy, including U+2019 in “we’re” / “you’d”.
        title: $localize`It looks like we’re having issues.`,
        subtitle: $localize`Our team has been notified.`,
        subtitle2: $localize`If you’d like to help, tell us what happened below.`,
        labelName: $localize`Name`,
        labelEmail: $localize`Email`,
        labelComments: $localize`What happened?`,
        labelClose: $localize`Close`,
        labelSubmit: $localize`Submit`,
        errorGeneric: $localize`An unknown error occurred while submitting your report. Please try again.`,
        errorFormEntry: $localize`Some fields were invalid. Please correct the errors and try again.`,
        successMessage: $localize`Your feedback has been sent. Thank you!`,
      });
    }
  }

  isChunkLoadingError(err: unknown): boolean {
    return isChunkLoadingErrorMessage(convertToError(err).message);
  }

}

/** Compiled build locale (`$localize.locale`), not the URL, browser, or HTML `lang`. */
function crashModalLanguage(): string {
  const locale = typeof $localize !== 'undefined' ? $localize.locale : undefined;
  return locale ? locale : 'en';
}
