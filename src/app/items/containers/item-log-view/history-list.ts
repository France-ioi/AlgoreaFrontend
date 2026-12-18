import { computed, DestroyRef, inject, Injectable, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { of, Subject } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ActivityLogService } from 'src/app/data-access/activity-log.service';
import { isUser } from 'src/app/models/routing/group-route';
import { ActionFeedbackService } from 'src/app/services/action-feedback.service';
import { UserSessionService } from 'src/app/services/user-session.service';
import { fromObservation } from 'src/app/store/observation';
import { FetchState, fetchingState } from 'src/app/utils/state';
import { ItemData } from '../../models/item-data';
import { TaskHistoryElement } from '../../api/types';
import { HistoryElementOpener } from '../../services/history-element-opener';
import { ItemLoadedTaskRegistry } from '../../services/item-loaded-task-registry';
import { checkpointCaption as checkpointCaptionOf, editCaption as editCaptionOf, HistoryRowCaption } from './history-checkpoint-caption';
import { HistoryCheckpointExpansion } from './history-checkpoint-expansion';
import { fetchAttemptActivityLog$ } from './history-edits-load';
import { HistoryEditsFacade } from './history-edits-facade';
import { editSpanLine, EditSpanMark, HistoryDisplayRow, insertExpandedEdits } from './history-list-edits';
import { HistoryListCheckpointRow, HistoryListRow } from './history-list-merge';
import { HistoryViewMode } from './history-view-mode';

/** Signals the History page still owns and passes into the list. */
export interface HistoryListInput {
  itemData: Signal<ItemData>,
  mode: Signal<HistoryViewMode>,
  editsAttemptId: Signal<string | undefined>,
}

/**
 * Events & Edits for one History page: rows, open checkpoint spans, captions, the span line,
 * Load more, and the Show / Restore label. `open` delegates to the item-host opener.
 */
@Injectable()
export class HistoryList {
  private activityLog = inject(ActivityLogService);
  private session = inject(UserSessionService);
  private actionFeedback = inject(ActionFeedbackService);
  private store = inject(Store);
  private destroyRef = inject(DestroyRef);
  private registry = inject(ItemLoadedTaskRegistry, { optional: true });
  private opener = inject(HistoryElementOpener, { optional: true });

  private readonly loadedTask = toSignal(this.registry?.snapshot$ ?? of(null), { initialValue: null });
  private readonly observedGroupRoute = this.store.selectSignal(fromObservation.selectObservedGroupRoute);
  private readonly observedGroupId$ = this.store.select(fromObservation.selectObservedGroupId);

  private readonly expansion = new HistoryCheckpointExpansion();
  private readonly editsReload$ = new Subject<void>();
  private facade!: HistoryEditsFacade;
  private input: HistoryListInput | null = null;

  readonly state = signal<FetchState<HistoryListRow[]>>(fetchingState());
  readonly canLoadMore = signal(false);
  /** Show when the loaded task is read-only, Restore when it is editable. */
  readonly opensReadOnly = computed(() => this.loadedTask()?.readOnly === true);
  readonly rows = computed((): HistoryDisplayRow[] => {
    const data = this.state().data;
    if (!data) return [];
    return insertExpandedEdits(data, this.expansion.expandedEdits());
  });
  readonly spanMarks = computed((): EditSpanMark[] => editSpanLine(this.rows()));

  constructor() {
    this.facade = new HistoryEditsFacade(
      state => this.state.set(state),
      canLoadMore => this.canLoadMore.set(canLoadMore),
      () => this.actionFeedback.error($localize`Could not load more logs, are you connected to the internet?`),
      this.session.userProfile$.pipe(map(profile => profile.groupId)),
      (attemptId, latest) => fetchAttemptActivityLog$(
        this.activityLog,
        this.input?.itemData().item.id ?? '',
        attemptId,
        this.observedGroupId$,
        latest,
      ),
    );

    this.destroyRef.onDestroy(() => {
      this.facade.destroy();
      this.editsReload$.complete();
    });

    this.editsReload$.pipe(
      switchMap(() => {
        const loaded = this.loadedTask();
        const previous = this.state().data;
        this.state.set(fetchingState(previous));
        return this.facade.reload(
          loaded?.task,
          this.input?.editsAttemptId(),
          loaded?.savesEditorHistory,
          loaded?.attemptId,
        );
      }),
      takeUntilDestroyed(),
    ).subscribe(state => this.state.set(state));
  }

  connect(input: HistoryListInput): void {
    this.input = input;
  }

  actionLabel(): string {
    return this.opensReadOnly() ? $localize`Show` : $localize`Restore`;
  }

  checkpointCaption(row: HistoryListCheckpointRow): HistoryRowCaption {
    return checkpointCaptionOf(row, this.expansion.isExpanded(row.checkpoint.id));
  }

  editCaption(element: TaskHistoryElement): HistoryRowCaption {
    return editCaptionOf(element);
  }

  isExpanded(checkpointId: number): boolean {
    return this.expansion.isExpanded(checkpointId);
  }

  toggleLabel(row: HistoryListRow & { kind: 'checkpoint' }): string {
    return this.expansion.toggleLabel(row);
  }

  loadingCheckpointId(): number | null {
    return this.expansion.loadingCheckpointId();
  }

  clearExpansions(): void {
    this.expansion.clear();
  }

  showLoading(): void {
    this.state.set(fetchingState());
  }

  reload(): void {
    if (this.input?.mode() !== 'events_and_edits') return;
    this.editsReload$.next();
  }

  refresh(): void {
    this.clearExpansions();
    this.reload();
  }

  loadMore(): void {
    if (this.input?.mode() !== 'events_and_edits') return;
    const loaded = this.loadedTask();
    this.facade.loadMore(this.state().isFetching, this.state().data, loaded?.task, this.input.editsAttemptId());
  }

  toggle(row: HistoryListRow & { kind: 'checkpoint' }): void {
    this.expansion.toggle(
      row,
      this.loadedTask()?.task,
      this.state().data,
      this.destroyRef,
      () => this.actionFeedback.error($localize`Could not load edits. Are you connected to the internet?`),
    );
  }

  open(elementId: number): void {
    const attemptId = this.input?.editsAttemptId();
    const data = this.input?.itemData();
    if (!attemptId || !data) return;
    this.opener?.open({
      elementId,
      attemptId,
      route: data.route,
      observedUserId: this.observedUserId(),
    });
  }

  /** Item route wins over the store. Null on own History and when observing a group. */
  private observedUserId(): string | null {
    const fromItem = this.input?.itemData().route.observedGroup;
    if (fromItem?.isUser) return fromItem.id;
    const route = this.observedGroupRoute();
    return route && isUser(route) ? route.id : null;
  }
}
