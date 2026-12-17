import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { InitialAnswerDataSource } from './initial-answer-datasource';
import { CurrentAnswerService } from '../data-access/current-answer.service';
import { GetAnswerService } from '../data-access/get-answer.service';
import { AnswerService } from '../data-access/answer.service';
import { fromObservation } from 'src/app/store/observation';
import { itemRoute } from 'src/app/models/routing/item-route';
import { Answer } from './item-task.service';
import { APPCONFIG } from 'src/app/config';
import { errorIsHTTPNotFound } from 'src/app/utils/errors';

const route = itemRoute('activity', '1', { attemptId: '0', path: [] });

const currentAnswer = {
  id: 'cur-1',
  answer: 'wip',
  state: 'wip-state',
  attemptId: '0',
  authorId: '1',
  participantId: '1',
  itemId: '1',
  score: null,
  type: 'Current' as const,
};

const submission: Answer = {
  id: 'sub-1',
  answer: '80',
  state: 'sub-state',
  authorId: '1',
  participantId: '1',
  itemId: '1',
  score: 80,
  type: 'Submission',
};

describe('InitialAnswerDataSource – saves editor history', () => {
  let datasource: InitialAnswerDataSource;
  let currentAnswerGet: jasmine.Spy;
  let currentAnswerUpdate: jasmine.Spy;
  let answerSave: jasmine.Spy;
  let getAnswer: jasmine.Spy;

  beforeEach(() => {
    currentAnswerGet = jasmine.createSpy('get').and.returnValue(of(currentAnswer));
    currentAnswerUpdate = jasmine.createSpy('update').and.returnValue(of(undefined));
    answerSave = jasmine.createSpy('save').and.returnValue(of(undefined));
    getAnswer = jasmine.createSpy('get').and.returnValue(of(submission));

    TestBed.configureTestingModule({
      providers: [
        InitialAnswerDataSource,
        provideMockStore({
          selectors: [ { selector: fromObservation.selectIsObserving, value: false } ],
        }),
        { provide: CurrentAnswerService, useValue: { get: currentAnswerGet, update: currentAnswerUpdate } },
        { provide: GetAnswerService, useValue: { get: getAnswer, getBest: jasmine.createSpy('getBest') } },
        { provide: AnswerService, useValue: { save: answerSave } },
      ],
    });

    datasource = TestBed.inject(InitialAnswerDataSource);
  });

  afterEach(() => {
    datasource.ngOnDestroy();
  });

  it('does not load a platform current answer when the task saves editor history', () => {
    const emitted: (Answer | null | undefined)[] = [];
    datasource.answer$.subscribe(value => emitted.push(value));

    datasource.setInfo(route, true);
    expect(emitted).toEqual([ undefined ]);
    expect(currentAnswerGet).not.toHaveBeenCalled();

    datasource.setSavesEditorHistory(true);
    expect(emitted).toEqual([ undefined, null ]);
    expect(currentAnswerGet).not.toHaveBeenCalled();
  });

  it('loads the platform current answer when the task does not save editor history', () => {
    const emitted: (Answer | null | undefined)[] = [];
    datasource.answer$.subscribe(value => emitted.push(value));

    datasource.setInfo(route, true);
    datasource.setSavesEditorHistory(false);

    expect(currentAnswerGet).toHaveBeenCalledWith('1', '0');
    expect(emitted.at(-1)).toEqual(jasmine.objectContaining({ id: 'cur-1', type: 'Current' }));
  });

  it('loads a submission for Edit it without backing up WIP when the task saves editor history', () => {
    spyOnProperty(history, 'state', 'get').and.returnValue({ loadAnswerIdAsCurrent: 'sub-1' });

    const emitted: (Answer | null | undefined)[] = [];
    datasource.answer$.subscribe(value => emitted.push(value));

    datasource.setInfo(route, true);
    datasource.setSavesEditorHistory(true);

    expect(getAnswer).toHaveBeenCalledWith('sub-1');
    expect(answerSave).not.toHaveBeenCalled();
    expect(currentAnswerUpdate).not.toHaveBeenCalled();
    expect(emitted.at(-1)).toEqual(jasmine.objectContaining({ id: 'sub-1', type: 'Submission' }));
  });

  it('backs up WIP when Edit it runs and the task does not save editor history', () => {
    spyOnProperty(history, 'state', 'get').and.returnValue({ loadAnswerIdAsCurrent: 'sub-1' });

    const emitted: (Answer | null | undefined)[] = [];
    datasource.answer$.subscribe(value => emitted.push(value));

    datasource.setInfo(route, true);
    datasource.setSavesEditorHistory(false);

    expect(answerSave).toHaveBeenCalledWith('1', '0', { answer: 'wip', state: 'wip-state' });
    expect(currentAnswerUpdate).toHaveBeenCalled();
    expect(emitted.at(-1)).toEqual(jasmine.objectContaining({ id: 'sub-1' }));
  });
});

describe('InitialAnswerDataSource best answer', () => {
  let datasource: InitialAnswerDataSource;
  let http: HttpTestingController;
  const apiUrl = 'http://mock.api';

  const gradedAnswer = {
    answer: '80',
    attempt_id: '1',
    author_id: '55',
    participant_id: '55',
    created_at: '2020-01-01T00:00:00Z',
    graded_at: '2020-01-01T00:00:00Z',
    id: 'ans-1',
    item_id: '210',
    score: 40,
    state: null,
    type: 'Submission',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        InitialAnswerDataSource,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideMockStore({
          selectors: [ { selector: fromObservation.selectIsObserving, value: false } ],
        }),
        { provide: APPCONFIG, useValue: { apiUrl } },
        { provide: CurrentAnswerService, useValue: {} },
        { provide: AnswerService, useValue: {} },
      ],
    });
    datasource = TestBed.inject(InitialAnswerDataSource);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    datasource.ngOnDestroy();
  });

  function openBest(attemptId?: string): void {
    datasource.answer$.subscribe();
    datasource.setInfo(itemRoute('activity', '210', {
      path: [],
      parentAttemptId: '0',
      answer: { best: { id: '55', ...(attemptId ? { attemptId } : {}) } },
    }), true);
  }

  it('requests the best answer of the cell attempt for a first-attempt user result', () => {
    openBest('1');
    const req = http.expectOne(`${apiUrl}/items/210/best-answer?watched_group_id=55&attempt_id=1`);
    expect(req.request.params.get('watched_group_id')).toBe('55');
    expect(req.request.params.get('attempt_id')).toBe('1');
    req.flush(gradedAnswer);
  });

  it('requests the best answer across attempts when the route names no attempt', () => {
    openBest();
    const req = http.expectOne(request => request.url === `${apiUrl}/items/210/best-answer`);
    expect(req.request.params.get('watched_group_id')).toBe('55');
    expect(req.request.params.has('attempt_id')).toBeFalse();
    req.flush(gradedAnswer);
  });

  it('treats a best-answer 404 on one attempt as no answer', () => {
    const emitted: (Answer | null | undefined)[] = [];
    datasource.answer$.subscribe(value => emitted.push(value));
    datasource.setInfo(itemRoute('activity', '210', {
      path: [],
      parentAttemptId: '0',
      answer: { best: { id: '55', attemptId: '1' } },
    }), true);
    http.expectOne(`${apiUrl}/items/210/best-answer?watched_group_id=55&attempt_id=1`)
      .flush({ success: false, message: 'no answer found' }, { status: 404, statusText: 'Not Found' });
    expect(emitted.at(-1)).toBeNull();
  });

  it('keeps a best-answer 404 with no attempt as the answer-loading error', () => {
    let reported: { error: unknown } | undefined;
    datasource.error$.subscribe(value => {
      reported = value;
    });
    datasource.setInfo(itemRoute('activity', '210', {
      path: [],
      parentAttemptId: '0',
      answer: { best: { id: '55' } },
    }), true);
    http.expectOne(request => request.url === `${apiUrl}/items/210/best-answer`)
      .flush({ success: false, message: 'no answer found' }, { status: 404, statusText: 'Not Found' });
    expect(errorIsHTTPNotFound(reported?.error)).toBeTrue();
  });
});
