import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Observable, ReplaySubject, of, Subject } from 'rxjs';
import { catchError, filter, map, switchMap, take } from 'rxjs/operators';
import { itemRouteWith, RawItemRoute } from 'src/app/models/routing/item-route';
import { ItemRouter } from 'src/app/models/routing/item-router';
import { Task } from '../api/task-proxy';
import { HistoryTaskLoadRequest, historyTaskLoadFor } from './history-task-load.request';

/** What the History page asks the item host to open. */
export interface HistoryElementOpen {
  elementId: number,
  attemptId: string,
  route: RawItemRoute,
  /** Observed user, or null on the signed-in user's own History. */
  observedUserId: string | null,
}

interface LoadedTaskSource {
  loadedTask$: Observable<Task>,
  attemptId$: Observable<string | undefined>,
}

/**
 * Opens one history element on the item host: align the attempt, navigate to the task editor,
 * and call `reloadHistory` once a loaded task is on that attempt.
 *
 * A read-only task writes no new history element. The open is editable for the participant and
 * read-only for an observer or a closed attempt, because that is the task the host loaded.
 * A cancelled or failed navigation drops the open. A newer open replaces an older pending one.
 * The pending open lasts until it is consumed, replaced, or this host is destroyed.
 */
@Injectable()
export class HistoryElementOpener {
  private itemRouter = inject(ItemRouter);
  private historyTaskLoad = inject(HistoryTaskLoadRequest);
  private destroyRef = inject(DestroyRef);

  private generation = 0;
  private readonly sources = new ReplaySubject<LoadedTaskSource>(1);
  private readonly pending = new Subject<HistoryElementOpen | null>();

  constructor() {
    this.pending.pipe(
      switchMap(open => (open === null ? EMPTY : this.reloadWhenReady(open))),
      takeUntilDestroyed(),
    ).subscribe();
  }

  /** Live task and attempt from the current task service. A later service replaces the previous one. */
  watch(loadedTask$: Observable<Task>, attemptId$: Observable<string | undefined>): void {
    this.sources.next({ loadedTask$, attemptId$ });
  }

  open(request: HistoryElementOpen): void {
    const generation = ++this.generation;
    this.pending.next(null);
    this.historyTaskLoad.request(historyTaskLoadFor(request.attemptId, request.observedUserId));

    this.navigate(request).pipe(
      catchError(() => of(false)),
      take(1),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(succeeded => {
      if (!succeeded || generation !== this.generation) return;
      this.pending.next(request);
    });
  }

  private navigate(request: HistoryElementOpen): Observable<boolean> {
    const onAttempt = request.route.attemptId === request.attemptId
      ? request.route
      : itemRouteWith(request.route, { attemptId: request.attemptId });
    const align$ = request.route.attemptId === request.attemptId
      ? of(true)
      : this.itemRouter.navigateAndReport(onAttempt, { page: [ 'history' ], useCurrentObservation: true });

    return align$.pipe(
      switchMap(aligned => {
        if (!aligned) return of(false);
        return this.itemRouter.navigateAndReport(itemRouteWith(onAttempt, { answer: undefined }), {
          page: [ 'task', 'editor' ],
          useCurrentObservation: true,
        });
      }),
    );
  }

  private reloadWhenReady(open: HistoryElementOpen): Observable<void> {
    return this.sources.pipe(
      switchMap(({ loadedTask$, attemptId$ }) => loadedTask$.pipe(
        catchError(() => EMPTY),
        switchMap(task => attemptId$.pipe(
          filter(attemptId => attemptId === open.attemptId),
          take(1),
          switchMap(() => task.reloadHistory({ elementId: open.elementId }).pipe(
            catchError(() => EMPTY),
            map(() => undefined),
          )),
        )),
      )),
      take(1),
    );
  }
}
