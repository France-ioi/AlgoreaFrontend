import { Component, DestroyRef, inject, input, signal, viewChild } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { AsyncPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize, merge, Observable, Subject } from 'rxjs';
import { filter, map, switchMap } from 'rxjs/operators';
import { Group } from '../../models/group';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { GroupPermissionsService } from 'src/app/data-access/group-permissions.service';
import { GrantedPermission, GrantedPermissionsService } from '../../data-access/granted-permissions.service';
import { ActionFeedbackService } from 'src/app/services/action-feedback.service';
import { ConfirmationModalService } from 'src/app/services/confirmation-modal.service';
import { CurrentContentService } from 'src/app/services/current-content.service';
import { backendInfiniteDateString } from 'src/app/utils/date';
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
import { ItemFound } from 'src/app/data-access/search-item.service';
import { ItemType } from 'src/app/items/models/item-type';
import { GrantItemGroup, GrantRow, groupByItem, toGrantRow } from './group-access-row';
import { GroupAccessContentPickerComponent } from './group-access-content-picker.component';

const minimumCorePermissions: ItemCorePerm = {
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
    GroupAccessContentPickerComponent,
  ]
})
export class GroupAccessComponent {
  private getItemByIdService = inject(GetItemByIdService);
  private grantedPermissionsService = inject(GrantedPermissionsService);
  private groupPermissionsService = inject(GroupPermissionsService);
  private dialogService = inject(Dialog);
  private confirmationModalService = inject(ConfirmationModalService);
  private actionFeedbackService = inject(ActionFeedbackService);
  private currentContentService = inject(CurrentContentService);
  private destroyRef = inject(DestroyRef);

  group = input.required<Group>();

  private reloadAll$ = new Subject<void>();
  private retryWholeGroup$ = new Subject<void>();
  private retryDescendants$ = new Subject<void>();
  private group$ = toObservable(this.group);

  protected readonly wholeGroupState$ = this.sectionState(0, this.retryWholeGroup$);
  protected readonly descendantsState$ = this.sectionState(1, this.retryDescendants$);

  private readonly contentPicker = viewChild(GroupAccessContentPickerComponent);

  protected readonly overlayItemId = signal<string | undefined>(undefined);
  protected readonly editError = signal(false);
  protected readonly revoking = signal(false);
  private readonly selectingItem = signal(false);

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
      // No giver permissions to load; validation limits the editor, but it must always show Can enter.
      this.openEditor(this.editorParams(row, minimumCorePermissions, true));
      return;
    }
    this.getItemByIdService.get(item.id).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: loaded => this.openEditor(this.editorParams(row, loaded.permissions, item.requiresExplicitEntry ?? false)),
      error: () => this.editError.set(true),
    });
  }

  protected setPermissions(item: ItemFound<ItemType>): void {
    if (this.selectingItem()) return;
    this.selectingItem.set(true);
    this.editError.set(false);
    const group = this.group();
    this.getItemByIdService.get(item.id).pipe(
      finalize(() => this.selectingItem.set(false)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: loaded => {
        const route = rawGroupRoute({ id: group.id, isUser: false });
        this.openEditor({
          currentUserPermissions: loaded.permissions,
          item: {
            id: loaded.id,
            requiresExplicitEntry: loaded.requiresExplicitEntry,
            string: { title: loaded.string.title },
          },
          group: route,
          permReceiverName: group.name,
          sourceGroup: route,
          permGiverName: group.name,
        }, () => this.contentPicker()?.clear());
      },
      error: () => this.editError.set(true),
    });
  }

  private editorParams(
    row: GrantRow,
    currentUserPermissions: ItemCorePerm,
    requiresExplicitEntry: boolean,
  ): PermissionsEditDialogParams {
    const { item, group, sourceGroup } = row.grant;
    const hiddenTitle = $localize`Content that you cannot view (${item.id})`;
    return {
      currentUserPermissions,
      item: { id: item.id, requiresExplicitEntry, string: { title: item.string ? item.string.title : hiddenTitle } },
      // The granted-permissions view returns no receiver type, so the route is always a group route.
      group: rawGroupRoute({ id: group.id, isUser: false }),
      permReceiverName: group.name,
      sourceGroup: rawGroupRoute({ id: sourceGroup.id, isUser: false }),
      permGiverName: sourceGroup.name,
    };
  }

  private openEditor(data: PermissionsEditDialogParams, onSaved?: () => void): void {
    this.dialogService.open<boolean, PermissionsEditDialogParams>(PermissionsEditDialogComponent, {
      data,
      disableClose: true,
    }).closed.pipe(
      filter(changed => !!changed),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => {
      onSaved?.();
      this.reloadAll$.next();
    });
  }

  protected editLabel(row: GrantRow): string {
    const { item, group } = row.grant;
    const title = item.string ? item.string.title ?? '' : $localize`Content that you cannot view (${item.id})`;
    return $localize`Edit grant on ${title} given to ${group.name}`;
  }

  protected revoke(row: GrantRow): void {
    if (this.revoking()) return;

    const { item, group, sourceGroup, permissions } = row.grant;
    const title = this.revokeItemTitle(item);
    const confirmTitle = $localize`Revoke grant`;
    this.confirmationModalService.open({
      title: confirmTitle,
      message: $localize`Are you sure you want to revoke the grant on ${title} given to ${group.name} by ${sourceGroup.name}?`,
      acceptButtonCaption: confirmTitle,
      acceptButtonStyleClass: 'danger',
      rejectButtonCaption: $localize`Cancel`,
    }, { ariaLabel: confirmTitle }).pipe(
      filter(confirmed => confirmed === true),
      switchMap(() => {
        this.revoking.set(true);
        return this.groupPermissionsService.updatePermissions(sourceGroup.id, group.id, item.id, {
          ...minimumCorePermissions,
          canMakeSessionOfficial: false,
          // A far-future start disables entry; extending the end can require additional rights.
          canEnterFrom: new Date(backendInfiniteDateString),
          ...(permissions.canRequestHelpTo !== null ? { canRequestHelpTo: null } : {}),
        });
      }),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.revoking.set(false)),
    ).subscribe({
      next: () => {
        this.actionFeedbackService.success($localize`Grant successfully revoked.`);
        this.currentContentService.forceNavMenuReload();
        this.reloadAll$.next();
      },
      error: () => {
        this.actionFeedbackService.error($localize`The grant could not be revoked.`);
        this.reloadAll$.next();
      },
    });
  }

  protected revokeLabel(row: GrantRow): string {
    const { item, group, sourceGroup } = row.grant;
    const title = this.revokeItemTitle(item);
    return $localize`Revoke grant on ${title} given to ${group.name} by ${sourceGroup.name}`;
  }

  private revokeItemTitle(item: GrantedPermission['item']): string {
    if (!item.string) return $localize`Content that you cannot view (${item.id})`;
    return item.string.title || $localize`Content (${item.id})`;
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
