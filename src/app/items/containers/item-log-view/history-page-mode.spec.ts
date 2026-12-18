import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivityLogs } from 'src/app/data-access/activity-log.service';
import { Item } from 'src/app/data-access/get-item-by-id.service';
import { displaySettingsSchema } from 'src/app/items/models/display-settings';
import { ItemEditPerm } from 'src/app/items/models/item-edit-permission';
import { ItemGrantViewPerm } from 'src/app/items/models/item-grant-view-permission';
import { ItemViewPerm } from 'src/app/items/models/item-view-permission';
import { ItemWatchPerm } from 'src/app/items/models/item-watch-permission';
import { itemRoute } from 'src/app/models/routing/item-route';
import { FetchState, fetchingState, readyState } from 'src/app/utils/state';
import { Task } from '../../api/task-proxy';
import { ItemData } from '../../models/item-data';
import { LoadedItemTask } from '../../services/item-loaded-task-registry';
import { HistoryModeChoice } from '../../services/history-mode-choice';
import { HistoryListActions, HistoryPageMode } from './history-page-mode';
import { HistoryListRow } from './history-list-merge';

function taskItem(): Item {
  return {
    id: 'item',
    requiresExplicitEntry: false,
    string: { title: 'Task', description: null, imageUrl: null, subtitle: null, languageTag: 'en' },
    bestScore: 0,
    permissions: {
      canView: ItemViewPerm.Content,
      canGrantView: ItemGrantViewPerm.None,
      canEdit: ItemEditPerm.None,
      canWatch: ItemWatchPerm.Answer,
      isOwner: false,
      canRequestHelp: false,
      enteringTimeIntervals: [],
    },
    type: 'Task',
    displaySettings: displaySettingsSchema.parse({}),
    textId: null,
    validationType: 'None',
    noScore: false,
    allowsMultipleAttempts: false,
    duration: null,
    enteringTimeMin: new Date(),
    enteringTimeMax: new Date(),
    entryParticipantType: 'User',
    entryFrozenTeams: false,
    entryMaxTeamSize: 0,
    entryMinAdmittedMembersRatio: 'None',
    url: 'http://example.com/task',
    usesApi: false,
    defaultLanguageTag: 'en',
    supportedLanguageTags: [ 'en' ],
  };
}

function itemData(observedUserId: string | null): ItemData {
  return {
    route: itemRoute('activity', 'item', {
      attemptId: '0',
      path: [],
      ...(observedUserId ? { observedGroup: { id: observedUserId, isUser: true } } : {}),
    }),
    item: taskItem(),
    breadcrumbs: [],
  };
}

function eventRows(attemptId: string): HistoryListRow[] {
  const event = { attemptId } as ActivityLogs[number];
  return [ { kind: 'event', at: new Date('2024-06-02T00:00:00Z'), event } ];
}

function loaded(participantId?: string, attemptId = '7'): LoadedItemTask {
  return {
    task: {} as Task,
    attemptId,
    savesEditorHistory: true,
    readOnly: false,
    ...(participantId ? { participantId } : {}),
  };
}

interface OpenedHistory {
  mode: HistoryPageMode,
  events: ReturnType<typeof signal<FetchState<HistoryListRow[]>>>,
  loadedTask: ReturnType<typeof signal<LoadedItemTask | null>>,
  actions: jasmine.SpyObj<HistoryListActions>,
}

describe('HistoryPageMode', () => {
  function open(observedUserId: string | null, task: LoadedItemTask | null): OpenedHistory {
    const events = signal<FetchState<HistoryListRow[]>>(fetchingState());
    const loadedTask = signal<LoadedItemTask | null>(task);
    const actions = jasmine.createSpyObj<HistoryListActions>('actions', [
      'clearExpansions', 'resetRows', 'showEditsLoading', 'reloadEdits', 'requestTaskLoad',
    ]);
    const mode = TestBed.runInInjectionContext(() => new HistoryPageMode(
      new HistoryModeChoice(),
      signal(itemData(observedUserId)),
      signal(observedUserId ? `item|0|1|${observedUserId}` : 'item|0|0|'),
      loadedTask,
      signal(null),
      events,
      actions,
    ));
    TestBed.flushEffects();
    return { mode, events, loadedTask, actions };
  }

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('stays on Events only when the activity log arrives and the observed user task is already loaded', () => {
    const { mode, events, actions } = open('u1', loaded('u1'));
    expect(mode.mode()).toBe('events');
    expect(actions.reloadEdits).not.toHaveBeenCalled();

    events.set(readyState(eventRows('3')));
    TestBed.flushEffects();

    expect(mode.mode()).toBe('events');
    expect(actions.reloadEdits).not.toHaveBeenCalled();
    expect(actions.requestTaskLoad).not.toHaveBeenCalled();
  });

  it('keeps Events only when the log names an attempt, then reloads edits once that user task is loaded', () => {
    const { mode, events, loadedTask, actions } = open('u1', null);
    events.set(readyState(eventRows('3')));
    TestBed.flushEffects();

    expect(mode.mode()).toBe('events');
    expect(mode.showModeSelection()).toBeTrue();
    expect(mode.editsAttemptId()).toBe('3');
    expect(actions.requestTaskLoad).not.toHaveBeenCalled();

    loadedTask.set(loaded('u1', '3'));
    TestBed.flushEffects();

    expect(mode.mode()).toBe('events_and_edits');
    expect(actions.reloadEdits).toHaveBeenCalledTimes(1);
    expect(actions.requestTaskLoad).not.toHaveBeenCalled();
  });

  it('does not reload own Events & Edits when the activity log refreshes', () => {
    const { mode, events, actions } = open(null, loaded(undefined, '0'));
    expect(mode.mode()).toBe('events_and_edits');
    expect(actions.reloadEdits).toHaveBeenCalledTimes(1);

    events.set(readyState(eventRows('0')));
    TestBed.flushEffects();

    expect(actions.reloadEdits).toHaveBeenCalledTimes(1);
  });
});
