import { signal, WritableSignal } from '@angular/core';
import { ItemType } from 'src/app/items/models/item-type';
import { LoadedItemTask } from '../../services/item-loaded-task-registry';
import { HistoryModeChoice } from '../../services/history-mode-choice';
import { HistoryTaskLoad, historyTaskLoadFor } from '../../services/history-task-load.request';
import { HistoryViewMode } from './history-view-mode';

/** Facts the History page passes in. The mode rules live in `HistoryMode`, not in the page. */
export interface HistoryModeInput {
  itemType: ItemType,
  /** Item, attempt, and observation. A new key is a new visit. */
  navigationKey: string,
  /** URL attempt. Own History's edits attempt. */
  urlAttemptId: string | undefined,
  loaded: LoadedItemTask | null,
  /** Observed user, or null for own History and for a group. */
  observedUserId: string | null,
  observingGroup: boolean,
  canWatchAnswers: boolean,
  /**
   * Newest activity-log attempt. Used for an observer when the loaded task is not that user's.
   * An iframe on the observer's own token does not count.
   */
  newestLogAttemptId: string | undefined,
}

/**
 * What History is showing after `follow` or `choose`, and what the page should do with the row list.
 * `taskLoad` is set only on the update that asks the item host to load an attempt.
 */
export interface HistoryUpdate {
  mode: HistoryViewMode,
  controlVisible: boolean,
  /** Events & Edits is selected but the list is the loading placeholder. */
  loading: boolean,
  taskLoad: HistoryTaskLoad | null,
  /** `edits` reloads checkpoints. `loading` shows the placeholder. `unchanged` leaves the list. */
  rows: 'unchanged' | 'events' | 'loading' | 'edits',
  clearExpansions: boolean,
}

interface HistoryModeMemory {
  userChoseEventsOnly: boolean,
  seenNavigationKey: string,
  /** Survives an attempt-id URL change while Events & Edits is still loading the task. */
  pendingEditsLoad: boolean,
  /** Events & Edits is loading but its attempt is not known yet (observer, activity log still loading). */
  awaitingEditsAttempt: boolean,
  /** Attempt already asked of the item host. A URL change to that attempt must not ask again. */
  requestedAttemptId: string | undefined,
}

type HistoryStep =
  | { type: 'apply', mode: HistoryViewMode, clearExpansions: boolean }
  | { type: 'load', attemptId: string | undefined }
  | { type: 'reload' }
  | { type: 'none' };

/**
 * Which History mode is showing for this item, this attempt, and whoever is being observed.
 * The page asks `follow` and `choose`. Memory, the group rule, and the task-load request stay here.
 * `HistoryModeChoice` is the item-page store this module calls; a new instance is a tab switch.
 */
export class HistoryMode {
  readonly mode: WritableSignal<HistoryViewMode> = signal<HistoryViewMode>('events');

  private loading = false;
  private readonly memory: HistoryModeMemory = {
    userChoseEventsOnly: false,
    seenNavigationKey: '',
    pendingEditsLoad: false,
    awaitingEditsAttempt: false,
    requestedAttemptId: undefined,
  };

  constructor(private readonly choice: HistoryModeChoice) {}

  follow(input: HistoryModeInput): HistoryUpdate {
    return this.view(input, this.step(input, this.mode()));
  }

  /** The user picked a segment. The same mode again is ignored and is not remembered. */
  choose(next: HistoryViewMode, input: HistoryModeInput): HistoryUpdate {
    if (next === this.mode()) return this.unchanged(input);
    this.choice.remember(this.memory.seenNavigationKey, next);
    return this.view(input, this.explicitStep(next, this.editsAttemptId(input), input));
  }

  /**
   * Attempt whose editor history Events & Edits refers to.
   * Own: the URL attempt. Observer: the loaded task's attempt when `participantId` is that user,
   * otherwise the newest activity-log row.
   */
  editsAttemptId(input: HistoryModeInput): string | undefined {
    if (!input.observedUserId) return input.urlAttemptId;
    if (this.loadedTaskIsObservedUser(input.loaded, input.observedUserId)) return input.loaded?.attemptId;
    return input.newestLogAttemptId;
  }

  /** The loaded task is that user's, so its attempt is the edits attempt and the activity log must not be. */
  loadedTaskIsObservedUser(loaded: LoadedItemTask | null, observedUserId: string | null): boolean {
    return !!observedUserId && loaded?.participantId === observedUserId;
  }

  /**
   * The segment control is a real choice: a task, not a group, and not a task that saves no editor history.
   * An observer also needs answer-watch permission and a known edits attempt.
   */
  controlVisible(input: HistoryModeInput): boolean {
    if (input.itemType !== 'Task') return false;
    if (input.observingGroup) return false;
    if (input.observedUserId) {
      if (!input.canWatchAnswers) return false;
      if (this.editsAttemptId(input) === undefined) return false;
    }
    if (input.loaded?.savesEditorHistory === false) return false;
    return true;
  }

  private step(input: HistoryModeInput, mode: HistoryViewMode): HistoryStep {
    if (input.itemType === 'Chapter') return this.eventsOnly(input.navigationKey, mode, false);
    if (input.observingGroup) return this.eventsOnly(input.navigationKey, mode, true);
    const editsAttemptId = this.editsAttemptId(input);
    if (input.navigationKey !== this.memory.seenNavigationKey) {
      return this.onNavigation(input, editsAttemptId, mode);
    }
    if (input.loaded?.savesEditorHistory === false) return this.noEditorHistory(input, mode, false);
    if (this.memory.userChoseEventsOnly) return { type: 'none' };
    if (!this.canShowEventsAndEdits(editsAttemptId, input)) return this.whileEditsUnavailable(editsAttemptId);
    this.memory.pendingEditsLoad = false;
    this.memory.awaitingEditsAttempt = false;
    if (mode !== 'events_and_edits') return { type: 'apply', mode: 'events_and_edits', clearExpansions: false };
    return { type: 'reload' };
  }

  /** A chapter has no mode control. A group has no editor history: a loaded task is the observer's own. */
  private eventsOnly(nav: string, mode: HistoryViewMode, forgetPreviousChoice: boolean): HistoryStep {
    const navChanged = nav !== this.memory.seenNavigationKey;
    this.memory.seenNavigationKey = nav;
    this.clearEditsWait();
    // A group never applies a choice. Drop it, including one stored for the previous navigation.
    if (forgetPreviousChoice && navChanged) this.choice.drop();
    return navChanged || mode !== 'events' ? { type: 'apply', mode: 'events', clearExpansions: true } : { type: 'none' };
  }

  private onNavigation(input: HistoryModeInput, editsAttemptId: string | undefined, mode: HistoryViewMode): HistoryStep {
    this.memory.seenNavigationKey = input.navigationKey;
    // A task with no editor history wins over a load that is still waiting on the attempt URL.
    if (input.loaded?.savesEditorHistory === false) return this.noEditorHistory(input, mode, true);
    if (this.memory.pendingEditsLoad) {
      // The URL moved while the task is still loading. Keep the spinner until editor history can be read.
      this.memory.userChoseEventsOnly = false;
      this.choice.remember(input.navigationKey, 'events_and_edits');
      if (this.canShowEventsAndEdits(editsAttemptId, input)) {
        this.memory.pendingEditsLoad = false;
        this.memory.awaitingEditsAttempt = false;
        this.memory.requestedAttemptId = undefined;
        return { type: 'apply', mode: 'events_and_edits', clearExpansions: true };
      }
      const alreadyAsked = editsAttemptId !== undefined && editsAttemptId === this.memory.requestedAttemptId;
      return { type: 'load', attemptId: alreadyAsked ? undefined : editsAttemptId };
    }
    const remembered = this.choice.recall(input.navigationKey);
    if (remembered) return this.explicitStep(remembered, editsAttemptId, input);
    this.clearEditsWait();
    return { type: 'apply', mode: this.initialMode(editsAttemptId, input), clearExpansions: true };
  }

  /**
   * `savesEditorHistory === false` forces Events only and clears a pending load.
   * An Events & Edits choice does not survive. Navigation clears expansions; a later metadata read does not.
   */
  private noEditorHistory(input: HistoryModeInput, mode: HistoryViewMode, navigationChanged: boolean): HistoryStep {
    this.dropEditsChoice(input.navigationKey);
    this.clearEditsWait();
    if (!navigationChanged && mode === 'events') return { type: 'none' };
    return { type: 'apply', mode: 'events', clearExpansions: navigationChanged };
  }

  private whileEditsUnavailable(editsAttemptId: string | undefined): HistoryStep {
    if (!this.memory.awaitingEditsAttempt || editsAttemptId === undefined) return { type: 'none' };
    this.memory.awaitingEditsAttempt = false;
    return { type: 'load', attemptId: editsAttemptId };
  }

  /**
   * Default to Events & Edits only when the signed-in user's checkpoints are already available.
   * Observers start on Events only so opening History does not load the student's task.
   */
  private initialMode(editsAttemptId: string | undefined, input: HistoryModeInput): HistoryViewMode {
    if (input.observedUserId || input.observingGroup) return 'events';
    return this.canShowEventsAndEdits(editsAttemptId, input) ? 'events_and_edits' : 'events';
  }

  /** A mode picked by the user, now or earlier under the same navigation. */
  private explicitStep(next: HistoryViewMode, editsAttemptId: string | undefined, input: HistoryModeInput): HistoryStep {
    this.memory.userChoseEventsOnly = next === 'events';
    if (next === 'events' || this.canShowEventsAndEdits(editsAttemptId, input)) {
      this.memory.pendingEditsLoad = false;
      this.memory.awaitingEditsAttempt = false;
      return { type: 'apply', mode: next, clearExpansions: true };
    }
    this.memory.pendingEditsLoad = true;
    this.memory.awaitingEditsAttempt = editsAttemptId === undefined;
    return { type: 'load', attemptId: editsAttemptId };
  }

  /**
   * Checkpoints can be read now for the edits attempt.
   * Own: the signed-in user's task is loaded on that attempt with editor history.
   * Observer: the loaded task must be the observed user's (an own-token iframe does not count).
   */
  private canShowEventsAndEdits(editsAttemptId: string | undefined, input: HistoryModeInput): boolean {
    const loaded = input.loaded;
    if (!editsAttemptId || !loaded || loaded.savesEditorHistory !== true) return false;
    if (loaded.attemptId !== editsAttemptId) return false;
    if (input.observedUserId) return this.loadedTaskIsObservedUser(loaded, input.observedUserId);
    return loaded.participantId === undefined;
  }

  private view(input: HistoryModeInput, step: HistoryStep): HistoryUpdate {
    switch (step.type) {
      case 'none':
        return this.unchanged(input);
      case 'apply':
        this.loading = false;
        this.mode.set(step.mode);
        return this.update(input, step.mode, false, null, step.mode === 'events' ? 'events' : 'edits', step.clearExpansions);
      case 'load':
        this.loading = true;
        this.mode.set('events_and_edits');
        if (step.attemptId) this.memory.requestedAttemptId = step.attemptId;
        return this.update(
          input,
          'events_and_edits',
          true,
          step.attemptId ? historyTaskLoadFor(step.attemptId, input.observedUserId) : null,
          'loading',
          true,
        );
      case 'reload':
        this.loading = false;
        this.mode.set('events_and_edits');
        return this.update(input, 'events_and_edits', false, null, 'edits', false);
    }
  }

  private dropEditsChoice(navigationKey: string): void {
    if (this.choice.recall(navigationKey) === 'events_and_edits') this.choice.drop();
  }

  private clearEditsWait(): void {
    this.memory.userChoseEventsOnly = false;
    this.memory.pendingEditsLoad = false;
    this.memory.awaitingEditsAttempt = false;
    this.memory.requestedAttemptId = undefined;
  }

  private unchanged(input: HistoryModeInput): HistoryUpdate {
    return this.update(input, this.mode(), this.loading, null, 'unchanged', false);
  }

  private update(
    input: HistoryModeInput,
    mode: HistoryViewMode,
    loading: boolean,
    taskLoad: HistoryTaskLoad | null,
    rows: HistoryUpdate['rows'],
    clearExpansions: boolean,
  ): HistoryUpdate {
    return { mode, controlVisible: this.controlVisible(input), loading, taskLoad, rows, clearExpansions };
  }
}
