import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { AttemptView, attemptViewUrlParam, parseAttemptView } from '../../models/attempt-view';

export const attemptViewOptions: { label: string, value: AttemptView }[] = [
  { label: $localize`All attempts (best)`, value: 'best' },
  { label: $localize`First attempt only`, value: 'first' },
];

/**
 * The attempt view chosen in the frontend URL query, so that it survives a refresh and can be shared.
 * Must be called in an injection context.
 */
export function urlAttemptView(): { attemptView: Signal<AttemptView>, navigateTo: (attemptView: AttemptView) => void } {
  const router = inject(Router);
  const activatedRoute = inject(ActivatedRoute);
  const attemptView = toSignal(
    activatedRoute.queryParamMap.pipe(map(params => parseAttemptView(params.get(attemptViewUrlParam)))),
    { initialValue: 'best' },
  );
  return {
    attemptView,
    navigateTo: (view: AttemptView): void => {
      void router.navigate([], {
        relativeTo: activatedRoute,
        // the best view is the default one, so it is kept out of the URL
        queryParams: { [attemptViewUrlParam]: view === 'first' ? view : null },
        queryParamsHandling: 'merge',
      });
    },
  };
}
