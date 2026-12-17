import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NEVER, Observable, of, throwError } from 'rxjs';
import { ProgressCSVService } from 'src/app/data-access/progress-csv.service';
import { GroupResultsExportService } from 'src/app/data-access/group-results-export.service';
import { UserSessionService } from 'src/app/services/user-session.service';
import { GroupProgressGridComponent } from './group-progress-grid.component';
import { Group } from 'src/app/groups/models/group';
import { ItemData } from '../../models/item-data';
import { Item, GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { GetItemChildrenService } from 'src/app/data-access/get-item-children.service';
import { GetGroupProgressService, GroupProgresses, ParticipantProgresses } from 'src/app/data-access/get-group-progress.service';
import { GetGroupDescendantsService } from 'src/app/data-access/get-group-descendants.service';
import { GetGroupChildrenService } from 'src/app/groups/data-access/get-group-children.service';
import { selectObservedGroupRouteAsItemRouteParameter } from 'src/app/models/routing/item-route-observation-selector';
import { fromObservation } from 'src/app/store/observation';
import { APPCONFIG } from 'src/app/config';
import { itemRoute } from 'src/app/models/routing/item-route';
import { ItemViewPerm } from '../../models/item-view-permission';
import { ItemGrantViewPerm } from '../../models/item-grant-view-permission';
import { ItemEditPerm } from '../../models/item-edit-permission';
import { ItemWatchPerm } from '../../models/item-watch-permission';
import { displaySettingsSchema } from 'src/app/items/models/display-settings';
import { Result } from '../../models/attempts';

export const permissions = (canView: ItemViewPerm): Item['permissions'] => ({
  canView,
  canGrantView: ItemGrantViewPerm.None,
  canEdit: ItemEditPerm.None,
  canWatch: ItemWatchPerm.Result,
  isOwner: false,
  canRequestHelp: false,
  enteringTimeIntervals: [],
});

const makeItem = (id: string, title: string, canView = ItemViewPerm.Info): Item => ({
  id,
  requiresExplicitEntry: false,
  string: { title, description: null, imageUrl: null, subtitle: null, languageTag: 'en' },
  bestScore: 0,
  permissions: permissions(canView),
  type: id === 'root' ? 'Chapter' : 'Task',
  displaySettings: displaySettingsSchema.parse({}),
  textId: null,
  validationType: 'None',
  noScore: false,
  allowsMultipleAttempts: false,
  duration: null,
  enteringTimeMin: new Date(),
  enteringTimeMax: new Date(),
  entryParticipantType: 'User',
  entryFrozenTeams: false,
  entryMaxTeamSize: 0,
  entryMinAdmittedMembersRatio: 'None',
  url: null,
  usesApi: false,
  defaultLanguageTag: 'en',
  supportedLanguageTags: [ 'en' ],
});

export const progressOf = (itemId: string, groupId = 'u1'): ParticipantProgresses[number] => ({
  groupId, itemId, score: 50, timeSpent: 10, hintsRequested: 0, submissions: 1, latestActivityAt: new Date(), validated: false,
});

export const result = (startedAt: Date | null): Result => ({
  attemptId: 'a1', latestActivityAt: new Date(), startedAt, endedAt: null, score: 0, validated: false, allowsSubmissionsUntil: new Date(),
});

/** Progress of the root item and of its two children `c1` and `c2`. */
export const bothProgress = [ progressOf('root'), progressOf('c1'), progressOf('c2') ];

export interface GroupProgressGridSetup {
  canView?: ItemViewPerm,
  currentResult?: Result,
  progress?: ParticipantProgresses | Observable<ParticipantProgresses>,
  users?: { id: string, user: { login: string, firstName: string, lastName: string, groupId: string } }[],
  failingItems?: string[],
  teamsProgress?: ParticipantProgresses,
  /** Direct children returned for the sub-groups filter. Only `id` and `name` are read. */
  groups?: { id: string, name: string }[],
  groupsProgress?: GroupProgresses,
  listChildren?: Observable<unknown[]>,
  allowsMultipleAttempts?: boolean,
  initialUrl?: string,
  zipExportAllowed?: boolean,
}

export interface GroupProgressGridHarness {
  fixture: ComponentFixture<GroupProgressGridComponent>,
  el: HTMLElement,
  listChildren: jasmine.Spy,
  getUsersProgress: jasmine.Spy,
  getTeamsProgress: jasmine.Spy,
  getGroupsProgress: jasmine.Spy,
  getCSVData: jasmine.Spy,
  requestExport: jasmine.Spy,
}

/** Renders the grid on a `root` item of group `g1`, with every service faked. */
export async function setupGroupProgressGrid(s: GroupProgressGridSetup = {}): Promise<GroupProgressGridHarness> {
  const listChildren = jasmine.createSpy('get').and.callFake(() => s.listChildren ?? of([]));
  const progress = s.progress ?? [];
  const getUsersProgress = jasmine.createSpy('getUsersProgress').and.callFake(() => {
    if (progress instanceof Observable) return progress;
    return of(progress);
  });
  const getTeamsProgress = jasmine.createSpy('getTeamsProgress').and.callFake(() => of(s.teamsProgress ?? []));
  const groupsProgress = s.groupsProgress ?? [];
  const getGroupsProgress = jasmine.createSpy('getGroupsProgress').and.callFake(
    (_groupId: string, _itemIds: string[], options?: { fromId?: string }) => of(options?.fromId ? [] : groupsProgress),
  );
  const getCSVData = jasmine.createSpy('getCSVData').and.returnValue(NEVER);
  const getGroupResultsToken = jasmine.createSpy('getGroupResultsToken').and.returnValue(of({ groupResultsToken: 'tok', expiresIn: 60 }));
  const requestExport = jasmine.createSpy('requestExport').and.returnValue(NEVER);
  const users = s.users ?? [ { id: 'u1', user: { login: 'alice', firstName: 'Alice', lastName: 'A', groupId: 'u1' } } ];
  await TestBed.configureTestingModule({
    imports: [ GroupProgressGridComponent ],
    providers: [
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
      provideMockStore({
        selectors: [
          { selector: selectObservedGroupRouteAsItemRouteParameter, value: {} },
          { selector: fromObservation.selectObservedGroupInfo, value: null },
        ],
      }),
      {
        provide: APPCONFIG,
        useValue: {
          apiUrl: '/api',
          featureFlags: { enableNotifications: !!s.zipExportAllowed },
          slsApiUrl: s.zipExportAllowed ? 'https://sls.example' : undefined,
          redirects: {},
          languages: [ { tag: 'en', path: '' } ],
        },
      },
      { provide: UserSessionService, useValue: { userProfile$: of({ groupId: 'me' }) } },
      { provide: ProgressCSVService, useValue: { getCSVData } },
      { provide: GroupResultsExportService, useValue: { getGroupResultsToken, requestExport } },
      { provide: GetItemChildrenService, useValue: { get: listChildren } },
      {
        provide: GetItemByIdService,
        useValue: {
          get: (id: string): Observable<Item> => {
            if (s.failingItems?.includes(id)) return throwError(() => new Error('fail'));
            return of(makeItem(id, `Title ${id}`));
          },
        },
      },
      {
        provide: GetGroupProgressService,
        useValue: {
          pageSizes: { users: { default: 50, max: 1000 }, teams: { default: 50, max: 1000 }, groups: { default: 10, max: 20 } },
          getUsersProgress,
          getTeamsProgress,
          getGroupsProgress,
        },
      },
      { provide: GetGroupDescendantsService, useValue: { getUserDescendants: () => of(users), getTeamDescendants: () => of([]) } },
      {
        provide: GetGroupChildrenService,
        useValue: {
          getGroupChildren: (
            _groupId: string, _sort?: string[], _typesInclude?: string[], _typesExclude?: string[], options?: { fromId?: string },
          ) => of(options?.fromId ? [] : (s.groups ?? [])),
        },
      },
    ],
  }).compileComponents();

  if (s.initialUrl) await TestBed.inject(Router).navigateByUrl(s.initialUrl);
  const fixture = TestBed.createComponent(GroupProgressGridComponent);
  const rootItem = makeItem('root', 'Contest', s.canView ?? ItemViewPerm.Info);
  const itemData: ItemData = {
    route: itemRoute('activity', 'root', { path: [] }),
    item: {
      ...rootItem,
      allowsMultipleAttempts: s.allowsMultipleAttempts ?? false,
      permissions: { ...rootItem.permissions, canWatch: s.zipExportAllowed ? ItemWatchPerm.Answer : ItemWatchPerm.Result },
    },
    breadcrumbs: [],
    currentResult: s.currentResult,
  };
  fixture.componentRef.setInput('group', {
    id: 'g1', name: 'My group', currentUserCanGrantGroupAccess: false, currentUserCanWatchMembers: !!s.zipExportAllowed,
  } as unknown as Group);
  fixture.componentRef.setInput('itemData', itemData);
  const el = fixture.nativeElement as HTMLElement;
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return { fixture, el, listChildren, getUsersProgress, getTeamsProgress, getGroupsProgress, getCSVData, requestExport };
}
