import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { AsyncPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { merge, Observable, Subject } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { Group } from '../../models/group';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { GrantedPermission, GrantedPermissionsService } from '../../data-access/granted-permissions.service';
import { FetchState } from 'src/app/utils/state';
import { mapToFetchState } from 'src/app/utils/operators/state';
import { rawGroupRoute } from 'src/app/models/routing/group-route';
import { GroupLinkPipe } from 'src/app/pipes/groupLink';
import { ItemRoutePipe } from 'src/app/pipes/itemRoute';
import { RouteUrlPipe } from 'src/app/pipes/routeUrl';
import { TimeZoneNamePipe } from 'src/app/pipes/timeZoneName';
import { ErrorComponent } from 'src/app/ui-components/error/error.component';
import { LoadingComponent } from 'src/app/ui-components/loading/loading.component';
import { ButtonIconComponent } from 'src/app/ui-components/button-icon/button-icon.component';
import { ProgressLevelComponent } from 'src/app/ui-components/progress-level/progress-level.component';
import { TooltipDirective } from 'src/app/ui-components/tooltip/tooltip.directive';
import { PathSuggestionComponent } from 'src/app/containers/path-suggestion/path-suggestion.component';
import { ShowOverlayDirective } from 'src/app/ui-components/overlay/show-overlay.directive';
import { ShowOverlayHoverTargetDirective } from 'src/app/ui-components/overlay/show-overlay-hover-target.directive';
import {
  PermissionsEditDialogComponent,
  PermissionsEditDialogParams,
} from 'src/app/items/containers/permissions-edit-dialog/permissions-edit-dialog.component';
import { ItemCorePerm } from 'src/app/items/models/item-permissions';
import { ItemViewPerm } from 'src/app/items/models/item-view-permission';
import { ItemGrantViewPerm } from 'src/app/items/models/item-grant-view-permission';
import { ItemWatchPerm } from 'src/app/items/models/item-watch-permission';
import { ItemEditPerm } from 'src/app/items/models/item-edit-permission';
import { GrantItemGroup, GrantRow, groupByItem, toGrantRow } from './group-access-row';

/** Giver permissions for content the current user cannot view: the editor then offers only what validation allows. */
const noGiverPermissions: ItemCorePerm = {
  canView: ItemViewPerm.None,
  canGrantView: ItemGrantViewPerm.None,
  canWatch: ItemWatchPerm.None,
  canEdit: ItemEditPerm.None,
  isOwner: false,
};

@Component({
  selector: 'alg-group-access',
  templateUrl: './group-access.component.html',
  styleUrl: './group-access.component.scss',
  imports: [
    LoadingComponent,
    ErrorComponent,
    RouterLink,
    AsyncPipe,
    DatePipe,
    NgTemplateOutlet,
    GroupLinkPipe,
    ItemRoutePipe,
    RouteUrlPipe,
    TimeZoneNamePipe,
    ButtonIconComponent,
    ProgressLevelComponent,
    TooltipDirective,
    PathSuggestionComponent,
    ShowOverlayDirective,
    ShowOverlayHoverTargetDirective,
  ]
})
export class GroupAccessComponent {
  private getItemByIdService = inject(GetItemByIdService);
  private grantedPermissionsService = inject(GrantedPermissionsService);
  private dialogService = inject(Dialog);
  private destroyRef = inject(DestroyRef);

  group = input.required<Group>();

  private reloadAll$ = new Subject<void>();
  private retryWholeGroup$ = new Subject<void>();
  private retryDescendants$ = new Subject<void>();
  private group$ = toObservable(this.group);

  protected readonly wholeGroupState$ = this.sectionState(0, this.retryWholeGroup$);
  protected readonly descendantsState$ = this.sectionState(1, this.retryDescendants$);

  protected readonly overlayItemId = signal<string | undefined>(undefined);
  protected readonly editError = signal(false);

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.reloadAll$.complete();
      this.retryWholeGroup$.complete();
      this.retryDescendants$.complete();
    });
  }

  private sectionState(descendants: 0 | 1, retry$: Observable<void>): Observable<FetchState<GrantItemGroup[]>> {
    return this.group$.pipe(
      switchMap(group => this.grantedPermissionsService.get(group.id, descendants)),
      // the clock is read once per load so that the entry lines match the time the rows are shown
      map(grants => groupByItem(grants.map(grant => toGrantRow(grant, new Date())))),
      mapToFetchState({ resetter: merge(this.reloadAll$, retry$) }),
    );
  }

  protected retry(descendants: boolean): void {
    (descendants ? this.retryDescendants$ : this.retryWholeGroup$).next();
  }

  protected edit(row: GrantRow): void {
    this.editError.set(false);
    const { item } = row.grant;
    if (item.string === undefined) {
      // hidden item: nothing to load, and the editor must show Can enter whatever the item requires
      this.openEditor(row, noGiverPermissions, true);
      return;
    }
    this.getItemByIdService.get(item.id).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: loaded => this.openEditor(row, loaded.permissions, item.requiresExplicitEntry ?? false),
      error: () => this.editError.set(true),
    });
  }

  private openEditor(row: GrantRow, currentUserPermissions: ItemCorePerm, requiresExplicitEntry: boolean): void {
    const { item, group, sourceGroup } = row.grant;
    const hiddenTitle = $localize`Content that you cannot view (${item.id})`;
    this.dialogService.open<boolean, PermissionsEditDialogParams>(PermissionsEditDialogComponent, {
      data: {
        currentUserPermissions,
        item: { id: item.id, requiresExplicitEntry, string: { title: item.string ? item.string.title : hiddenTitle } },
        // The granted-permissions view returns no receiver type, so the route is always a group route.
        group: rawGroupRoute({ id: group.id, isUser: false }),
        permReceiverName: group.name,
        sourceGroup: rawGroupRoute({ id: sourceGroup.id, isUser: false }),
        permGiverName: sourceGroup.name,
      },
      disableClose: true,
    }).closed.pipe(
      filter(changed => !!changed),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => this.reloadAll$.next());
  }

  protected editLabel(row: GrantRow): string {
    const { item, group } = row.grant;
    const title = item.string ? item.string.title ?? '' : $localize`Content that you cannot view (${item.id})`;
    return $localize`Edit grant on ${title} given to ${group.name}`;
  }

  protected trackItemGroup(group: GrantItemGroup): string {
    return group.itemId;
  }

  protected trackGrant(row: GrantRow): string {
    return grantKey(row.grant);
  }
}

function grantKey(g: GrantedPermission): string {
  return `${g.sourceGroup.id}/${g.group.id}/${g.item.id}`;
}
