import { HttpParams } from '@angular/common/http';

/**
 * Which attempt the progress matrix reads: the best results over all attempts (default), or only the first attempt
 * (scoped by the nearest ancestor allowing multiple attempts, resolved by the backend).
 */
export type AttemptView = 'best' | 'first';

/** Name of the frontend URL query parameter carrying the mode (the backend uses `attemptViewApiParam`). */
export const attemptViewUrlParam = 'attemptView';

/** Name of the query parameter carrying the mode in the backend progress and export calls. */
export const attemptViewApiParam = 'attempt_view';

export function parseAttemptView(value: string | null): AttemptView {
  return value === 'first' ? 'first' : 'best';
}

/** The backend defaults to the best view, so the parameter is only sent for the first-attempt view. */
export function withAttemptViewParam(params: HttpParams, attemptView: AttemptView | undefined): HttpParams {
  return attemptView === 'first' ? params.set(attemptViewApiParam, 'first') : params;
}
