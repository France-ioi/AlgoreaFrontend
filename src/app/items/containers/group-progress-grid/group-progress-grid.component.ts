import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, map, shareReplay, switchMap } from 'rxjs/operators';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { canCurrentUserGrantGroupAccess } from 'src/app/groups/models/group-management';
import { Group } from 'src/app/groups/models/group';
import { GetGroupChildrenService } from 'src/app/groups/data-access/get-group-children.service';
import { GetGroupDescendantsService } from 'src/app/data-access/get-group-descendants.service';
import { GetGroupProgressService } from 'src/app/data-access/get-group-progress.service';
import { ActionFeedbackService } from 'src/app/services/action-feedback.service';
import { TypeFilter } from '../../models/composition-filter';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { GetItemChildrenService } from '../../../data-access/get-item-children.service';
import { ItemData } from '../../models/item-data';
import { ProgressData, UserProgressDetailsComponent } from '../../containers/user-progress-details/user-progress-details.component';
import { DataPager } from 'src/app/utils/data-pager';
import { mapToFetchState, readyData } from 'src/app/utils/operators/state';
import { FetchState } from 'src/app/utils/state';
import { canCurrentUserGivePermToItem } from 'src/app/items/models/item-permissions';
import { itemRoute, itemRouteWith } from 'src/app/models/routing/item-route';
import { selectObservedGroupRouteAsItemRouteParameter } from 'src/app/models/routing/item-route-observation-selector';
import { Store } from '@ngrx/store';
import { ItemRouter } from 'src/app/models/routing/item-router';
import { GroupLinkPipe } from 'src/app/pipes/groupLink';
import { RouteUrlPipe } from 'src/app/pipes/routeUrl';
import { ItemRoutePipe, ItemRouteWithExtraPipe } from 'src/app/pipes/itemRoute';
import {
  PermissionsEditDialogComponent,
  PermissionsEditDialogParams,
} from '../../containers/permissions-edit-dialog/permissions-edit-dialog.component';
import { UserProgressComponent } from '../../containers/user-progress/user-progress.component';
import { ActivatedRoute, Router, RouterLink, UrlTree } from '@angular/router';
import { LoadingComponent } from 'src/app/ui-components/loading/loading.component';
import { ErrorComponent } from 'src/app/ui-components/error/error.component';
import { AsyncPipe } from '@angular/common';
import { CompositionFilterComponent } from '../../containers/composition-filter/composition-filter.component';
import { ButtonComponent } from 'src/app/ui-components/button/button.component';
import { ButtonIconComponent } from 'src/app/ui-components/button-icon/button-icon.component';
import { CdkMenu, CdkMenuTrigger } from '@angular/cdk/menu';
import { Dialog } from '@angular/cdk/dialog';
import { TooltipDirective } from 'src/app/ui-components/tooltip/tooltip.directive';
import { UserLinkWithActionsComponent } from 'src/app/ui-components/user-link-with-actions/user-link-with-actions.component';
import { typeCategoryOfItem } from 'src/app/items/models/item-type';
import { RawGroupRoute, rawGroupRoute } from 'src/app/models/routing/group-route';
import { canListGroupProgressGridChildren, getGroupProgressGridColumns } from './group-progress-grid-columns';
import { groupProgressDetailMenuPositions } from './group-progress-grid-menu-positions';
import { getRowsWithProgress } from './group-progress-grid-data';
import { APPCONFIG } from 'src/app/config';
import { GroupProgressGridCsvExportService } from './group-progress-grid-csv-export.service';
import { GroupProgressGridZipExportService } from './group-progress-grid-zip-export.service';
import {
  areGroupResultsExportNotificationsAvailable,
  canExportGroupProgressZip,
  triggerGroupProgressZipExport,
} from './group-progress-grid-zip-export.utils';
import { DataColumn, DataRow, ProgressDataDialog } from './group-progress-grid.types';
import { SelectionComponent } from 'src/app/ui-components/selection/selection.component';
import { AttemptView, attemptViewUrlParam, parseAttemptView } from '../../models/attempt-view';
import { ensureDefined } from 'src/app/utils/assert';

export type { Progress } from './group-progress-grid.types';

@Component({
  selector: 'alg-group-progress-grid',
  templateUrl: './group-progress-grid.component.html',
  styleUrl: './group-progress-grid.component.scss',
  providers: [ GroupProgressGridCsvExportService, GroupProgressGridZipExportService ],
  imports: [
    CompositionFilterComponent,
    ErrorComponent,
    LoadingComponent,
    UserProgressDetailsComponent,
    RouterLink,
    UserProgressComponent,
    AsyncPipe,
    ItemRoutePipe,
    ItemRouteWithExtraPipe,
    RouteUrlPipe,
    GroupLinkPipe,
    ButtonComponent,
    ButtonIconComponent,
    CdkMenuTrigger,
    CdkMenu,
    TooltipDirective,
    UserLinkWithActionsComponent,
    SelectionComponent,
  ]
})
export class GroupProgressGridComponent {
  private getItemChildrenService = inject(GetItemChildrenService);
  private getItemByIdService = inject(GetItemByIdService);
  private getGroupDescendantsService = inject(GetGroupDescendantsService);
  private getGroupUsersProgressService = inject(GetGroupProgressService);
  private getGroupChildrenService = inject(GetGroupChildrenService);
  private actionFeedbackService = inject(ActionFeedbackService);
  private csvExportService = inject(GroupProgressGridCsvExportService);
  private zipExportService = inject(GroupProgressGridZipExportService);
  private config = inject(APPCONFIG);
  private store = inject(Store);
  private observedGroupRouteParam = this.store.selectSignal(selectObservedGroupRouteAsItemRouteParameter);
  private itemRouter = inject(ItemRouter);
  private dialogService = inject(Dialog);
  private destroyRef = inject(DestroyRef);
  private router = inject(Router);
  private activatedRoute = inject(ActivatedRoute);

  readonly group = input.required<Group>();
  readonly itemData = input.required<ItemData>();

  defaultFilter: TypeFilter = 'Users';

  readonly currentFilter = signal<TypeFilter>(this.defaultFilter);
  readonly progressOverlay = signal<ProgressData | undefined>(undefined);
  readonly activeCell = signal<{ rowId: string, colIndex: number } | null>(null);
  readonly progressDataDialog = signal<ProgressDataDialog | undefined>(undefined);
  readonly sourceGroup = signal<RawGroupRoute | undefined>(undefined);
  private readonly isRefreshing = signal(false);

  readonly canAccess = computed(() =>
    canCurrentUserGrantGroupAccess(this.group())
    && canCurrentUserGivePermToItem(this.itemData().item)
  );

  readonly canChooseAttemptView = computed(() => this.itemData().item.allowsMultipleAttempts);
  readonly attemptViewOptions: { label: string, value: AttemptView }[] = [
    { label: $localize`All attempts (best)`, value: 'best' },
    { label: $localize`First attempt only`, value: 'first' },
  ];
  private readonly urlAttemptView = toSignal(
    this.activatedRoute.queryParamMap.pipe(map(params => parseAttemptView(params.get(attemptViewUrlParam)))),
    { initialValue: 'best' },
  );
  readonly attemptView = computed((): AttemptView => (this.canChooseAttemptView() ? this.urlAttemptView() : 'best'));
  readonly selectedAttemptViewIndex = computed(() => this.attemptViewOptions.findIndex(o => o.value === this.attemptView()));

  readonly childrenListingSkipped = computed(() => !canListGroupProgressGridChildren(this.itemData()));

  readonly isCSVDataFetching = this.csvExportService.isFetching;
  readonly isZipDataFetching = this.zipExportService.isFetching;

  readonly canExportZip = computed(() =>
    canExportGroupProgressZip(
      this.currentFilter(),
      this.group(),
      this.itemData().item,
      areGroupResultsExportNotificationsAvailable(this.config),
    ),
  );

  private readonly refresh$ = new Subject<void>();
  // columns containing results, including the first "chapter summary" one
  readonly columns$: Observable<FetchState<DataColumn[]>> = toObservable(this.itemData).pipe(
    // the filter and group are read when the columns are fetched (also on refresh), as they define the progress call
    switchMap(itemData => getGroupProgressGridColumns(
      { itemChildren: this.getItemChildrenService, itemById: this.getItemByIdService, groupProgress: this.getGroupUsersProgressService },
      itemData,
      {
        groupId: this.group().id,
        filter: this.currentFilter(),
        pageSize: this.pageSizesForFilter(this.currentFilter()).default,
        attemptView: this.attemptView(),
      },
    )),
    mapToFetchState({ resetter: this.refresh$ }),
    shareReplay(1),
  );

  private pageSizesForFilter(filter: TypeFilter): { default: number, max: number } {
    return this.getGroupUsersProgressService.pageSizes[filter.toLowerCase() as Lowercase<TypeFilter>];
  }

  readonly datapager = new DataPager<DataRow>({
    pageSize: this.pageSizesForFilter(this.defaultFilter).default,
    maxPageSize: this.pageSizesForFilter(this.defaultFilter).max,
    fetch: (pageSize, latestRow?: DataRow): Observable<DataRow[]> => {
      const group = this.group();
      const itemData = this.itemData();
      return getRowsWithProgress(
        this.getGroupDescendantsService,
        this.getGroupChildrenService,
        this.getGroupUsersProgressService,
        this.columns$.pipe(readyData()),
        {
          groupId: group.id,
          itemId: itemData.item.id,
          filter: this.currentFilter(),
          fromId: latestRow?.id,
          pageSize,
          attemptView: this.attemptView(),
        },
      );
    },
    onLoadMoreError: (): void => {
      this.actionFeedbackService.error($localize`Could not load more results, are you connected to the internet?`);
    },
  });

  rows$ = this.datapager.list$;

  readonly progressDetailMenuPositions = groupProgressDetailMenuPositions;

  constructor() {
    combineLatest([
      toObservable(this.group),
      toObservable(this.itemData),
      toObservable(this.attemptView),
    ]).pipe(takeUntilDestroyed())
      .subscribe(([ group ]) => {
        this.fetchRows();
        this.sourceGroup.set(rawGroupRoute(group));
      });

    this.rows$.pipe(
      filter(() => this.isRefreshing()),
      filter(state => state.isReady || state.isError),
      takeUntilDestroyed(),
    ).subscribe(state => {
      this.isRefreshing.set(false);
      if (state.isReady) {
        this.actionFeedbackService.success($localize`Data refreshed successfully`);
      }
    });

    this.destroyRef.onDestroy(() => this.refresh$.complete());
  }

  showProgressDetail(row: DataRow, col: DataColumn, colIndex: number): void {
    const progress = row.data[colIndex];
    if (!progress) throw new Error('Unexpected: progress data is missing');
    this.activeCell.set({ rowId: row.id, colIndex });
    const itemData = this.itemData();
    const group = this.group();
    const attemptId = itemData.currentResult?.attemptId;
    this.progressOverlay.set({
      progress,
      colItem: {
        type: col.type,
        // without an attempt, there is nothing to build the answer/history links from
        fullRoute: attemptId ? itemRoute(
          typeCategoryOfItem(col),
          col.id,
          {
            path: [ ...itemData.route.path, ...(col.id !== itemData.route.id ? [ itemData.route.id ] : []) ],
            ...col.id === itemData.route.id ? {
              attemptId,
            } : {
              parentAttemptId: attemptId,
            },
            ...this.observedGroupRouteParam(),
          }
        ) : undefined,
        permissions: col.permissions,
      },
      rowGroup: {
        id: row.id,
        isUser: this.currentFilter() === 'Users',
      },
      attemptView: this.attemptView(),
    });
    this.progressDataDialog.set({
      item: {
        id: col.id,
        requiresExplicitEntry: col.requiresExplicitEntry,
        string: {
          title: col.title,
        },
      },
      group: rawGroupRoute({ id: row.id, isUser: this.currentFilter() === 'Users' }),
      groupName: row.header,
      sourceGroupName: group.name,
    });
  }

  hideProgressDetail(): void {
    this.progressOverlay.set(undefined);
    this.activeCell.set(null);
  }

  fetchRows(): void {
    this.datapager.reset();
    this.refresh$.next(); // refreshes the columns.
    this.fetchMoreRows();
  }

  onFilterChange(typeFilter: TypeFilter): void {
    if (typeFilter !== this.currentFilter()) {
      this.currentFilter.set(typeFilter);
      const sizes = this.pageSizesForFilter(typeFilter);
      this.datapager.setPageSize(sizes.default, sizes.max);
      this.fetchRows();
    }
  }

  onAttemptViewChange(index: number): void {
    const attemptView = ensureDefined(this.attemptViewOptions[index]).value;
    void this.router.navigate([], {
      relativeTo: this.activatedRoute,
      // the best view is the default one, so it is kept out of the URL
      queryParams: { [attemptViewUrlParam]: attemptView === 'first' ? attemptView : null },
      queryParamsHandling: 'merge',
    });
  }

  refreshRows(): void {
    this.isRefreshing.set(true);
    this.datapager.refresh();
    this.refresh$.next();
  }

  fetchMoreRows(): void {
    this.datapager.load();
  }

  onAccessPermissions(): void {
    this.hideProgressDetail();
    const progressDataDialog = this.progressDataDialog();
    if (!progressDataDialog) throw new Error('Unexpected: progress data dialog');
    const sourceGroup = this.sourceGroup();
    if (!sourceGroup) throw new Error('Unexpected: missed source group');
    this.dialogService.open<boolean, PermissionsEditDialogParams>(PermissionsEditDialogComponent, {
      data: {
        currentUserPermissions: this.itemData().item.permissions,
        item: progressDataDialog.item,
        group: progressDataDialog.group,
        sourceGroup,
        permReceiverName: progressDataDialog.groupName,
        permGiverName: progressDataDialog.sourceGroupName,
      },
      disableClose: true,
    }).closed.pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => {
      this.progressDataDialog.set(undefined);
    });
  }

  getObserveLink(row: DataRow): UrlTree | undefined {
    if (!row.user) return undefined;
    return this.itemRouter.url(itemRouteWith(this.itemData().route, { observedGroup: { id: row.id, isUser: true } }));
  }

  onCSVExport(): void {
    const group = this.group();
    const itemData = this.itemData();
    this.csvExportService.export(group.id, itemData.item.id, this.currentFilter(), this.attemptView());
  }

  onZipExport(): void {
    triggerGroupProgressZipExport(this.zipExportService, this.group().id, this.itemData().item.id, this.attemptView());
  }
}
