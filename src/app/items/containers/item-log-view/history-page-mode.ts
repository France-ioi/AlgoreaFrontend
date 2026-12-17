import { computed, effect, Signal, untracked, WritableSignal } from '@angular/core';
import { isUser, RawGroupRoute } from 'src/app/models/routing/group-route';
import { ItemData } from '../../models/item-data';
import { canCurrentUserWatchAnswers } from 'src/app/items/models/item-watch-permission';
import { LoadedItemTask } from '../../services/item-loaded-task-registry';
import { HistoryModeChoice } from '../../services/history-mode-choice';
import { HistoryTaskLoad } from '../../services/history-task-load.request';
import { FetchState } from 'src/app/utils/state';
import { HistoryListRow } from './history-list-merge';
import { HistoryMode, HistoryModeInput, HistoryUpdate } from './history-mode';
import { HistoryViewMode, newestActivityLogAttemptId } from './history-view-mode';

/** What the History page does with its row list after HistoryMode decides. */
export interface HistoryListActions {
  clearExpansions: () => void,
  resetRows: () => void,
  showEditsLoading: () => void,
  reloadEdits: () => void,
  requestTaskLoad: (load: HistoryTaskLoad) => void,
}

/**
 * Connects HistoryMode to the History page.
 * The page keeps the segment control, the row list, and the captions; this applies the mode decision to that list.
 */
export class HistoryPageMode {
  readonly mode: WritableSignal<HistoryViewMode>;
  readonly editsAttemptId: Signal<string | undefined>;
  readonly showModeSelection: Signal<boolean>;
  /** Observed user, or null for own History and for a group. The item route wins over the fetched route. */
  readonly observedUserId = computed((): string | null => {
    const fromItem = this.itemData().route.observedGroup;
    if (fromItem?.isUser) return fromItem.id;
    const route = this.observedGroupRoute();
    return route && isUser(route) ? route.id : null;
  });

  private readonly history: HistoryMode;
  private readonly observingGroup = computed(() => {
    const observed = this.itemData().route.observedGroup ?? this.observedGroupRoute();
    return !!observed && !isUser(observed);
  });
  /** Stable projections so a new itemData object with the same facts does not reload Events & Edits. */
  private readonly itemType = computed(() => this.itemData().item.type);
  private readonly urlAttemptId = computed(() => this.itemData().route.attemptId);
  private readonly canWatchAnswers = computed(() => canCurrentUserWatchAnswers(this.itemData().item));
  private readonly newestLogAttemptId = computed((): string | undefined => {
    const observedUserId = this.observedUserId();
    // Own History uses the URL attempt. An observer whose task is already loaded uses that task's
    // attempt. Reading the activity log in either case re-enters the mode machine when the log
    // arrives: own History would reload Events & Edits, and an observer who opened on Events only
    // would switch to Events & Edits.
    if (observedUserId === null) return undefined;
    if (this.history.loadedTaskIsObservedUser(this.loaded(), observedUserId)) return undefined;
    return newestActivityLogAttemptId(this.eventsList().data ?? []);
  });

  constructor(
    choice: HistoryModeChoice,
    private readonly itemData: Signal<ItemData>,
    private readonly navigationKey: Signal<string>,
    private readonly loaded: Signal<LoadedItemTask | null>,
    private readonly observedGroupRoute: Signal<RawGroupRoute | null>,
    private readonly eventsList: Signal<FetchState<HistoryListRow[]>>,
    private readonly actions: HistoryListActions,
  ) {
    this.history = new HistoryMode(choice);
    this.mode = this.history.mode;
    this.editsAttemptId = computed(() => this.history.editsAttemptId(this.input()));
    this.showModeSelection = computed(() => this.history.controlVisible(this.input()));
    effect(() => {
      // Permission is read only inside input(), so a watch-permission change does not reload the list.
      this.itemType();
      this.navigationKey();
      this.urlAttemptId();
      this.loaded();
      this.observedUserId();
      this.observingGroup();
      this.newestLogAttemptId();
      untracked(() => this.apply(this.history.follow(this.input())));
    });
  }

  choose(next: HistoryViewMode): void {
    this.apply(this.history.choose(next, this.input()));
  }

  private input(): HistoryModeInput {
    return {
      itemType: this.itemType(),
      navigationKey: this.navigationKey(),
      urlAttemptId: this.urlAttemptId(),
      loaded: this.loaded(),
      observedUserId: this.observedUserId(),
      observingGroup: this.observingGroup(),
      canWatchAnswers: this.canWatchAnswers(),
      newestLogAttemptId: this.newestLogAttemptId(),
    };
  }

  private apply(update: HistoryUpdate): void {
    if (update.clearExpansions) this.actions.clearExpansions();
    switch (update.rows) {
      case 'events':
        this.actions.resetRows();
        break;
      case 'loading':
        this.actions.showEditsLoading();
        break;
      case 'edits':
        this.actions.reloadEdits();
        break;
      case 'unchanged':
        break;
    }
    if (update.taskLoad) this.actions.requestTaskLoad(update.taskLoad);
  }
}
