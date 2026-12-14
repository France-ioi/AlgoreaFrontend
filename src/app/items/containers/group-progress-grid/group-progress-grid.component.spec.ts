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
import { GetGroupProgressService, ParticipantProgresses } from 'src/app/data-access/get-group-progress.service';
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

const permissions = (canView: ItemViewPerm): Item['permissions'] => ({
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

const progressOf = (itemId: string, groupId = 'u1'): ParticipantProgresses[number] => ({
  groupId, itemId, score: 50, timeSpent: 10, hintsRequested: 0, submissions: 1, latestActivityAt: new Date(), validated: false,
});

const result = (startedAt: Date | null): Result => ({
  attemptId: 'a1', latestActivityAt: new Date(), startedAt, endedAt: null, score: 0, validated: false, allowsSubmissionsUntil: new Date(),
});

interface Setup {
  canView?: ItemViewPerm,
  currentResult?: Result,
  progress?: ParticipantProgresses | Observable<ParticipantProgresses>,
  users?: { id: string, user: { login: string, firstName: string, lastName: string, groupId: string } }[],
  failingItems?: string[],
  teamsProgress?: ParticipantProgresses,
  listChildren?: Observable<unknown[]>,
  allowsMultipleAttempts?: boolean,
  initialUrl?: string,
  zipExportAllowed?: boolean,
}

describe('GroupProgressGridComponent', () => {
  let fixture: ComponentFixture<GroupProgressGridComponent>;
  let listChildren: jasmine.Spy;
  let getUsersProgress: jasmine.Spy;
  let getTeamsProgress: jasmine.Spy;
  let getCSVData: jasmine.Spy;
  let getGroupResultsToken: jasmine.Spy;
  let el: HTMLElement;

  async function setup(s: Setup = {}): Promise<void> {
    listChildren = jasmine.createSpy('get').and.callFake(() => s.listChildren ?? of([]));
    const progress = s.progress ?? [];
    getUsersProgress = jasmine.createSpy('getUsersProgress').and.callFake(() => {
      if (progress instanceof Observable) return progress;
      return of(progress);
    });
    getTeamsProgress = jasmine.createSpy('getTeamsProgress').and.callFake(() => of(s.teamsProgress ?? []));
    getCSVData = jasmine.createSpy('getCSVData').and.returnValue(NEVER);
    getGroupResultsToken = jasmine.createSpy('getGroupResultsToken').and.returnValue(NEVER);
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
        { provide: GroupResultsExportService, useValue: { getGroupResultsToken } },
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
            getTeamsProgress: getTeamsProgress,
            getGroupsProgress: (): Observable<[]> => of([]),
          },
        },
        { provide: GetGroupDescendantsService, useValue: { getUserDescendants: () => of(users), getTeamDescendants: () => of([]) } },
        { provide: GetGroupChildrenService, useValue: { getGroupChildren: () => of([]) } },
      ],
    }).compileComponents();

    if (s.initialUrl) await TestBed.inject(Router).navigateByUrl(s.initialUrl);
    fixture = TestBed.createComponent(GroupProgressGridComponent);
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
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const headers = (): string[] => Array.from(el.querySelectorAll('th.alg-table-th')).map(th => (th.textContent ?? '').trim());
  const bothProgress = [ progressOf('root'), progressOf('c1'), progressOf('c2') ];

  it('builds columns from progress when the viewer only has info view, without listing children', async () => {
    await setup({ progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
    expect(headers()).toEqual([ 'Contest', 'Title c1', 'Title c2' ]);
    expect(el.textContent).not.toContain('do not allow you to list');
  });

  it('skips listing children when there is no current result', async () => {
    await setup({ canView: ItemViewPerm.Content, progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
    expect(headers()).toEqual([ 'Contest', 'Title c1', 'Title c2' ]);
  });

  it('skips listing children when the current result is not started', async () => {
    await setup({ canView: ItemViewPerm.Content, currentResult: result(null), progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
  });

  it('skips listing children when started but only info view', async () => {
    await setup({ currentResult: result(new Date()), progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
  });

  it('keeps listing children with content view and a started result', async () => {
    await setup({
      canView: ItemViewPerm.Content,
      currentResult: result(new Date()),
      progress: [ progressOf('root'), progressOf('c9') ],
      listChildren: of([ { id: 'c9', type: 'Task', string: { title: 'Listed' }, permissions: permissions(ItemViewPerm.Content) } ]),
    });
    expect(listChildren).toHaveBeenCalledWith('root', 'a1');
    expect(headers()).toEqual([ 'Contest', 'Listed' ]);
  });

  it('shows the chapter sentence when only the current item column remains', async () => {
    await setup({ progress: [ progressOf('root') ] });
    expect(headers()).toEqual([ 'Contest' ]);
    expect(el.textContent).toContain('Your current access rights do not allow you to list the content of this chapter.');
  });

  it('shows the empty-group message, not the chapter sentence, for an empty group', async () => {
    await setup({ progress: [], users: [] });
    expect(el.textContent).toContain('This group has no');
    expect(el.textContent).not.toContain('do not allow you to list');
  });

  it('drops a column whose item read fails and keeps the others', async () => {
    await setup({ progress: bothProgress, failingItems: [ 'c1' ] });
    expect(headers()).toEqual([ 'Contest', 'Title c2' ]);
  });

  it('shows the generic error when the progress call fails', async () => {
    await setup({ progress: throwError(() => new Error('down')) });
    expect(el.textContent).toContain('Error while loading the data');
  });

  it('shows the generic error when a requested children listing fails', async () => {
    await setup({
      canView: ItemViewPerm.Content,
      currentResult: result(new Date()),
      progress: bothProgress,
      listChildren: throwError(() => new Error('fail')),
    });
    expect(el.textContent).toContain('Error while loading the data');
  });

  it('renders titles as text and still opens the overlay without answer/history links when there is no attempt', async () => {
    await setup({ progress: bothProgress });
    expect(el.querySelectorAll('th.alg-table-th a').length).toBe(0);
    (el.querySelector('td.user-progress-td') as HTMLElement).click();
    fixture.detectChanges();
    const overlay = document.body.querySelector('alg-user-progress-details');
    expect(overlay).not.toBeNull();
    expect(overlay?.querySelector('a[alg-button]')).toBeNull();
  });

  it('keeps titles as links when an attempt is available even if children are not listed', async () => {
    await setup({ currentResult: result(null), progress: bothProgress });
    expect(el.querySelectorAll('th.alg-table-th a').length).toBe(3);
  });

  it('applies the same column rule when switching to teams', async () => {
    await setup({ progress: bothProgress, teamsProgress: [ progressOf('root', 't1'), progressOf('c3', 't1') ] });
    fixture.componentInstance.onFilterChange('Teams');
    await fixture.whenStable();
    expect(getTeamsProgress).toHaveBeenCalledWith('g1', [ 'root' ], jasmine.anything());
    expect(listChildren).not.toHaveBeenCalled();
  });

  it('keeps the answer and history links in the overlay when an attempt is available', async () => {
    await setup({ currentResult: result(null), progress: bothProgress });
    (el.querySelector('td.user-progress-td') as HTMLElement).click();
    fixture.detectChanges();
    expect(document.body.querySelector('alg-user-progress-details a[alg-button]')).not.toBeNull();
  });

  describe('attempt view', () => {
    const attemptViewOptions = (): string[] =>
      Array.from(el.querySelectorAll('[data-testid="attempt-view-control"] [data-testid="selection-control-value"]'))
        .map(option => (option.textContent ?? '').trim());

    it('offers best and first-attempt views on an item allowing multiple attempts, even without any progress', async () => {
      await setup({ allowsMultipleAttempts: true, progress: [], users: [] });
      expect(attemptViewOptions()).toEqual([ 'All attempts (best)', 'First attempt only' ]);
    });

    it('hides the attempt view control on an item not allowing multiple attempts', async () => {
      await setup({ allowsMultipleAttempts: false, progress: bothProgress });
      expect(el.querySelector('[data-testid="attempt-view-control"]')).toBeNull();
    });

    it('uses the best view by default', async () => {
      await setup({ allowsMultipleAttempts: true, progress: bothProgress });
      expect(getUsersProgress).toHaveBeenCalled();
      expect(getUsersProgress).not.toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), jasmine.objectContaining({ attemptView: 'first' }));
    });

    it('puts the first-attempt view in the URL and reloads the grid with it when chosen', async () => {
      await setup({ allowsMultipleAttempts: true, progress: bothProgress });
      getUsersProgress.calls.reset();
      (el.querySelectorAll('[data-testid="attempt-view-control"] [data-testid="selection-control-value"]')[1] as HTMLElement).click();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(TestBed.inject(Router).url).toBe('/?attemptView=first');
      expect(getUsersProgress).toHaveBeenCalledWith('g1', [ 'root' ], jasmine.objectContaining({ attemptView: 'first' }));
    });

    it('opens on the first-attempt view when the URL carries it', async () => {
      await setup({ allowsMultipleAttempts: true, progress: bothProgress, initialUrl: '/?attemptView=first' });
      expect(getUsersProgress).toHaveBeenCalledWith('g1', [ 'root' ], jasmine.objectContaining({ attemptView: 'first' }));
      expect(getUsersProgress).not.toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), jasmine.objectContaining({ attemptView: 'best' }));
      const active = el.querySelector('[data-testid="attempt-view-control"] .tabs-item.active');
      expect((active?.textContent ?? '').trim()).toBe('First attempt only');
    });

    it('returns to the best view and drops it from the URL when chosen back', async () => {
      await setup({ allowsMultipleAttempts: true, progress: bothProgress, initialUrl: '/?attemptView=first' });
      getUsersProgress.calls.reset();
      (el.querySelectorAll('[data-testid="attempt-view-control"] [data-testid="selection-control-value"]')[0] as HTMLElement).click();
      await fixture.whenStable();
      expect(TestBed.inject(Router).url).toBe('/');
      expect(getUsersProgress).toHaveBeenCalledWith('g1', [ 'root' ], jasmine.objectContaining({ attemptView: 'best' }));
    });

    it('ignores a first-attempt URL on an item not allowing multiple attempts', async () => {
      await setup({ allowsMultipleAttempts: false, progress: bothProgress, initialUrl: '/?attemptView=first' });
      expect(getUsersProgress).not.toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), jasmine.objectContaining({ attemptView: 'first' }));
    });

    const clickButton = (label: string): void => {
      const button = Array.from(el.querySelectorAll('button')).find(b => (b.textContent ?? '').trim() === label);
      if (!button) throw new Error(`no "${label}" button`);
      button.click();
    };

    it('exports the CSV and the ZIP of the first attempt in the first-attempt view', async () => {
      await setup({ allowsMultipleAttempts: true, progress: bothProgress, initialUrl: '/?attemptView=first', zipExportAllowed: true });
      clickButton('Export as CSV');
      clickButton('Export as zip');
      expect(getCSVData).toHaveBeenCalledWith('g1', 'user', [ 'root' ], 'first');
      expect(getGroupResultsToken).toHaveBeenCalledWith('g1', [ 'root' ], 'first');
    });

    it('exports the CSV and the ZIP of the best results in the best view', async () => {
      await setup({ allowsMultipleAttempts: true, progress: bothProgress, zipExportAllowed: true });
      clickButton('Export as CSV');
      clickButton('Export as zip');
      expect(getCSVData).toHaveBeenCalledWith('g1', 'user', [ 'root' ], 'best');
      expect(getGroupResultsToken).toHaveBeenCalledWith('g1', [ 'root' ], 'best');
    });

    const openTaskCellDetail = (): Element | null => {
      (el.querySelectorAll('td.user-progress-td')[1] as HTMLElement).click(); // c1, a task
      fixture.detectChanges();
      return document.body.querySelector('alg-user-progress-details');
    };
    const linkLabels = (overlay: Element | null): string[] =>
      Array.from(overlay?.querySelectorAll('a[alg-button]') ?? []).map(a => (a.textContent ?? '').trim());

    it('links the progress detail to the best answer in the best view', async () => {
      await setup({ allowsMultipleAttempts: true, currentResult: result(null), progress: bothProgress });
      expect(linkLabels(openTaskCellDetail())).toEqual([ 'View answer', 'History' ]);
    });

    it('does not link the progress detail to the best answer in the first-attempt view', async () => {
      await setup({ allowsMultipleAttempts: true, currentResult: result(null), progress: bothProgress, initialUrl: '/?attemptView=first' });
      expect(linkLabels(openTaskCellDetail())).toEqual([ 'History' ]);
    });
  });
});
