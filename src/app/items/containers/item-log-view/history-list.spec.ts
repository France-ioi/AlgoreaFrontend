import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { of, Subject } from 'rxjs';
import { ActivityLogs, ActivityLogService } from 'src/app/data-access/activity-log.service';
import { itemRoute } from 'src/app/models/routing/item-route';
import { fromObservation } from 'src/app/store/observation';
import { ActionFeedbackService } from 'src/app/services/action-feedback.service';
import { UserSessionService } from 'src/app/services/user-session.service';
import { Task } from 'src/app/items/api/task-proxy';
import { TaskGetHistoryOptions, TaskHistoryElement } from 'src/app/items/api/types';
import { ItemData } from '../../models/item-data';
import { ItemLoadedTaskRegistry } from '../../services/item-loaded-task-registry';
import { HistoryList } from './history-list';
import { HistoryViewMode } from './history-view-mode';

const at = '2026-06-01T12:00:00.000Z';

function event(): ActivityLogs[number] {
  return {
    activityType: 'submission',
    at: new Date(at),
    attemptId: '7',
    item: { id: '1', string: { title: 'Task' }, type: 'Task' },
    participant: { id: 'u1', name: 'user', type: 'User' },
    answerId: 'ans-1',
    score: 80,
  };
}

function element(
  id: number,
  isCheckpoint: boolean,
  sinceEarlier = { charsAdded: 9, charsRemoved: 4 },
  sinceEarlierCheckpoint = { charsAdded: 2, charsRemoved: 1, elementsCount: 1 },
): TaskHistoryElement {
  return {
    id,
    datetime: at,
    tags: [{ identifier: 'cp', i18nText: 'Checkpoint' }],
    idUser: 'u1',
    isCheckpoint,
    sinceEarlier,
    ...(isCheckpoint ? { sinceEarlierCheckpoint } : {}),
    activeTab: { name: 'main.py', length: 20, progLang: 'python' },
  };
}

describe('HistoryList', () => {
  let spanResponses: Subject<TaskHistoryElement[]>[];
  let registry: ItemLoadedTaskRegistry;
  let list: HistoryList;

  function task(): Task {
    return {
      getHistory: (options: TaskGetHistoryOptions = {}) => {
        if (options.onlyCheckpoints) return of([ element(2, true) ]);
        const response = new Subject<TaskHistoryElement[]>();
        spanResponses.push(response);
        return response.asObservable();
      },
    } as unknown as Task;
  }

  beforeEach(() => {
    spanResponses = [];
    TestBed.configureTestingModule({
      providers: [
        HistoryList,
        ItemLoadedTaskRegistry,
        provideMockStore({
          selectors: [
            { selector: fromObservation.selectObservedGroupId, value: null },
            { selector: fromObservation.selectObservedGroupRoute, value: null },
          ],
        }),
        { provide: ActivityLogService, useValue: { getActivityLog: () => of([ event() ]) } },
        { provide: UserSessionService, useValue: { userProfile$: of({ groupId: 'me' }) } },
        { provide: ActionFeedbackService, useValue: { error: (): void => undefined } },
      ],
    });
    registry = TestBed.inject(ItemLoadedTaskRegistry);
    list = TestBed.inject(HistoryList);
    const itemData = signal({
      route: itemRoute('activity', '1', { attemptId: '7', path: [] }),
      item: { id: '1' },
    } as ItemData);
    const mode = signal<HistoryViewMode>('events_and_edits');
    const editsAttemptId = signal<string | undefined>('7');
    const observedUserId = signal<string | null>(null);
    list.connect({ itemData, mode, editsAttemptId, observedUserId });
  });

  function load(): void {
    registry.set({
      task: task(),
      attemptId: '7',
      savesEditorHistory: true,
      readOnly: false,
    });
    list.reload();
  }

  function checkpointRow(): ReturnType<HistoryList['rows']>[number] & { kind: 'checkpoint' } {
    const row = list.rows().find(candidate => candidate.kind === 'checkpoint');
    if (!row || row.kind !== 'checkpoint') throw new Error('expected a checkpoint row');
    return row;
  }

  it('places a checkpoint saved in the same second above the event', () => {
    load();

    expect(list.rows().map(row => row.kind)).toEqual([ 'checkpoint', 'event' ]);
  });

  it('counts an open checkpoint against its newest edit and a closed one against the previous checkpoint', () => {
    load();
    const row = checkpointRow();

    expect(list.checkpointCaption(row)).toEqual(jasmine.objectContaining({ added: 2, removed: 1 }));

    list.toggle(row);
    const span = spanResponses[0];
    if (!span) throw new Error('expected a span query');
    span.next([ element(1, false) ]);

    expect(list.checkpointCaption(row)).toEqual(jasmine.objectContaining({ added: 9, removed: 4 }));
  });

  it('keeps a checkpoint closed when its elements arrive after the user closed that open', () => {
    load();
    const row = checkpointRow();

    list.toggle(row);
    list.toggle(row);
    const span = spanResponses[0];
    if (!span) throw new Error('expected a span query');
    span.next([ element(1, false) ]);

    expect(list.isExpanded(row.checkpoint.id)).toBeFalse();
    expect(list.rows().some(candidate => candidate.kind === 'edit')).toBeFalse();
  });

  it('labels the button Show when the loaded task is read-only', () => {
    registry.set({
      task: task(),
      attemptId: '7',
      savesEditorHistory: true,
      readOnly: true,
    });

    expect(list.actionLabel()).toBe('Show');
    registry.clear();
    expect(list.actionLabel()).toBe('Show');
  });

  it('labels the button Restore when the loaded task is editable', () => {
    registry.set({
      task: task(),
      attemptId: '7',
      savesEditorHistory: true,
      readOnly: false,
    });

    expect(list.actionLabel()).toBe('Restore');
  });
});
