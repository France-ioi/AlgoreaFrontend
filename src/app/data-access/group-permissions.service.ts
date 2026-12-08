import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { APPCONFIG } from '../config';
import { inject } from '@angular/core';
import { assertSuccess, SimpleActionResponse } from './action-response';
import { z } from 'zod';
import { decodeSnakeCase } from '../utils/operators/decode';
import {
  itemCorePermSchema,
  itemEntryFromPermSchema,
  itemEntryUntilPermSchema,
  itemSessionPermSchema
} from '../items/models/item-permissions';

const groupPermissionsSchema = itemCorePermSchema
  .and(itemSessionPermSchema)
  .and(itemEntryFromPermSchema);

const groupPermissionsInfoSchema = z.object({
  granted: groupPermissionsSchema.and(itemEntryUntilPermSchema),
  computed: groupPermissionsSchema,
  grantedViaGroupMembership: groupPermissionsSchema,
  grantedViaItemUnlocking: groupPermissionsSchema,
  grantedViaSelf: groupPermissionsSchema,
  grantedViaOther: groupPermissionsSchema,
});

export type GroupPermissionsInfo = z.infer<typeof groupPermissionsInfoSchema>;

export type GroupPermissions = GroupPermissionsInfo['granted'];
export type GroupComputedPermissions = GroupPermissionsInfo['computed'];

type GroupPermissionChanges = Partial<GroupPermissions> & { canRequestHelpTo?: string | null };

const hasPathSchema = z.object({ hasPath: z.boolean() });

@Injectable({
  providedIn: 'root'
})
export class GroupPermissionsService {
  private http = inject(HttpClient);
  private config = inject(APPCONFIG);

  getHasPath(groupId: string, itemId: string): Observable<boolean> {
    return this.http
      .get<unknown>(`${this.config.apiUrl}/groups/${groupId}/permissions/${itemId}/has-path`)
      .pipe(decodeSnakeCase(hasPathSchema), map(r => r.hasPath));
  }

  getPermissions(sourceGroupId: string, groupId: string, itemId: string): Observable<GroupPermissionsInfo> {
    return this.http
      .get<unknown>(`${this.config.apiUrl}/groups/${sourceGroupId}/permissions/${groupId}/${itemId}`).pipe(
        decodeSnakeCase(groupPermissionsInfoSchema),
      );
  }

  updatePermissions(sourceGroupId: string, groupId: string, itemId: string,
    permissions: GroupPermissionChanges): Observable<void> {

    const body = {
      can_enter_from: permissions.canEnterFrom,
      can_enter_until: permissions.canEnterUntil,
      can_view: permissions.canView,
      can_grant_view: permissions.canGrantView,
      can_watch: permissions.canWatch,
      can_edit: permissions.canEdit,
      can_make_session_official: permissions.canMakeSessionOfficial,
      is_owner: permissions.isOwner,
      // Clearing help requires an explicit null id; omitting the field leaves the helper unchanged.
      ...(permissions.canRequestHelpTo !== undefined ? { can_request_help_to: { id: permissions.canRequestHelpTo } } : {}),
    };
    return this.http
      .put<SimpleActionResponse>(`${this.config.apiUrl}/groups/${sourceGroupId}/permissions/${groupId}/${itemId}`, body)
      .pipe(map(assertSuccess));
  }
}
