import { computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { AttemptView, attemptViewUrlParam, parseAttemptView } from '../../models/attempt-view';
import { ensureDefined } from 'src/app/utils/assert';

export const attemptViewOptions: { label: string, value: AttemptView }[] = [
  { label: $localize`All attempts (best)`, value: 'best' },
  { label: $localize`First attempt only`, value: 'first' },
];

export interface GridAttemptView {
  /** The effective view: the one of the URL when the view can be chosen, the best one otherwise. */
  attemptView: Signal<AttemptView>,
  /** Index of the effective view in `attemptViewOptions`. */
  selectedIndex: Signal<number>,
  /** Puts the view of `attemptViewOptions[index]` in the URL. */
  select: (index: number) => void,
}

/**
 * The attempt view of the grid, chosen in the frontend URL query so that it survives a refresh and can be shared.
 * Must be called in an injection context.
 */
export function gridAttemptView(canChoose: Signal<boolean>): GridAttemptView {
  const router = inject(Router);
  const activatedRoute = inject(ActivatedRoute);
  const urlAttemptView = toSignal(
    activatedRoute.queryParamMap.pipe(map(params => parseAttemptView(params.get(attemptViewUrlParam)))),
    { initialValue: 'best' },
  );
  const attemptView = computed((): AttemptView => (canChoose() ? urlAttemptView() : 'best'));
  return {
    attemptView,
    selectedIndex: computed(() => attemptViewOptions.findIndex(option => option.value === attemptView())),
    select: (index: number): void => {
      const view = ensureDefined(attemptViewOptions[index]).value;
      void router.navigate([], {
        relativeTo: activatedRoute,
        // the best view is the default one, so it is kept out of the URL
        queryParams: { [attemptViewUrlParam]: view === 'first' ? view : null },
        queryParamsHandling: 'merge',
      });
    },
  };
}
