import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { APPCONFIG } from 'src/app/config';
import { FetchState } from 'src/app/utils/state';
import {
  PermissionsEditDialogParams,
} from 'src/app/items/containers/permissions-edit-dialog/permissions-edit-dialog.component';
import { ItemViewPerm } from 'src/app/items/models/item-view-permission';
import { ItemGrantViewPerm } from 'src/app/items/models/item-grant-view-permission';
import { ItemWatchPerm } from 'src/app/items/models/item-watch-permission';
import { ItemEditPerm } from 'src/app/items/models/item-edit-permission';
import { GrantedPermission } from '../../data-access/granted-permissions.service';
import { GroupAccessGrants } from './group-access-grants';
import { GrantItemGroup } from './group-access-row';

const grant: GrantedPermission = {
  sourceGroup: { id: '3', name: 'Source', currentUserCanGrantGroupAccess: true },
  group: { id: '7', name: 'Receiver' },
  item: { id: '99', type: 'Task' },
  permissions: {
    canView: 'content', canGrantView: 'content', canWatch: 'answer', canEdit: 'all', isOwner: true,
    canMakeSessionOfficial: true,
    canEnterFrom: new Date('2024-01-01T00:00:00Z'), canEnterUntil: new Date('2024-02-01T00:00:00Z'),
    canRequestHelpTo: null,
  },
} as GrantedPermission;

describe('GroupAccessGrants', () => {
  let grants: GroupAccessGrants;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APPCONFIG, useValue: { apiUrl: '/api' } },
        GroupAccessGrants,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    grants = TestBed.inject(GroupAccessGrants);
  });

  afterEach(() => http.verify());

  describe('lists', () => {
    const listUrl = '/api/groups/1/granted_permissions';
    const rawHidden = {
      source_group: { id: '3', name: 'Source', current_user_can_grant_group_access: true },
      group: { id: '7', name: 'Receiver' },
      item: { id: '99', type: 'Task' },
      permissions: {
        can_view: 'content', can_grant_view: 'content', can_watch: 'answer', can_edit: 'all', is_owner: true,
        can_make_session_official: true, can_enter_from: '2024-01-01T00:00:00Z', can_enter_until: '2024-02-01T00:00:00Z',
        can_request_help_to: null,
      },
    };
    const rawVisible = { ...rawHidden, item: { id: '10', type: 'Task', string: { title: 'Visible', language_tag: 'en' } } };

    function flush(descendants: 0 | 1, body: unknown[]): void {
      http.expectOne(r => r.url === listUrl && r.params.get('descendants') === String(descendants)).flush(body);
    }

    it('loads the whole-group and descendant grants of the group as rows grouped by item, and reloads both at once', () => {
      const { wholeGroup$, descendants$ } = grants.lists(of({ id: '1' }));
      const whole: FetchState<GrantItemGroup[]>[] = [];
      const desc: FetchState<GrantItemGroup[]>[] = [];
      wholeGroup$.subscribe(s => whole.push(s));
      descendants$.subscribe(s => desc.push(s));

      flush(0, [ rawVisible ]);
      flush(1, [ rawHidden, { ...rawHidden, group: { id: '8', name: 'Other receiver' } } ]);
      expect(whole.at(-1)?.data?.map(g => [ g.itemId, g.title ])).toEqual([ [ '10', 'Visible' ] ]);
      expect(desc.at(-1)?.data?.map(g => [ g.itemId, g.title, g.rows.length ])).toEqual([ [ '99', undefined, 2 ] ]);

      grants.reload();
      flush(0, []);
      flush(1, []);
      expect(whole.at(-1)?.data).toEqual([]);
      expect(desc.at(-1)?.data).toEqual([]);
    });

    it('retries one section without reloading the other', () => {
      const { wholeGroup$, descendants$ } = grants.lists(of({ id: '1' }));
      wholeGroup$.subscribe();
      descendants$.subscribe();
      flush(0, []);
      flush(1, []);

      grants.retry('descendants');
      flush(1, []);
      http.expectNone(r => r.params.get('descendants') === '0');
    });
  });

  describe('revoke', () => {
    const minimumPermissions = {
      can_view: 'none', can_grant_view: 'none', can_watch: 'none', can_edit: 'none',
      can_make_session_official: false, is_owner: false, can_enter_from: '9999-12-31T23:59:59.000Z',
    };

    it('resets the grant to no permission with entry disabled, from its source group to its receiver', () => {
      let done = false;
      grants.revoke(grant).subscribe(() => done = true);

      const request = http.expectOne({ method: 'PUT', url: '/api/groups/3/permissions/7/99' });
      expect(JSON.parse(request.request.serializeBody() as string)).toEqual(minimumPermissions);
      request.flush({ success: true, message: 'updated' });
      expect(done).toBeTrue();
    });

    it('clears a help group explicitly', () => {
      grants.revoke({ ...grant, permissions: { ...grant.permissions, canRequestHelpTo: '8' } }).subscribe();

      const request = http.expectOne({ method: 'PUT', url: '/api/groups/3/permissions/7/99' });
      expect(JSON.parse(request.request.serializeBody() as string)).toEqual({
        ...minimumPermissions, can_request_help_to: { id: null },
      });
      request.flush({ success: true, message: 'updated' });
    });
  });

  describe('editorParams', () => {
    it('opens a hidden item without loading it, with no current-user permissions and Can enter always shown', () => {
      let params: PermissionsEditDialogParams | undefined;
      grants.editorParams(grant).subscribe(p => params = p);

      http.expectNone(() => true);
      expect(params).toEqual({
        currentUserPermissions: {
          canView: ItemViewPerm.None, canGrantView: ItemGrantViewPerm.None, canWatch: ItemWatchPerm.None, canEdit: ItemEditPerm.None,
          isOwner: false,
        },
        item: { id: '99', requiresExplicitEntry: true, string: { title: 'Content that you cannot view (99)' } },
        group: { contentType: 'group', id: '7' },
        permReceiverName: 'Receiver',
        sourceGroup: { contentType: 'group', id: '3' },
        permGiverName: 'Source',
      });
    });
  });

  describe('newGrantEditorParams', () => {
    it('makes the current group both the source group and the receiver of a grant on the loaded item', () => {
      let params: PermissionsEditDialogParams | undefined;
      grants.newGrantEditorParams({ id: '1', name: 'Class' }, '10').subscribe(p => params = p);

      http.expectOne(r => r.method === 'GET' && r.url === '/api/items/10').flush(itemDetails('10', 'Picked chapter'));
      expect(params).toEqual({
        currentUserPermissions: jasmine.objectContaining({
          canView: ItemViewPerm.Solution, canGrantView: ItemGrantViewPerm.SolutionWithGrant,
          canWatch: ItemWatchPerm.AnswerWithGrant, canEdit: ItemEditPerm.AllWithGrant, isOwner: true,
        }),
        item: { id: '10', requiresExplicitEntry: true, string: { title: 'Picked chapter' } },
        group: { contentType: 'group', id: '1' },
        permReceiverName: 'Class',
        sourceGroup: { contentType: 'group', id: '1' },
        permGiverName: 'Class',
      });
    });
  });
});

function itemDetails(id: string, title: string): Record<string, unknown> {
  return {
    id,
    type: 'Chapter',
    validation_type: 'All',
    requires_explicit_entry: true,
    allows_multiple_attempts: false,
    entry_participant_type: 'User',
    duration: null,
    no_score: false,
    default_language_tag: 'en',
    permissions: {
      can_view: 'solution',
      can_grant_view: 'solution_with_grant',
      can_watch: 'answer_with_grant',
      can_edit: 'all_with_grant',
      is_owner: true,
      can_request_help: false,
    },
    entry_min_admitted_members_ratio: 'None',
    entry_frozen_teams: false,
    entry_max_team_size: 0,
    text_id: null,
    entering_time_min: '1000-01-01T00:00:00Z',
    entering_time_max: '9999-12-31T23:59:59Z',
    supported_language_tags: [ 'en' ],
    best_score: 0,
    string: { language_tag: 'en', title, image_url: null },
  };
}
