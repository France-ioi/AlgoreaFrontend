import { Component, computed, DestroyRef, input, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ItemData } from '../../models/item-data';
import { ActivityLogs, ActivityLogService } from 'src/app/data-access/activity-log.service';
import { combineLatest, Observable, of } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { UserSessionService } from 'src/app/services/user-session.service';
import { DataPager } from 'src/app/utils/data-pager';
import { ActionFeedbackService } from 'src/app/services/action-feedback.service';
import { LogActionDisplayPipe } from 'src/app/pipes/logActionDisplay';
import { UserLinkWithActionsComponent } from 'src/app/ui-components/user-link-with-actions/user-link-with-actions.component';
import { RouteUrlPipe } from 'src/app/pipes/routeUrl';
import { ItemRoutePipe, ItemRouteWithExtraPipe } from 'src/app/pipes/itemRoute';
import { ScoreRingComponent } from 'src/app/ui-components/score-ring/score-ring.component';
import { Router, RouterLink, UrlTree } from '@angular/router';
import { ErrorComponent } from 'src/app/ui-components/error/error.component';
import { LoadingComponent } from 'src/app/ui-components/loading/loading.component';
import { AsyncPipe } from '@angular/common';
import { RelativeTimeComponent } from '../../../ui-components/relative-time/relative-time.component';
import { Store } from '@ngrx/store';
import { fromObservation } from 'src/app/store/observation';
import { isUser } from 'src/app/models/routing/group-route';
import { ItemRouter } from 'src/app/models/routing/item-router';
import { itemRouteWith } from 'src/app/models/routing/item-route';
import { activityRowMark } from 'src/app/pipes/activityRowMark';
import { ButtonComponent } from 'src/app/ui-components/button/button.component';
import { BackLinkBarComponent } from 'src/app/ui-components/back-link-bar/back-link-bar.component';
import { fromItemContent } from 'src/app/items/store';
import {
  CdkCell, CdkCellDef, CdkColumnDef, CdkHeaderCell, CdkHeaderCellDef,
  CdkHeaderRow, CdkHeaderRowDef, CdkNoDataRow, CdkRow, CdkRowDef, CdkTable,
} from '@angular/cdk/table';
import { SelectionComponent } from 'src/app/ui-components/selection/selection.component';
import { ItemLoadedTaskRegistry } from '../../services/item-loaded-task-registry';
import { FetchState, fetchingState, mapStateData } from 'src/app/utils/state';
import { HistoryListRow, activityLogsToEventRows } from './history-list-merge';
import { HistoryDisplayRow } from './history-list-edits';
import { HistoryPageMode } from './history-page-mode';
import { fetchAllActivityLog } from './history-edits-load';
import { historyEditsPageSize } from './history-edits-pager';
import { HistoryLogColumn, historyLogColumns } from './history-log-columns';
import { attemptNumberForLabel, historyModeOptions } from './history-view-mode';
import { HistoryTaskLoad, HistoryTaskLoadRequest } from '../../services/history-task-load.request';
import { HistoryModeChoice } from '../../services/history-mode-choice';
import { HistoryList } from './history-list';

@Component({
  selector: 'alg-item-log-view',
  templateUrl: './item-log-view.component.html',
  styleUrl: './item-log-view.component.scss',
  providers: [ HistoryList ],
  imports: [
    LoadingComponent, ErrorComponent, RouterLink, ScoreRingComponent, AsyncPipe,
    ItemRoutePipe, ItemRouteWithExtraPipe, RouteUrlPipe, UserLinkWithActionsComponent,
    LogActionDisplayPipe, RelativeTimeComponent, ButtonComponent,
    BackLinkBarComponent, SelectionComponent, CdkTable, CdkColumnDef, CdkHeaderCell,
    CdkHeaderCellDef, CdkCellDef, CdkCell, CdkHeaderRow, CdkHeaderRowDef, CdkRow, CdkRowDef, CdkNoDataRow,
  ]
})
export class ItemLogViewComponent {
  private store = inject(Store);
  private activityLogService = inject(ActivityLogService);
  private sessionService = inject(UserSessionService);
  private actionFeedback = inject(ActionFeedbackService);
  private router = inject(Router);
  private itemRouter = inject(ItemRouter);
  private loadedTaskRegistry = inject(ItemLoadedTaskRegistry, { optional: true });
  private historyTaskLoad = inject(HistoryTaskLoadRequest, { optional: true });
  private modeChoice = inject(HistoryModeChoice, { optional: true }) ?? new HistoryModeChoice();
  private destroyRef = inject(DestroyRef);
  readonly history = inject(HistoryList);

  itemData = input.required<ItemData>();

  observedGroupId$ = this.store.select(fromObservation.selectObservedGroupId);
  isObserving$ = this.store.select(fromObservation.selectIsObserving);
  private readonly isObserving = this.store.selectSignal(fromObservation.selectIsObserving);
  observedGroupRoute = this.store.selectSignal(fromObservation.selectObservedGroupRoute);
  readonly backLink = this.store.selectSignal(fromItemContent.selectBackLink);
  readonly observedGroupInfo = this.store.selectSignal(fromObservation.selectObservedGroupInfo);

  readonly backLinkHeading = computed(() => {
    const obs = this.observedGroupInfo();
    if (!obs) return '';
    return isUser(obs.route)
      ? $localize`You are now on the history page of user ${obs.name}.`
      : $localize`You are now on the history page of group ${obs.name}.`;
  });

  private readonly loadedTask$ = this.loadedTaskRegistry?.snapshot$ ?? of(null);
  readonly loadedTask = toSignal(this.loadedTask$, { initialValue: null });

  private readonly navigationKey = computed(() => {
    const data = this.itemData();
    const observed = this.observedGroupRoute();
    return [ data.item.id, data.route.attemptId ?? '', this.isObserving() ? '1' : '0', observed?.id ?? '' ].join('|');
  });

  datapager = new DataPager({
    fetch: (pageSize, latestRow?: ActivityLogs[number]): Observable<ActivityLogs> =>
      fetchAllActivityLog(
        this.activityLogService,
        this.itemData().item.id,
        this.store.select(fromObservation.selectObservedGroupId),
        pageSize,
        latestRow,
      ),
    pageSize: historyEditsPageSize,
    onLoadMoreError: (): void => {
      this.actionFeedbackError();
    },
  });

  private readonly item$ = toObservable(this.itemData).pipe(map(itemData => itemData.item));
  private readonly eventsListState = toSignal(
    combineLatest([ this.datapager.list$, this.sessionService.userProfile$ ]).pipe(
      map(([ fetchData, profile ]) => mapStateData(fetchData, logs => activityLogsToEventRows(logs, profile.groupId))),
    ),
    { initialValue: fetchingState<HistoryListRow[]>() },
  );

  private readonly pageMode = new HistoryPageMode(
    this.modeChoice,
    this.itemData,
    this.navigationKey,
    this.loadedTask,
    this.observedGroupRoute,
    this.eventsListState,
    {
      clearExpansions: (): void => this.history.clearExpansions(),
      resetRows: (): void => this.resetRows(),
      showEditsLoading: (): void => this.history.showLoading(),
      reloadEdits: (): void => this.history.reload(),
      requestTaskLoad: (load: HistoryTaskLoad): void => this.requestTaskLoad(load),
    },
  );
  readonly mode = this.pageMode.mode;
  readonly editsAttemptId = this.pageMode.editsAttemptId;
  readonly showModeSelection = this.pageMode.showModeSelection;

  readonly modeOptions = computed(() =>
    historyModeOptions(attemptNumberForLabel(this.itemData().results, this.editsAttemptId()))
  );
  readonly selectedModeIndex = computed(() =>
    Math.max(this.modeOptions().findIndex(option => option.value === this.mode()), 0)
  );

  readonly listState = computed((): FetchState<HistoryListRow[]> => {
    if (this.mode() === 'events_and_edits') return this.history.state();
    return this.eventsListState();
  });

  readonly displayedRows = computed((): HistoryDisplayRow[] => {
    if (this.mode() !== 'events_and_edits') return this.eventsListState().data ?? [];
    return this.history.rows();
  });

  readonly columns$ = combineLatest([
    this.item$.pipe(distinctUntilChanged()),
    this.store.select(fromObservation.selectObservedGroupRoute),
  ]).pipe(map(([ item, observedGroupRoute ]) => historyLogColumns(item.type, observedGroupRoute)));
  columns = toSignal(this.columns$, { initialValue: [] as HistoryLogColumn[] });
  displayedColumns = computed(() => {
    const fields = this.columns().map(column => column.field);
    return this.mode() === 'events_and_edits' ? [ 'edits', ...fields ] : fields;
  });

  constructor() {
    this.history.connect({
      itemData: this.itemData,
      mode: this.mode,
      editsAttemptId: this.editsAttemptId,
      observedUserId: this.pageMode.observedUserId,
    });
    this.destroyRef.onDestroy(() => {
      this.store.dispatch(fromItemContent.backLinkActions.clear());
    });
  }

  refresh(): void {
    if (this.mode() === 'events_and_edits') this.history.refresh();
    else {
      this.history.clearExpansions();
      this.resetRows();
    }
  }

  onModeChange(index: number): void {
    const option = this.modeOptions()[index];
    if (!option) return;
    this.pageMode.choose(option.value);
  }

  resetRows(): void {
    this.datapager.reset();
  }

  fetchMoreRows(): void {
    if (this.mode() !== 'events_and_edits') {
      this.datapager.load();
      return;
    }
    this.history.loadMore();
  }

  onViewAnswer(): void {
    this.store.dispatch(fromItemContent.sourcePageActions.registerBackLink({
      backLink: { url: this.router.url, label: $localize`Back to the history page` },
    }));
  }

  onBackLinkClick(url: string): void {
    void this.router.navigateByUrl(url);
  }

  getObserveLink(user: { id: string }): UrlTree | undefined {
    return this.itemRouter.url(itemRouteWith(this.itemData().route, { observedGroup: { id: user.id, isUser: true } }));
  }

  readonly activityRowMark = activityRowMark;

  private actionFeedbackError(): void {
    this.actionFeedback.error($localize`Could not load more logs, are you connected to the internet?`);
  }

  /**
   * Ask the item host to mount the attempt while History stays open.
   * When observing a user, load their attempt read-only. Aligns the URL attempt when it differs.
   */
  private requestTaskLoad(load: HistoryTaskLoad): void {
    if (this.itemData().route.attemptId !== load.attemptId) {
      this.itemRouter.navigateTo(itemRouteWith(this.itemData().route, { attemptId: load.attemptId }), {
        page: [ 'history' ],
        useCurrentObservation: true,
      });
    }
    this.historyTaskLoad?.request(load);
  }
}
