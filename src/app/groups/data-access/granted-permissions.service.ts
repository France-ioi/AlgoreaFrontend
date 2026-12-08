import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { z } from 'zod';
import { decodeSnakeCase } from '../../utils/operators/decode';
import { APPCONFIG } from '../../config';
import { inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { itemCorePermSchema, itemEntryTimePermSchema, itemSessionPermSchema } from 'src/app/items/models/item-permissions';

const helpTargetSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
});

const grantedPermissionSchema = z.object({
  sourceGroup: z.object({
    id: z.string(),
    name: z.string(),
    currentUserCanGrantGroupAccess: z.boolean(),
  }),
  // id and name only: this view does not return a group type
  group: z.object({
    id: z.string(),
    name: z.string(),
  }),
  item: z.object({
    id: z.string(),
    type: z.enum([ 'Chapter', 'Task', 'Skill' ]),
    // `requiresExplicitEntry` and `string` are absent when the current user cannot view the item
    requiresExplicitEntry: z.boolean().optional(),
    string: z.object({
      title: z.string().nullable(),
      languageTag: z.string().nullable(),
    }).optional(),
  }),
  permissions: itemCorePermSchema
    .and(itemSessionPermSchema)
    .and(itemEntryTimePermSchema)
    .and(z.object({ canRequestHelpTo: helpTargetSchema.nullable() })),
});

export type GrantedPermission = z.infer<typeof grantedPermissionSchema>;

/** Page size of the granted-permissions view; the Access page shows one page per section and no pager. */
const pageLimit = 500;

@Injectable({
  providedIn: 'root'
})
export class GrantedPermissionsService {
  private http = inject(HttpClient);
  private config = inject(APPCONFIG);

  /** `descendants` 0: grants whose receiver is the group or an ancestor. 1: grants whose receiver is a descendant. */
  get(id: string, descendants: 0 | 1): Observable<GrantedPermission[]> {
    const params = new HttpParams().set('descendants', descendants).set('limit', pageLimit);
    return this.http.get<unknown>(`${this.config.apiUrl}/groups/${ id }/granted_permissions`, { params }).pipe(
      decodeSnakeCase(z.array(grantedPermissionSchema)),
    );
  }
}
