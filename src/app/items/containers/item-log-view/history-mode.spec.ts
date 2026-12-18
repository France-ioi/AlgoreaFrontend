import { HistoryMode, HistoryModeInput, HistoryUpdate } from './history-mode';
import { HistoryModeChoice } from '../../services/history-mode-choice';
import { LoadedItemTask } from '../../services/item-loaded-task-registry';
import { Task } from '../../api/task-proxy';

function ownLoaded(attemptId = '0'): LoadedItemTask {
  return { task: {} as Task, attemptId, savesEditorHistory: true, readOnly: false };
}

function observedLoaded(participantId: string, attemptId = '0'): LoadedItemTask {
  return { task: {} as Task, attemptId, savesEditorHistory: true, readOnly: false, participantId };
}

function shown(update: HistoryUpdate): Pick<HistoryUpdate, 'mode' | 'controlVisible' | 'taskLoad'> {
  return { mode: update.mode, controlVisible: update.controlVisible, taskLoad: update.taskLoad };
}

function situation(overrides: Partial<HistoryModeInput> = {}): HistoryModeInput {
  return {
    itemType: 'Task',
    navigationKey: 'nav',
    urlAttemptId: '0',
    loaded: null,
    observedUserId: null,
    observingGroup: false,
    canWatchAnswers: true,
    newestLogAttemptId: undefined,
    ...overrides,
  };
}

describe('HistoryMode while observing a group', () => {
  it('shows Events only with the control hidden when the signed-in user task is loaded', () => {
    const history = new HistoryMode(new HistoryModeChoice());
    const showing = history.follow(situation({
      observingGroup: true,
      navigationKey: 'group-nav',
      loaded: ownLoaded(),
    }));
    expect(shown(showing)).toEqual({ mode: 'events', controlVisible: false, taskLoad: null });
  });
  it('drops a remembered Events & Edits choice', () => {
    const choice = new HistoryModeChoice();
    choice.remember('group-nav', 'events_and_edits');
    const group = situation({ observingGroup: true, navigationKey: 'group-nav', loaded: ownLoaded() });
    expect(shown(new HistoryMode(choice).follow(group))).toEqual({
      mode: 'events', controlVisible: false, taskLoad: null,
    });
    const later = new HistoryMode(choice).follow(situation({
      navigationKey: 'group-nav', observedUserId: 'u1', newestLogAttemptId: '3', loaded: null,
    }));
    expect(later.mode).toBe('events');
    expect(later.loading).toBeFalse();
    expect(later.taskLoad).toBeNull();
  });
  it('drops a pending Events & Edits load so a later look does not ask for the task', () => {
    const history = new HistoryMode(new HistoryModeChoice());
    const observer = situation({
      navigationKey: 'item||1|u1',
      urlAttemptId: undefined,
      observedUserId: 'u1',
      newestLogAttemptId: '3',
      loaded: null,
    });
    history.follow(observer);
    expect(history.choose('events_and_edits', observer).taskLoad).toEqual({
      attemptId: '3',
      observedParticipantId: 'u1',
    });
    const group = situation({ observingGroup: true, navigationKey: 'group-nav', loaded: ownLoaded() });
    const switched = history.follow(group);
    const again = history.follow(group);
    expect(switched.taskLoad).toBeNull();
    expect(shown(again)).toEqual({ mode: 'events', controlVisible: false, taskLoad: null });
  });
});

describe('HistoryMode for a chapter', () => {
  it('shows Events only with the control hidden even when a task with editor history is loaded', () => {
    const showing = new HistoryMode(new HistoryModeChoice()).follow(situation({
      itemType: 'Chapter',
      loaded: ownLoaded(),
    }));
    expect(shown(showing)).toEqual({ mode: 'events', controlVisible: false, taskLoad: null });
  });
});

describe('HistoryMode on the signed-in user History', () => {
  it('starts on Events & Edits when checkpoints are already available', () => {
    const showing = new HistoryMode(new HistoryModeChoice()).follow(situation({ loaded: ownLoaded() }));
    expect(shown(showing)).toEqual({ mode: 'events_and_edits', controlVisible: true, taskLoad: null });
    expect(showing.rows).toBe('edits');
  });
  it('starts on Events only and shows the control when the task is not loaded yet', () => {
    const showing = new HistoryMode(new HistoryModeChoice()).follow(situation({ loaded: null }));
    expect(shown(showing)).toEqual({ mode: 'events', controlVisible: true, taskLoad: null });
  });
  it('shows the control when the loaded task is a different attempt', () => {
    const showing = new HistoryMode(new HistoryModeChoice()).follow(situation({
      urlAttemptId: '1',
      loaded: ownLoaded('0'),
    }));
    expect(shown(showing)).toEqual({ mode: 'events', controlVisible: true, taskLoad: null });
  });
  it('shows the loading state and asks for the task, then reloads edits once the task is ready', () => {
    const history = new HistoryMode(new HistoryModeChoice());
    const waiting = situation({ loaded: null, urlAttemptId: '0' });
    history.follow(waiting);
    const chosen = history.choose('events_and_edits', waiting);
    expect(chosen.loading).toBeTrue();
    expect(chosen.taskLoad).toEqual({ attemptId: '0' });
    const stillWaiting = history.follow(waiting);
    expect(stillWaiting.loading).toBeTrue();
    expect(stillWaiting.taskLoad).toBeNull();
    const ready = history.follow({ ...waiting, loaded: ownLoaded() });
    expect(ready.mode).toBe('events_and_edits');
    expect(ready.loading).toBeFalse();
    expect(ready.taskLoad).toBeNull();
    expect(ready.rows).toBe('edits');
  });
  it('keeps an Events only choice across a tab change', () => {
    const choice = new HistoryModeChoice();
    const first = new HistoryMode(choice);
    const input = situation({ loaded: ownLoaded() });
    first.follow(input);
    first.choose('events', input);
    const returned = new HistoryMode(choice);
    expect(shown(returned.follow(input))).toEqual({ mode: 'events', controlVisible: true, taskLoad: null });
    expect(returned.follow(input).mode).toBe('events');
  });
  it('does not remember a click on the mode that is already showing', () => {
    const choice = new HistoryModeChoice();
    const history = new HistoryMode(choice);
    const waiting = situation({ loaded: null });
    history.follow(waiting);
    expect(history.choose('events', waiting).rows).toBe('unchanged');
    const returned = new HistoryMode(choice);
    expect(returned.follow(situation({ loaded: ownLoaded() })).mode).toBe('events_and_edits');
  });
});

describe('HistoryMode while observing a user', () => {
  const observer = situation({
    observedUserId: 'u1',
    newestLogAttemptId: '3',
    loaded: ownLoaded('0'),
    navigationKey: 'nav',
  });
  it('asks for the newest activity-log attempt, not the observer own iframe', () => {
    const history = new HistoryMode(new HistoryModeChoice());
    history.follow(observer);
    const chosen = history.choose('events_and_edits', observer);
    expect(chosen.loading).toBeTrue();
    expect(chosen.controlVisible).toBeTrue();
    expect(chosen.taskLoad).toEqual({ attemptId: '3', observedParticipantId: 'u1' });
  });
  it('does not switch to Events & Edits because the observer own task is loaded', () => {
    const history = new HistoryMode(new HistoryModeChoice());
    history.follow(observer);
    expect(shown(history.follow(observer))).toEqual({ mode: 'events', controlVisible: true, taskLoad: null });
  });
  it('uses the observed user loaded attempt and reloads edits without asking for another load', () => {
    const history = new HistoryMode(new HistoryModeChoice());
    const before = situation({ observedUserId: 'u1', newestLogAttemptId: '3', loaded: null });
    expect(history.follow(before).mode).toBe('events');
    const arrived = history.follow({ ...before, loaded: observedLoaded('u1', '7') });
    expect(arrived.mode).toBe('events_and_edits');
    expect(arrived.loading).toBeFalse();
    expect(arrived.taskLoad).toBeNull();
    expect(arrived.rows).toBe('edits');
  });
  it('hides the control when answers cannot be watched', () => {
    const showing = new HistoryMode(new HistoryModeChoice()).follow(situation({
      observedUserId: 'u1',
      canWatchAnswers: false,
      newestLogAttemptId: '3',
    }));
    expect(shown(showing)).toEqual({ mode: 'events', controlVisible: false, taskLoad: null });
  });
  it('hides the control until an edits attempt is known', () => {
    const showing = new HistoryMode(new HistoryModeChoice()).follow(situation({
      observedUserId: 'u1',
      newestLogAttemptId: undefined,
      loaded: null,
    }));
    expect(showing.controlVisible).toBeFalse();
    expect(showing.taskLoad).toBeNull();
  });
  it('keeps an Events & Edits choice across a tab change and asks for the task again', () => {
    const choice = new HistoryModeChoice();
    const first = new HistoryMode(choice);
    const waiting = situation({ observedUserId: 'u1', newestLogAttemptId: '3', loaded: null });
    first.follow(waiting);
    first.choose('events_and_edits', waiting);
    const returned = new HistoryMode(choice);
    const showing = returned.follow(waiting);
    expect(showing.mode).toBe('events_and_edits');
    expect(showing.loading).toBeTrue();
    expect(showing.taskLoad).toEqual({ attemptId: '3', observedParticipantId: 'u1' });
  });
  it('keeps Events & Edits when the load moves the URL onto the edits attempt', () => {
    const choice = new HistoryModeChoice();
    const history = new HistoryMode(choice);
    const waiting = situation({
      navigationKey: 'item||1|u1',
      urlAttemptId: undefined,
      observedUserId: 'u1',
      newestLogAttemptId: undefined,
      loaded: null,
    });
    history.follow(waiting);
    expect(history.choose('events_and_edits', waiting).taskLoad).toBeNull();
    const known = history.follow({ ...waiting, newestLogAttemptId: '3' });
    expect(known.loading).toBeTrue();
    expect(known.taskLoad).toEqual({ attemptId: '3', observedParticipantId: 'u1' });
    const onAttempt = { ...waiting, navigationKey: 'item|3|1|u1', urlAttemptId: '3', newestLogAttemptId: '3' };
    const moved = history.follow(onAttempt);
    expect(moved.loading).toBeTrue();
    expect(moved.rows).toBe('loading');
    expect(moved.taskLoad).toBeNull();
    const ready = history.follow({ ...onAttempt, loaded: observedLoaded('u1', '3') });
    expect(ready.loading).toBeFalse();
    expect(ready.rows).toBe('edits');
    expect(ready.taskLoad).toBeNull();
    expect(new HistoryMode(choice).follow({ ...onAttempt, loaded: observedLoaded('u1', '3') }).mode).toBe('events_and_edits');
  });
  it('forgets a choice remembered while observing another user', () => {
    const choice = new HistoryModeChoice();
    choice.remember('item|0|1|u1', 'events_and_edits');
    new HistoryMode(choice).follow(situation({
      navigationKey: 'item|0|1|u2',
      observedUserId: 'u2',
      newestLogAttemptId: '0',
      loaded: null,
    }));
    const back = new HistoryMode(choice).follow(situation({
      navigationKey: 'item|0|1|u1',
      observedUserId: 'u1',
      newestLogAttemptId: '0',
      loaded: null,
    }));
    expect(back.mode).toBe('events');
    expect(back.loading).toBeFalse();
    expect(back.taskLoad).toBeNull();
  });
});

describe('HistoryMode when the task saves no editor history', () => {
  it('forces Events only, hides the control, and does not ask for a load', () => {
    const showing = new HistoryMode(new HistoryModeChoice()).follow(situation({
      loaded: { ...ownLoaded(), savesEditorHistory: false },
    }));
    expect(shown(showing)).toEqual({ mode: 'events', controlVisible: false, taskLoad: null });
  });
  it('drops a pending load and does not restore an Events & Edits choice on the next visit', () => {
    const choice = new HistoryModeChoice();
    const first = new HistoryMode(choice);
    const waiting = situation({ observedUserId: 'u1', newestLogAttemptId: '3', loaded: null });
    first.follow(waiting);
    first.choose('events_and_edits', waiting);
    const forced = first.follow({
      ...waiting,
      loaded: { ...observedLoaded('u1', '3'), savesEditorHistory: false },
    });
    expect(shown(forced)).toEqual({ mode: 'events', controlVisible: false, taskLoad: null });
    const back = new HistoryMode(choice).follow({ ...waiting, loaded: observedLoaded('u1', '3') });
    expect(back.mode).toBe('events');
    expect(back.loading).toBeFalse();
    expect(back.taskLoad).toBeNull();
  });
  it('forces Events only when the attempt URL changes onto a task with no editor history', () => {
    const choice = new HistoryModeChoice();
    const history = new HistoryMode(choice);
    const waiting = situation({
      navigationKey: 'item||1|u1', urlAttemptId: undefined, observedUserId: 'u1',
      newestLogAttemptId: undefined, loaded: null,
    });
    history.follow(waiting);
    history.choose('events_and_edits', waiting);
    const forced = history.follow({
      ...waiting, navigationKey: 'item|3|1|u1', urlAttemptId: '3', newestLogAttemptId: '3',
      loaded: { ...observedLoaded('u1', '3'), savesEditorHistory: false },
    });
    expect(shown(forced)).toEqual({ mode: 'events', controlVisible: false, taskLoad: null });
    const back = new HistoryMode(choice).follow({
      ...waiting, navigationKey: 'item|3|1|u1', urlAttemptId: '3', newestLogAttemptId: '3',
      loaded: observedLoaded('u1', '3'),
    });
    expect(back.mode).toBe('events');
    expect(back.taskLoad).toBeNull();
  });
});
