import { TestBed } from '@angular/core/testing';
import { Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { itemRoute } from 'src/app/models/routing/item-route';
import { ItemRouter } from 'src/app/models/routing/item-router';
import { Task } from '../api/task-proxy';
import { HistoryElementOpener } from './history-element-opener';
import { HistoryTaskLoadRequest } from './history-task-load.request';

describe('HistoryElementOpener', () => {
  const route = itemRoute('activity', '1', { attemptId: '7', path: [] });

  function setup(): {
    opener: HistoryElementOpener,
    navigations: Subject<boolean>[],
    reloadHistory: jasmine.Spy,
    task: Task,
    loadedTask$: ReplaySubject<Task>,
    attemptId$: ReplaySubject<string | undefined>,
  } {
    const navigations: Subject<boolean>[] = [];
    const reloadHistory = jasmine.createSpy('reloadHistory').and.returnValue(of(undefined));
    const task = { reloadHistory } as unknown as Task;
    // The task service replays the loaded task and the current attempt to late subscribers.
    const loadedTask$ = new ReplaySubject<Task>(1);
    const attemptId$ = new ReplaySubject<string | undefined>(1);

    TestBed.configureTestingModule({
      providers: [
        HistoryElementOpener,
        {
          provide: ItemRouter,
          useValue: {
            navigateAndReport: (): Observable<boolean> => {
              const result = new Subject<boolean>();
              navigations.push(result);
              return result.asObservable();
            },
          },
        },
        { provide: HistoryTaskLoadRequest, useValue: { request: (): void => undefined } },
      ],
    });

    const opener = TestBed.inject(HistoryElementOpener);
    opener.watch(loadedTask$, attemptId$);
    return { opener, navigations, reloadHistory, task, loadedTask$, attemptId$ };
  }

  it('reloads that history element once the loaded task is on the edits attempt, and not before', () => {
    const { opener, navigations, reloadHistory, task, loadedTask$, attemptId$ } = setup();

    opener.open({ elementId: 3, attemptId: '7', route, observedUserId: null });
    loadedTask$.next(task);
    expect(reloadHistory).not.toHaveBeenCalled();

    navigations[0]?.next(true);
    expect(reloadHistory).not.toHaveBeenCalled();

    attemptId$.next('7');
    expect(reloadHistory).toHaveBeenCalledOnceWith({ elementId: 3 });
  });

  it('drops the open when navigation is cancelled', () => {
    const { opener, navigations, reloadHistory, task, loadedTask$, attemptId$ } = setup();

    opener.open({ elementId: 3, attemptId: '7', route, observedUserId: null });
    navigations[0]?.next(false);
    loadedTask$.next(task);
    attemptId$.next('7');

    expect(reloadHistory).not.toHaveBeenCalled();
  });

  it('loads only the newer element when a second open replaces a pending one', () => {
    const { opener, navigations, reloadHistory, task, loadedTask$, attemptId$ } = setup();

    opener.open({ elementId: 1, attemptId: '7', route, observedUserId: null });
    opener.open({ elementId: 2, attemptId: '7', route, observedUserId: null });
    navigations[0]?.next(true);
    loadedTask$.next(task);
    attemptId$.next('7');
    expect(reloadHistory).not.toHaveBeenCalled();

    navigations[1]?.next(true);
    expect(reloadHistory).toHaveBeenCalledOnceWith({ elementId: 2 });
  });

  it('reloads the task that loaded on the edits attempt, not an earlier task whose attempt id later changes', () => {
    const navigations: Subject<boolean>[] = [];
    const firstReload = jasmine.createSpy('firstReload').and.returnValue(of(undefined));
    const secondReload = jasmine.createSpy('secondReload').and.returnValue(of(undefined));
    const firstLoaded$ = new ReplaySubject<Task>(1);
    const firstAttempt$ = new ReplaySubject<string | undefined>(1);
    const secondLoaded$ = new ReplaySubject<Task>(1);
    const secondAttempt$ = new ReplaySubject<string | undefined>(1);

    TestBed.configureTestingModule({
      providers: [
        HistoryElementOpener,
        {
          provide: ItemRouter,
          useValue: {
            navigateAndReport: (): Observable<boolean> => {
              const result = new Subject<boolean>();
              navigations.push(result);
              return result.asObservable();
            },
          },
        },
        { provide: HistoryTaskLoadRequest, useValue: { request: (): void => undefined } },
      ],
    });
    const opener = TestBed.inject(HistoryElementOpener);
    opener.watch(firstLoaded$, firstAttempt$);
    firstAttempt$.next('1');
    firstLoaded$.next({ reloadHistory: firstReload } as unknown as Task);
    firstAttempt$.next('7');

    opener.open({ elementId: 3, attemptId: '7', route, observedUserId: null });
    navigations[0]?.next(true);
    expect(firstReload).not.toHaveBeenCalled();

    opener.watch(secondLoaded$, secondAttempt$);
    secondAttempt$.next('7');
    secondLoaded$.next({ reloadHistory: secondReload } as unknown as Task);

    expect(secondReload).toHaveBeenCalledOnceWith({ elementId: 3 });
    expect(firstReload).not.toHaveBeenCalled();
  });

  it('does not replay the open after reloadHistory fails', () => {
    const { opener, navigations, reloadHistory, task, loadedTask$, attemptId$ } = setup();
    reloadHistory.and.returnValue(throwError(() => new Error('reload failed')));

    opener.open({ elementId: 3, attemptId: '7', route, observedUserId: null });
    loadedTask$.next(task);
    navigations[0]?.next(true);
    attemptId$.next('7');
    expect(reloadHistory).toHaveBeenCalledOnceWith({ elementId: 3 });

    const again = jasmine.createSpy('again').and.returnValue(of(undefined));
    const laterTask$ = new ReplaySubject<Task>(1);
    const laterAttempt$ = new ReplaySubject<string | undefined>(1);
    opener.watch(laterTask$, laterAttempt$);
    laterAttempt$.next('7');
    laterTask$.next({ reloadHistory: again } as unknown as Task);

    expect(again).not.toHaveBeenCalled();
  });
});
