import { TestBed } from '@angular/core/testing';
import { Observable, of, ReplaySubject, Subject, timer } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { answerAndStateSaveInterval, ItemTaskAnswerService } from './item-task-answer.service';
import { ItemTaskConfig, ItemTaskInitService } from './item-task-init.service';
import { CurrentAnswerService } from '../data-access/current-answer.service';
import { AnswerTokenService } from '../data-access/answer-token.service';
import { GradeService } from '../data-access/grade.service';
import { Task } from '../api/task-proxy';
import { itemRoute } from 'src/app/models/routing/item-route';
import { fromItemContent } from '../store';
import { SECONDS } from 'src/app/utils/duration';
import { ScoreChange } from '../models/score-change';

const route = itemRoute('activity', '1', { attemptId: '0', path: [] });

function createMockTask(): jasmine.SpyObj<Task> {
  const task = jasmine.createSpyObj<Task>('Task', [ 'getAnswer', 'getState', 'gradeAnswer', 'reloadAnswer', 'reloadState' ]);
  task.getAnswer.and.returnValue(of('100'));
  task.getState.and.returnValue(of('task-state'));
  task.gradeAnswer.and.returnValue(of({ score: 100, message: 'ok', scoreToken: null }));
  return task;
}

interface SetupOptions {
  validated?: boolean, // value returned by save-grade
  alreadyValidated?: boolean, // current result validation state before submitting
}

function setup(options: SetupOptions = {}): { service: ItemTaskAnswerService, refreshToken: jasmine.Spy } {
  const mockTask = createMockTask();
  const refreshToken = jasmine.createSpy('refreshToken');

  const initServiceMock = {
    loadedTask$: of(mockTask),
    config$: of({ route, url: 'http://example.com/task', attemptId: '0', initialAnswer: null, readOnly: false }),
    taskToken$: of('task-token'),
    savesEditorHistory$: of(false),
    refreshToken,
  };

  TestBed.configureTestingModule({
    providers: [
      ItemTaskAnswerService,
      provideMockStore({
        selectors: [
          { selector: fromItemContent.selectActiveContentCurrentResult, value: { validated: options.alreadyValidated ?? false } },
        ],
      }),
      { provide: ItemTaskInitService, useValue: initServiceMock },
      { provide: CurrentAnswerService, useValue: { update: (): ReturnType<CurrentAnswerService['update']> => of(undefined) } },
      { provide: AnswerTokenService, useValue: { generate: (): ReturnType<AnswerTokenService['generate']> => of('answer-token') } },
      {
        provide: GradeService,
        useValue: {
          save: (): ReturnType<GradeService['save']> => of({ validated: options.validated ?? false, unlockedItems: [] }),
        },
      },
    ],
  });

  return { service: TestBed.inject(ItemTaskAnswerService), refreshToken };
}

describe('ItemTaskAnswerService – displays-unlocks flag', () => {
  afterEach(() => {
    TestBed.inject(ItemTaskAnswerService).ngOnDestroy();
  });

  it('sends the displays-unlocks flag on save-grade', () => {
    const save = jasmine.createSpy('save').and.returnValue(of({ validated: false, unlockedItems: [] }));
    const mockTask = createMockTask();

    TestBed.configureTestingModule({
      providers: [
        ItemTaskAnswerService,
        provideMockStore({
          selectors: [
            { selector: fromItemContent.selectActiveContentCurrentResult, value: { validated: false } },
          ],
        }),
        {
          provide: ItemTaskInitService,
          useValue: {
            loadedTask$: of(mockTask),
            config$: of({ route, url: 'http://example.com/task', attemptId: '0', initialAnswer: null, readOnly: false }),
            taskToken$: of('task-token'),
            savesEditorHistory$: of(false),
            refreshToken: jasmine.createSpy('refreshToken'),
          },
        },
        { provide: CurrentAnswerService, useValue: { update: (): ReturnType<CurrentAnswerService['update']> => of(undefined) } },
        { provide: AnswerTokenService, useValue: { generate: (): ReturnType<AnswerTokenService['generate']> => of('answer-token') } },
        { provide: GradeService, useValue: { save } },
      ],
    });

    TestBed.inject(ItemTaskAnswerService).submitAnswer().subscribe();

    expect(save).toHaveBeenCalledWith(
      'task-token',
      'answer-token',
      100,
      undefined,
      true, // displays-unlocks
    );
  });
});

describe('ItemTaskAnswerService – refresh token on validation', () => {
  afterEach(() => {
    TestBed.inject(ItemTaskAnswerService).ngOnDestroy();
  });

  it('refreshes the token when the submission newly validates the item', () => {
    const { service, refreshToken } = setup({ validated: true, alreadyValidated: false });

    service.submitAnswer().subscribe();

    expect(refreshToken).toHaveBeenCalled();
  });

  it('does NOT refresh the token when the item was already validated', () => {
    const { service, refreshToken } = setup({ validated: true, alreadyValidated: true });

    service.submitAnswer().subscribe();

    expect(refreshToken).not.toHaveBeenCalled();
  });

  it('does NOT refresh the token when the submission does not validate the item', () => {
    const { service, refreshToken } = setup({ validated: false, alreadyValidated: false });

    service.submitAnswer().subscribe();

    expect(refreshToken).not.toHaveBeenCalled();
  });

  it('emits scoreChange with the graded score and task identity', () => {
    const { service } = setup();
    const emitted: ScoreChange[] = [];
    service.scoreChange$.subscribe(event => emitted.push(event));

    service.submitAnswer().subscribe();

    expect(emitted).toEqual([ { score: 100, itemId: '1', attemptId: '0' } ]);
  });
});

describe('ItemTaskAnswerService – scoreChange config capture', () => {
  afterEach(() => {
    TestBed.inject(ItemTaskAnswerService).ngOnDestroy();
  });

  it('keeps the submit-time item and attempt when config$ later emits a different route', () => {
    const laterRoute = itemRoute('activity', '2', { attemptId: '9', path: [] });
    // ReplaySubject(1) matches ItemTaskInitService: take(1) must see the config already present at submit.
    const config$ = new ReplaySubject<ItemTaskConfig>(1);
    config$.next({ route, url: 'http://example.com/task', attemptId: '0', initialAnswer: null, readOnly: false });

    const gradeResult$ = new Subject<{ score: number, message: string, scoreToken: null }>();
    const mockTask = createMockTask();
    mockTask.gradeAnswer.and.returnValue(gradeResult$);

    TestBed.configureTestingModule({
      providers: [
        ItemTaskAnswerService,
        provideMockStore({
          selectors: [
            { selector: fromItemContent.selectActiveContentCurrentResult, value: { validated: false } },
          ],
        }),
        {
          provide: ItemTaskInitService,
          useValue: {
            loadedTask$: of(mockTask),
            config$,
            taskToken$: of('task-token'),
            savesEditorHistory$: of(false),
            refreshToken: jasmine.createSpy('refreshToken'),
          },
        },
        { provide: CurrentAnswerService, useValue: { update: (): ReturnType<CurrentAnswerService['update']> => of(undefined) } },
        { provide: AnswerTokenService, useValue: { generate: (): ReturnType<AnswerTokenService['generate']> => of('answer-token') } },
        {
          provide: GradeService,
          useValue: { save: (): ReturnType<GradeService['save']> => of({ validated: false, unlockedItems: [] }) },
        },
      ],
    });

    const service = TestBed.inject(ItemTaskAnswerService);
    const emitted: ScoreChange[] = [];
    service.scoreChange$.subscribe(event => emitted.push(event));

    service.submitAnswer().subscribe();
    config$.next({ route: laterRoute, url: 'http://example.com/task', attemptId: '9', initialAnswer: null, readOnly: false });
    gradeResult$.next({ score: 100, message: 'ok', scoreToken: null });
    gradeResult$.complete();

    expect(emitted).toEqual([ { score: 100, itemId: '1', attemptId: '0' } ]);
  });
});

describe('ItemTaskAnswerService – auto-save interval', () => {
  afterEach(() => {
    TestBed.inject(ItemTaskAnswerService).ngOnDestroy();
  });

  it('does not cancel an in-flight auto-save when the next interval tick fires', () => {
    jasmine.clock().install();
    try {
      const mockTask = createMockTask();
      let updateCancelled = false;
      let updateCompleteCount = 0;
      const update = jasmine.createSpy('update').and.callFake((): Observable<void> => new Observable(subscriber => {
        let completed = false;
        const timerSub = timer(90 * SECONDS).subscribe({
          next: () => {
            completed = true;
            updateCompleteCount += 1;
            subscriber.next(undefined);
            subscriber.complete();
          },
          error: err => subscriber.error(err),
        });
        return () => {
          if (!completed) updateCancelled = true;
          timerSub.unsubscribe();
        };
      }));

      TestBed.configureTestingModule({
        providers: [
          ItemTaskAnswerService,
          provideMockStore({
            selectors: [
              { selector: fromItemContent.selectActiveContentCurrentResult, value: { validated: false } },
            ],
          }),
          {
            provide: ItemTaskInitService,
            useValue: {
              loadedTask$: of(mockTask),
              config$: of({ route, url: 'http://example.com/task', attemptId: '0', initialAnswer: null, readOnly: false }),
              taskToken$: of('task-token'),
              savesEditorHistory$: of(false),
              refreshToken: jasmine.createSpy('refreshToken'),
            },
          },
          { provide: CurrentAnswerService, useValue: { update } },
          { provide: AnswerTokenService, useValue: { generate: (): ReturnType<AnswerTokenService['generate']> => of('answer-token') } },
          {
            provide: GradeService,
            useValue: { save: (): ReturnType<GradeService['save']> => of({ validated: false, unlockedItems: [] }) },
          },
        ],
      });

      TestBed.inject(ItemTaskAnswerService);

      jasmine.clock().tick(answerAndStateSaveInterval);
      expect(update).toHaveBeenCalledTimes(1);
      expect(updateCompleteCount).toBe(0);
      expect(updateCancelled).toBe(false);

      jasmine.clock().tick(answerAndStateSaveInterval);
      expect(update).toHaveBeenCalledTimes(1);
      expect(updateCompleteCount).toBe(0);
      expect(updateCancelled).toBe(false);

      jasmine.clock().tick(30 * SECONDS);
      expect(update).toHaveBeenCalledTimes(1);
      expect(updateCompleteCount).toBe(1);
      expect(updateCancelled).toBe(false);
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('does not auto-save the current answer when the task saves editor history', () => {
    jasmine.clock().install();
    try {
      const mockTask = createMockTask();
      const update = jasmine.createSpy('update').and.returnValue(of(undefined));

      TestBed.configureTestingModule({
        providers: [
          ItemTaskAnswerService,
          provideMockStore({
            selectors: [
              { selector: fromItemContent.selectActiveContentCurrentResult, value: { validated: false } },
            ],
          }),
          {
            provide: ItemTaskInitService,
            useValue: {
              loadedTask$: of(mockTask),
              config$: of({ route, url: 'http://example.com/task', attemptId: '0', initialAnswer: null, readOnly: false }),
              taskToken$: of('task-token'),
              savesEditorHistory$: of(true),
              refreshToken: jasmine.createSpy('refreshToken'),
            },
          },
          { provide: CurrentAnswerService, useValue: { update } },
          { provide: AnswerTokenService, useValue: { generate: (): ReturnType<AnswerTokenService['generate']> => of('answer-token') } },
          {
            provide: GradeService,
            useValue: { save: (): ReturnType<GradeService['save']> => of({ validated: false, unlockedItems: [] }) },
          },
        ],
      });

      TestBed.inject(ItemTaskAnswerService);
      jasmine.clock().tick(answerAndStateSaveInterval);
      expect(update).not.toHaveBeenCalled();
    } finally {
      jasmine.clock().uninstall();
    }
  });
});

describe('ItemTaskAnswerService – save beside submission', () => {
  afterEach(() => {
    TestBed.inject(ItemTaskAnswerService).ngOnDestroy();
  });

  it('does not save a current answer beside a submission when the task saves editor history', () => {
    const mockTask = createMockTask();
    const update = jasmine.createSpy('update').and.returnValue(of(undefined));

    TestBed.configureTestingModule({
      providers: [
        ItemTaskAnswerService,
        provideMockStore({
          selectors: [
            { selector: fromItemContent.selectActiveContentCurrentResult, value: { validated: false } },
          ],
        }),
        {
          provide: ItemTaskInitService,
          useValue: {
            loadedTask$: of(mockTask),
            config$: of({ route, url: 'http://example.com/task', attemptId: '0', initialAnswer: null, readOnly: false }),
            taskToken$: of('task-token'),
            savesEditorHistory$: of(true),
            refreshToken: jasmine.createSpy('refreshToken'),
          },
        },
        { provide: CurrentAnswerService, useValue: { update } },
        { provide: AnswerTokenService, useValue: { generate: (): ReturnType<AnswerTokenService['generate']> => of('answer-token') } },
        {
          provide: GradeService,
          useValue: { save: (): ReturnType<GradeService['save']> => of({ validated: false, unlockedItems: [] }) },
        },
      ],
    });

    const service = TestBed.inject(ItemTaskAnswerService);
    service.submitAnswer().subscribe();
    expect(update).not.toHaveBeenCalled();
  });
});
