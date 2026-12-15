import { DestroyRef, inject, Injectable } from '@angular/core';
import { merge, Observable, of, Subject } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { GroupPermissionsService } from 'src/app/data-access/group-permissions.service';
import {
  PermissionsEditDialogParams,
} from 'src/app/items/containers/permissions-edit-dialog/permissions-edit-dialog.component';
import { ItemCorePerm } from 'src/app/items/models/item-permissions';
import { ItemViewPerm } from 'src/app/items/models/item-view-permission';
import { ItemGrantViewPerm } from 'src/app/items/models/item-grant-view-permission';
import { ItemWatchPerm } from 'src/app/items/models/item-watch-permission';
import { ItemEditPerm } from 'src/app/items/models/item-edit-permission';
import { rawGroupRoute } from 'src/app/models/routing/group-route';
import { backendInfiniteDateString } from 'src/app/utils/date';
import { mapToFetchState } from 'src/app/utils/operators/state';
import { FetchState } from 'src/app/utils/state';
import { GrantedPermission, GrantedPermissionsService } from '../../data-access/granted-permissions.service';
import { Group } from '../../models/group';
import { GrantItemGroup, groupByItem, toGrantRow } from './group-access-row';

const minimumCorePermissions: ItemCorePerm = {
  canView: ItemViewPerm.None,
  canGrantView: ItemGrantViewPerm.None,
  canWatch: ItemWatchPerm.None,
  canEdit: ItemEditPerm.None,
  isOwner: false,
};

export function hiddenItemTitle(itemId: string): string {
  return $localize`Content that you cannot view (${itemId})`;
}

/** `wholeGroup`: grants whose receiver is the group or an ancestor. `descendants`: grants whose receiver is a descendant. */
export type GrantSection = 'wholeGroup' | 'descendants';

export interface GrantLists {
  wholeGroup$: Observable<FetchState<GrantItemGroup[]>>,
  descendants$: Observable<FetchState<GrantItemGroup[]>>,
}

/** Grant rules of the group Access page. Provide it on the page component. */
@Injectable()
export class GroupAccessGrants {
  private getItemByIdService = inject(GetItemByIdService);
  private grantedPermissionsService = inject(GrantedPermissionsService);
  private groupPermissionsService = inject(GroupPermissionsService);

  private reload$ = new Subject<void>();
  private retry$: Record<GrantSection, Subject<void>> = { wholeGroup: new Subject(), descendants: new Subject() };

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.reload$.complete();
      this.retry$.wholeGroup.complete();
      this.retry$.descendants.complete();
    });
  }

  lists(group$: Observable<Pick<Group, 'id'>>): GrantLists {
    return {
      wholeGroup$: this.sectionState(group$, 'wholeGroup'),
      descendants$: this.sectionState(group$, 'descendants'),
    };
  }

  /** Reloads both lists. */
  reload(): void {
    this.reload$.next();
  }

  retry(section: GrantSection): void {
    this.retry$[section].next();
  }

  private sectionState(group$: Observable<Pick<Group, 'id'>>, section: GrantSection): Observable<FetchState<GrantItemGroup[]>> {
    return group$.pipe(
      switchMap(group => this.grantedPermissionsService.get(group.id, section === 'descendants' ? 1 : 0)),
      // the clock is read once per load so that the entry lines match the time the rows are shown
      map(grants => groupByItem(grants.map(grant => toGrantRow(grant, new Date())))),
      mapToFetchState({ resetter: merge(this.reload$, this.retry$[section]) }),
    );
  }

  /** Parameters of the permission editor for an existing grant. Loads the current user's permissions on the item when it is visible. */
  editorParams(grant: GrantedPermission): Observable<PermissionsEditDialogParams> {
    const { item } = grant;
    if (item.string === undefined) {
      // No giver permissions to load; validation limits the editor, but it must always show Can enter.
      return of(existingGrantParams(grant, minimumCorePermissions, true));
    }
    return this.getItemByIdService.get(item.id).pipe(
      map(loaded => existingGrantParams(grant, loaded.permissions, item.requiresExplicitEntry ?? false)),
    );
  }

  /** Parameters of the permission editor for a new grant given by the group to itself on the item. */
  newGrantEditorParams(group: Pick<Group, 'id' | 'name'>, itemId: string): Observable<PermissionsEditDialogParams> {
    const route = rawGroupRoute({ id: group.id, isUser: false });
    return this.getItemByIdService.get(itemId).pipe(
      map(loaded => ({
        currentUserPermissions: loaded.permissions,
        item: { id: loaded.id, requiresExplicitEntry: loaded.requiresExplicitEntry, string: { title: loaded.string.title } },
        group: route,
        permReceiverName: group.name,
        sourceGroup: route,
        permGiverName: group.name,
      })),
    );
  }

  revoke(grant: GrantedPermission): Observable<void> {
    const { item, group, sourceGroup, permissions } = grant;
    return this.groupPermissionsService.updatePermissions(sourceGroup.id, group.id, item.id, {
      ...minimumCorePermissions,
      canMakeSessionOfficial: false,
      // A far-future start disables entry; extending the end can require additional rights.
      canEnterFrom: new Date(backendInfiniteDateString),
      ...(permissions.canRequestHelpTo !== null ? { canRequestHelpTo: null } : {}),
    });
  }
}

function existingGrantParams(
  grant: GrantedPermission,
  currentUserPermissions: ItemCorePerm,
  requiresExplicitEntry: boolean,
): PermissionsEditDialogParams {
  const { item, group, sourceGroup } = grant;
  return {
    currentUserPermissions,
    item: { id: item.id, requiresExplicitEntry, string: { title: item.string ? item.string.title : hiddenItemTitle(item.id) } },
    // The granted-permissions view returns no receiver type, so the route is always a group route.
    group: rawGroupRoute({ id: group.id, isUser: false }),
    permReceiverName: group.name,
    sourceGroup: rawGroupRoute({ id: sourceGroup.id, isUser: false }),
    permGiverName: sourceGroup.name,
  };
}
