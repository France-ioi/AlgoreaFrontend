import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { APPCONFIG } from 'src/app/config';
import { selectObservedGroupRouteAsItemRouteParameter } from 'src/app/models/routing/item-route-observation-selector';
import { GroupAccessComponent } from './group-access.component';

const apiUrl = '/api';
const groupId = '1';
const searchUrl = `${apiUrl}/items/search`;
const listUrl = `${apiUrl}/groups/${groupId}/granted_permissions`;
const debounceMs = 300;

function found(
  id: string,
  title: string,
  type: 'Chapter' | 'Task' | 'Skill',
  canGrantView: string,
): Record<string, unknown> {
  return {
    id,
    title,
    type,
    permissions: {
      can_view: 'content',
      can_grant_view: canGrantView,
      can_watch: 'none',
      can_edit: 'none',
      is_owner: false,
    },
  };
}

function permBlock(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    can_view: 'none',
    can_grant_view: 'none',
    can_watch: 'none',
    can_edit: 'none',
    is_owner: false,
    can_make_session_official: false,
    can_enter_from: '9999-12-31T23:59:59Z',
    ...overrides,
  };
}

function permissionsInfo(granted: Record<string, unknown> = {}): Record<string, unknown> {
  const base = permBlock();
  return {
    granted: { ...base, can_enter_until: '9999-12-31T23:59:59Z', ...granted },
    computed: base,
    granted_via_group_membership: base,
    granted_via_item_unlocking: base,
    granted_via_self: base,
    granted_via_other: base,
  };
}

function itemDetails(id: string, title: string, requiresExplicitEntry = false): Record<string, unknown> {
  return {
    id,
    type: 'Chapter',
    validation_type: 'All',
    requires_explicit_entry: requiresExplicitEntry,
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

function grant(overrides: Record<string, unknown> = {}, perms: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    source_group: { id: groupId, name: 'Class', current_user_can_grant_group_access: true },
    group: { id: groupId, name: 'Class' },
    item: {
      id: '10',
      type: 'Chapter',
      requires_explicit_entry: false,
      string: { title: 'Listed chapter', language_tag: 'en' },
    },
    permissions: {
      can_view: 'content', can_grant_view: 'none', can_watch: 'none', can_edit: 'none', is_owner: false,
      can_make_session_official: false, can_enter_from: '9999-12-31T23:59:59Z', can_enter_until: '9999-12-31T23:59:59Z',
      can_request_help_to: null, ...perms,
    },
    ...overrides,
  };
}

describe('Setting permissions from the Group Access tab', () => {
  let fixture: ComponentFixture<GroupAccessComponent>;
  let http: HttpTestingController;
  let overlay: HTMLElement;

  beforeEach(() => {
    jasmine.clock().install();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideMockStore(),
        { provide: APPCONFIG, useValue: { apiUrl, redirects: {} } },
      ],
    });
    TestBed.inject(MockStore).overrideSelector(selectObservedGroupRouteAsItemRouteParameter, {});
    http = TestBed.inject(HttpTestingController);
    overlay = TestBed.inject(OverlayContainer).getContainerElement();
    fixture = TestBed.createComponent(GroupAccessComponent);
    fixture.componentRef.setInput('group', { id: groupId, name: 'Class', currentUserCanGrantGroupAccess: true });
    fixture.detectChanges();
  });

  afterEach(() => {
    try {
      http.verify();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  function flushLists(whole: unknown[], descendants: unknown[]): void {
    http.expectOne(r => r.url === listUrl && r.params.get('descendants') === '0').flush(whole);
    http.expectOne(r => r.url === listUrl && r.params.get('descendants') === '1').flush(descendants);
    fixture.detectChanges();
  }

  const root = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = (): string => root().textContent!.replace(/\s+/g, ' ').trim();
  const searchInput = (): HTMLInputElement => root().querySelector('[data-testid=content-search]')!;

  function typeQuery(value: string): void {
    const input = searchInput();
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function settleSearch(): void {
    jasmine.clock().tick(debounceMs);
    fixture.detectChanges();
  }

  function expectSearch(term: string): TestRequest {
    const request = http.expectOne(r => r.url === searchUrl && r.params.get('search') === term);
    expect(request.request.params.get('limit')).toBe('20');
    expect(request.request.params.get('types_include')).toBe('Chapter,Task,Skill');
    expect(request.request.params.has('types_exclude')).toBeFalse();
    return request;
  }

  function resultButtons(): HTMLButtonElement[] {
    return Array.from(root().querySelectorAll<HTMLButtonElement>('[data-testid=set-permissions]'));
  }

  function search(term: string, body: Record<string, unknown>[]): void {
    typeQuery(term);
    settleSearch();
    expectSearch(term).flush(body);
    fixture.detectChanges();
  }

  function permissionUrl(itemId: string, source = groupId, receiver = groupId): string {
    return `${apiUrl}/groups/${source}/permissions/${receiver}/${itemId}`;
  }

  function openEditor(itemId: string, details?: Record<string, unknown>): void {
    resultButtons()[0]!.click();
    fixture.detectChanges();
    http.expectOne(`${apiUrl}/items/${itemId}`).flush(details ?? itemDetails(itemId, 'Algebra'));
    fixture.detectChanges();
  }

  function loadGrant(itemId: string, body: Record<string, unknown>, hasPath = true, source = groupId, receiver = groupId): void {
    http.expectOne({ method: 'GET', url: permissionUrl(itemId, source, receiver) }).flush(body);
    fixture.detectChanges();
    http.expectOne(`${apiUrl}/groups/${receiver}/permissions/${itemId}/has-path`).flush({ has_path: hasPath });
    fixture.detectChanges();
  }

  function section(caption: string): HTMLElement {
    const found = Array.from(overlay.querySelectorAll('alg-collapsible-section')).find(
      el => el.querySelector('.title')?.textContent?.trim() === caption,
    );
    expect(found).withContext(caption).toBeDefined();
    return found as HTMLElement;
  }

  function chooseLevel(caption: string, level: string): void {
    section(caption).querySelector('alg-section-header')!.dispatchEvent(new Event('click'));
    fixture.detectChanges();
    const option = Array.from(section(caption).querySelectorAll('.progress-desc-name'))
      .find(el => el.textContent?.trim() === level);
    expect(option).withContext(level).toBeDefined();
    (option as HTMLElement).click();
    fixture.detectChanges();
  }

  function clickOverlayButton(label: string): void {
    const button = Array.from(overlay.querySelectorAll('button')).find(el => el.textContent?.trim() === label);
    expect(button).withContext(label).toBeDefined();
    button!.click();
    fixture.detectChanges();
  }

  it('places the picker after the whole-group grants without a separate subsection', () => {
    flushLists([], []);
    const visible = text();
    const [ whole, descendants ] = root().querySelectorAll('h2');
    expect(whole?.textContent).toContain('Given to the whole group');
    expect(descendants?.textContent).toContain('Given to specific descendants of this group');
    expect(whole!.compareDocumentPosition(searchInput())).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(searchInput().compareDocumentPosition(descendants!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(root().querySelector('h3')).toBeNull();
    expect(visible).not.toContain('Search for content');
    expect(visible).toContain('No grants.');
    expect(visible).not.toContain('Select the type of content to create');
    expect(searchInput().placeholder).toBe('Search for existing content to set new group permissions');
    expect(searchInput().getAttribute('aria-label')).toBe(searchInput().placeholder);
    expect(root().querySelectorAll('input').length).toBe(1);
  });

  it('hides the picker from a visitor who cannot manage this group', () => {
    flushLists([], []);
    fixture.destroy();
    fixture = TestBed.createComponent(GroupAccessComponent);
    fixture.componentRef.setInput('group', { id: '2', name: 'Visitor', currentUserCanGrantGroupAccess: false });
    fixture.detectChanges();
    expect(text()).toContain('You are not allowed to manage permissions of this group.');
    expect(root().querySelector('[data-testid=content-search]')).toBeNull();
    http.expectNone(() => true);
  });

  it('searches visible chapters, tasks, and skills once three characters are entered', () => {
    flushLists([], []);
    typeQuery('ab');
    settleSearch();
    http.expectNone(r => r.url === searchUrl);
    expect(resultButtons().length).toBe(0);
    expect(root().querySelector('[data-testid=search-empty]')).toBeNull();
    expect(root().querySelector('[data-testid=search-loading]')).toBeNull();

    typeQuery('éco');
    settleSearch();
    expectSearch('eco').flush([
      found('10', 'Economy chapter', 'Chapter', 'enter'),
      found('11', 'Hidden task', 'Task', 'none'),
      found('12', 'Economy skill', 'Skill', 'content'),
    ]);
    fixture.detectChanges();

    expect(resultButtons().map(button => button.textContent!.trim())).toEqual([ 'Set permissions', 'Set permissions' ]);
    expect(resultButtons().map(button => button.getAttribute('aria-label'))).toEqual([
      'Set permissions on Economy chapter',
      'Set permissions on Economy skill',
    ]);
    const results = Array.from(root().querySelectorAll('[data-testid=content-search-result]')).map(el => el.textContent);
    expect(results.some(value => value?.includes('Chapter') && value.includes('Economy chapter'))).toBeTrue();
    expect(results.some(value => value?.includes('Skill') && value.includes('Economy skill'))).toBeTrue();
    expect(text()).not.toContain('Hidden task');
  });

  it('says when nothing in a complete result can be given access', () => {
    flushLists([], []);
    search('alg', [ found('11', 'Hidden task', 'Task', 'none') ]);
    expect(resultButtons().length).toBe(0);
    expect(root().querySelector('[data-testid=search-empty]')!.textContent).toContain(
      'No content you can set permissions on matches this title.',
    );
    expect(root().querySelector('[data-testid=search-truncated]')).toBeNull();
    expect(root().querySelector('[data-testid=search-error]')).toBeNull();
  });

  it('asks for a more specific title when the raw search reaches the limit, even if none are eligible', () => {
    flushLists([], []);
    const matches = Array.from({ length: 20 }, (_, index) => found(String(index + 1), `Match ${index}`, 'Task', 'none'));
    search('task', matches);
    expect(resultButtons().length).toBe(0);
    expect(root().querySelector('[data-testid=search-empty]')).toBeNull();
    expect(root().querySelector('[data-testid=search-truncated]')!.textContent).toContain('Make your search more specific');
  });

  it('drops stale results when the query changes, and recovers after a search error', () => {
    flushLists([], []);
    search('alg', [ found('10', 'Algebra', 'Chapter', 'enter') ]);
    expect(resultButtons().length).toBe(1);

    typeQuery('algo');
    fixture.detectChanges();
    expect(resultButtons().length).toBe(0);
    jasmine.clock().tick(debounceMs - 1);
    fixture.detectChanges();
    http.expectNone(r => r.url === searchUrl);
    jasmine.clock().tick(1);
    fixture.detectChanges();
    expectSearch('algo').flush('', { status: 500, statusText: 'err' });
    fixture.detectChanges();
    expect(root().querySelector('[data-testid=search-error]')).not.toBeNull();
    expect(resultButtons().length).toBe(0);

    typeQuery('');
    fixture.detectChanges();
    expect(root().querySelector('[data-testid=search-error]')).toBeNull();
    settleSearch();
    http.expectNone(r => r.url === searchUrl);

    search('skill', [ found('12', 'Algebra skill', 'Skill', 'solution') ]);
    expect(resultButtons().length).toBe(1);
    expect(root().querySelector('[data-testid=search-error]')).toBeNull();
  });

  it('opens a new self-grant with backend defaults beside an ancestor grant, and saves only that grant', () => {
    const ancestor = grant({
      source_group: { id: '5', name: 'School', current_user_can_grant_group_access: false },
    }, { can_view: 'content' });
    flushLists([ ancestor ], []);
    search('alg', [ found('10', 'Algebra', 'Chapter', 'enter') ]);

    openEditor('10');
    http.expectNone(r => r.method === 'PUT');
    http.expectNone(r => r.url.includes('/groups/5/permissions'));
    loadGrant('10', permissionsInfo());
    expect(overlay.textContent).toContain('Permission editor');
    expect(overlay.textContent).toContain('given by "Class" to "Class"');
    expect(section('Can view').querySelector('.selected-progress-level')!.textContent!.trim()).toBe('Nothing');

    chooseLevel('Can view', 'Info');
    clickOverlayButton('Proceed');
    const update = http.expectOne({ method: 'PUT', url: permissionUrl('10') });
    expect(JSON.parse(update.request.serializeBody() as string).can_view).toBe('info');
    update.flush({ success: true, message: 'updated' });
    fixture.detectChanges();

    expect(searchInput().value).toBe('');
    expect(resultButtons().length).toBe(0);
    const self = grant({}, { can_view: 'info' });
    flushLists([ ancestor, self ], []);
    expect(root().querySelectorAll('[data-testid=grant-row]').length).toBe(2);
    expect(text()).toContain('given by School');
    expect(text()).toContain('Can view: Info');
  });

  it('loads an existing self-grant that is missing from the table, and fetches again on reopen', () => {
    flushLists([], []);
    search('alg', [ found('20', 'Geometry', 'Task', 'content') ]);

    openEditor('20', itemDetails('20', 'Geometry'));
    loadGrant('20', permissionsInfo({ can_view: 'content', can_grant_view: 'enter' }));
    expect(section('Can view').querySelector('.selected-progress-level')!.textContent!.trim()).toBe('Content');
    expect(section('Can grant view').querySelector('.selected-progress-level')!.textContent!.trim()).toBe('Info & enter');
    clickOverlayButton('Cancel');
    expect(searchInput().value).toBe('alg');
    expect(resultButtons().length).toBe(1);
    http.expectNone(() => true);

    openEditor('20', itemDetails('20', 'Geometry'));
    loadGrant('20', permissionsInfo({ can_view: 'solution' }));
    expect(section('Can view').querySelector('.selected-progress-level')!.textContent!.trim()).toBe('Solution');
  });

  it('keeps the search when item details or the current grant cannot be loaded', () => {
    flushLists([], []);
    search('alg', [ found('20', 'Geometry', 'Task', 'enter') ]);

    resultButtons()[0]!.click();
    fixture.detectChanges();
    http.expectOne(`${apiUrl}/items/20`).flush('', { status: 500, statusText: 'err' });
    fixture.detectChanges();
    expect(overlay.textContent ?? '').not.toContain('Permission editor');
    expect(text()).toContain('Error while loading your permissions on this content.');
    expect(searchInput().value).toBe('alg');
    expect(resultButtons().length).toBe(1);

    openEditor('20', itemDetails('20', 'Geometry'));
    http.expectOne({ method: 'GET', url: permissionUrl('20') }).flush('', { status: 500, statusText: 'err' });
    fixture.detectChanges();
    expect(overlay.textContent).toContain('The permissions cannot be retrieved.');
    expect(overlay.querySelector('alg-permissions-edit-form')).toBeNull();
    expect(searchInput().value).toBe('alg');
  });

  it('keeps the explicit-entry controls and the no-path warning', () => {
    flushLists([], []);
    search('alg', [ found('30', 'Contest', 'Chapter', 'enter') ]);
    openEditor('30', itemDetails('30', 'Contest', true));
    loadGrant('30', permissionsInfo(), false);
    expect(overlay.querySelector('[data-testid=can-enter-switch-field]')).not.toBeNull();
    expect(overlay.textContent).toContain('has not been explicitly given access to reach this content');
  });

  it('preserves the search when the editor is closed or the save is rejected, and retries the same grant', () => {
    flushLists([ grant() ], [ grant({ item: { id: '40', type: 'Task', string: { title: 'Other', language_tag: 'en' } } }) ]);
    search('alg', [ found('20', 'Geometry', 'Task', 'enter') ]);
    openEditor('20', itemDetails('20', 'Geometry'));
    loadGrant('20', permissionsInfo());

    overlay.querySelector<HTMLButtonElement>('.close-wrapper button')!.click();
    fixture.detectChanges();
    expect(searchInput().value).toBe('alg');
    expect(resultButtons().length).toBe(1);
    http.expectNone(() => true);

    openEditor('20', itemDetails('20', 'Geometry'));
    loadGrant('20', permissionsInfo());
    chooseLevel('Can view', 'Info');
    clickOverlayButton('Proceed');
    const rejected = http.expectOne({ method: 'PUT', url: permissionUrl('20') });
    rejected.flush({ success: false }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
    expect(overlay.textContent).toContain('Permission editor');
    expect(searchInput().value).toBe('alg');
    http.expectNone(r => r.url === listUrl);

    clickOverlayButton('Proceed');
    const retried = http.expectOne({ method: 'PUT', url: permissionUrl('20') });
    expect(JSON.parse(retried.request.serializeBody() as string).can_view).toBe('info');
    retried.flush({ success: false }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();
  });

  it('keeps a table-row edit on that row source and receiver', () => {
    flushLists([ grant({
      source_group: { id: '5', name: 'School', current_user_can_grant_group_access: true },
      group: { id: '7', name: 'Team' },
    }) ], []);
    (root().querySelector('[data-testid=edit-grant]') as HTMLButtonElement).click();
    fixture.detectChanges();
    http.expectOne(`${apiUrl}/items/10`).flush(itemDetails('10', 'Listed chapter'));
    fixture.detectChanges();
    http.expectOne({ method: 'GET', url: permissionUrl('10', '5', '7') }).flush(permissionsInfo({ can_view: 'content' }));
    fixture.detectChanges();
    expect(overlay.textContent).toContain('given by "School" to "Team"');
    http.expectNone(request => request.url === permissionUrl('10'));
    http.expectOne(`${apiUrl}/groups/7/permissions/10/has-path`).flush({ has_path: true });
  });
});
