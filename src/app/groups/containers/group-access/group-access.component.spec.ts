import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Dialog } from '@angular/cdk/dialog';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, Subject, throwError } from 'rxjs';
import { GroupAccessComponent } from './group-access.component';
import { APPCONFIG } from 'src/app/config';
import { Group } from '../../models/group';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { selectObservedGroupRouteAsItemRouteParameter } from 'src/app/models/routing/item-route-observation-selector';
import { PermissionsEditDialogComponent } from 'src/app/items/containers/permissions-edit-dialog/permissions-edit-dialog.component';

const apiUrl = '/api';
const day = 24 * 3600 * 1000;
const iso = (offsetDays: number): string => new Date(Date.now() + offsetDays * day).toISOString();
const noEnter = { can_enter_from: '9999-12-31T23:59:59Z', can_enter_until: '9999-12-31T23:59:59Z' };

function grant(overrides: Record<string, unknown> = {}, perms: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    source_group: { id: '1', name: 'Source', current_user_can_grant_group_access: false },
    group: { id: '1', name: 'Receiver' },
    item: { id: '10', type: 'Chapter', requires_explicit_entry: false, string: { title: 'Title', language_tag: 'en' } },
    permissions: {
      can_view: 'none', can_grant_view: 'none', can_watch: 'none', can_edit: 'none', is_owner: false,
      can_make_session_official: false, ...noEnter, can_request_help_to: null, ...perms,
    },
    ...overrides,
  };
}

describe('GroupAccessComponent', () => {
  let fixture: ComponentFixture<GroupAccessComponent>;
  let http: HttpTestingController;
  let dialogOpen: jasmine.Spy;
  let dialogClosed: Subject<boolean>;
  let getItem: jasmine.Spy;

  function setup(canGrant = true): void {
    dialogClosed = new Subject<boolean>();
    dialogOpen = jasmine.createSpy('open').and.returnValue({ closed: dialogClosed });
    getItem = jasmine.createSpy('get');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideMockStore(),
        { provide: APPCONFIG, useValue: { apiUrl, redirects: {} } },
        { provide: Dialog, useValue: { open: dialogOpen } },
        { provide: GetItemByIdService, useValue: { get: getItem } },
      ],
    });
    TestBed.inject(MockStore).overrideSelector(selectObservedGroupRouteAsItemRouteParameter, {});
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(GroupAccessComponent);
    fixture.componentRef.setInput('group', { id: '1', name: 'Group', currentUserCanGrantGroupAccess: canGrant } as Group);
    fixture.detectChanges();
  }

  function flush(whole: unknown[], descendants: unknown[]): void {
    const req = (d: string): ReturnType<HttpTestingController['expectOne']> =>
      http.expectOne(r => r.url === `${apiUrl}/groups/1/granted_permissions` && r.params.get('descendants') === d);
    const whole$ = req('0');
    const desc$ = req('1');
    expect(whole$.request.params.get('limit')).toBe('500');
    expect(whole$.request.params.has('sort')).toBeFalse();
    whole$.flush(whole);
    desc$.flush(descendants);
    fixture.detectChanges();
  }

  const el = (): HTMLElement => fixture.nativeElement;
  const rows = (): HTMLElement[] => Array.from(el().querySelectorAll('[data-testid=grant-row]'));
  const itemGroups = (): HTMLElement[] => Array.from(el().querySelectorAll('[data-testid=item-group]'));
  const lines = (row: HTMLElement): string[] =>
    Array.from(row.querySelectorAll('.permissions li')).map(li => li.textContent!.replace(/\s+/g, ' ').trim());
  const text = (e: Element): string => e.textContent!.replace(/\s+/g, ' ').trim();

  it('shows the not-allowed message and fetches nothing without group access', () => {
    setup(false);
    expect(text(el())).toContain('You are not allowed to manage permissions of this group.');
    http.expectNone(() => true);
  });

  it('shows the intro, both headings and "No grants." for empty sections', () => {
    setup();
    flush([], []);
    expect(text(el())).toContain('A member of this group may also hold grants through other groups. Those grants are not listed here.');
    expect(text(el())).toContain('Given to the whole group');
    expect(text(el())).toContain('Given to specific descendants of this group');
    expect(text(el()).match(/No grants\./g)?.length).toBe(2);
    expect(el().querySelector('table')).toBeNull();
  });

  it('lists a single non-owner grant per section, with receiver link and only the given permissions', () => {
    setup();
    flush([ grant({}, { can_view: 'content', can_edit: 'all', can_make_session_official: true }) ], [ grant() ]);
    expect(rows().length).toBe(2);
    const row = rows()[0]!;
    expect(row.querySelector('[data-testid=receiver]')!.getAttribute('href')).toContain('1');
    expect(text(row.querySelector('[data-testid=receiver]')!)).toBe('Receiver');
    expect(lines(row)).toEqual([
      'Can view: Content',
      'Can edit: All',
      'Can attach official sessions: Yes',
    ]);
    expect(lines(rows()[1]!)).toEqual([]);
  });

  it('shows owner as Yes and suppresses entry, level, and session permissions', () => {
    setup();
    flush([ grant({}, {
      can_view: 'content',
      can_grant_view: 'content',
      can_watch: 'answer',
      can_edit: 'all',
      can_make_session_official: true,
      is_owner: true,
      can_enter_from: iso(-1),
      can_enter_until: '9999-12-31T23:59:59Z',
    }) ], []);
    expect(lines(rows()[0]!)).toEqual([ 'Is owner: Yes' ]);
  });

  it('keeps Can request help visible on owner rows when a help target is set', () => {
    setup();
    flush([ grant({}, {
      is_owner: true,
      can_view: 'content',
      can_make_session_official: true,
      can_request_help_to: '8',
    }) ], []);
    expect(lines(rows()[0]!)).toEqual([
      'Is owner: Yes',
      'Can request help: group (8)',
    ]);
  });

  it('omits false boolean permissions for non-owner grants', () => {
    setup();
    flush([ grant({}, { can_view: 'content', can_make_session_official: false, is_owner: false }) ], []);
    expect(lines(rows()[0]!)).toEqual([ 'Can view: Content' ]);
  });

  it('shows "given by" only when the source group is not the receiver', () => {
    setup();
    flush(
      [ grant(), grant({ source_group: { id: '5', name: 'Other', current_user_can_grant_group_access: false } }) ],
      [],
    );
    expect(rows()[0]!.querySelector('[data-testid=given-by]')).toBeNull();
    const givenBy = rows()[1]!.querySelector('[data-testid=given-by]')!;
    expect(text(givenBy)).toBe('given by Other');
    expect(givenBy.querySelector('a')!.getAttribute('href')).toContain('5');
  });

  it('links a receiver to the group page', () => {
    setup();
    flush([], [ grant({ group: { id: '7', name: 'Alice' } }) ]);
    const href = rows()[0]!.querySelector('[data-testid=receiver]')!.getAttribute('href')!;
    expect(href).toContain('by-id');
    expect(href).not.toContain('users');
  });

  it('shows hidden items as italic label with id, without link', () => {
    setup();
    flush([ grant({ item: { id: '99', type: 'Task' } }) ], []);
    const row = rows()[0]!;
    expect(text(row)).toContain('Content that you cannot view (99)');
    expect(row.querySelector('em[data-testid=hidden-item]')).not.toBeNull();
    expect(row.querySelectorAll('a').length).toBe(1); // receiver only
  });

  it('keeps a visible item with a null title as a link with empty text', () => {
    setup();
    const item = { id: '10', type: 'Chapter', requires_explicit_entry: false, string: { title: null, language_tag: null } };
    flush([ grant({ item }) ], []);
    const link = rows()[0]!.querySelector('a.alg-link')!;
    expect(text(link)).toBe('');
    expect(text(rows()[0]!)).not.toContain('cannot view');
  });

  describe('entry line', () => {
    const entryLines = (from: string, until: string): string[] => {
      setup();
      flush([ grant({}, { can_enter_from: from, can_enter_until: until }) ], []);
      return lines(rows()[0]!);
    };

    it('is omitted when can enter from is infinite', () => {
      expect(entryLines('9999-12-31T23:59:59Z', '9999-12-31T23:59:59Z')).toEqual([]);
    });

    it('is "Always" for a started, open-ended grant', () => {
      expect(entryLines(iso(-1), '9999-12-31T23:59:59Z')).toEqual([ 'Can enter: Always' ]);
    });

    it('is "From {date}" when starting in the future', () => {
      const [ line ] = entryLines(iso(2), '2099-12-30T23:59:00Z');
      expect(line).toMatch(/^Can enter: From \d\d\/\d\d\/\d{4} \d\d:\d\d \(.+\)$/);
      expect(line).not.toContain('until');
    });

    it('is "From {date} until {date}" for a bounded window', () => {
      const [ line ] = entryLines(iso(-1), iso(3));
      expect(line).toMatch(/^Can enter: From .+ until .+$/);
    });
  });

  it('renders each section as a table and the title as a plain link', () => {
    setup();
    flush([ grant() ], [ grant() ]);
    expect(el().querySelectorAll('table.alg-table-v2').length).toBe(2);
    const title = rows()[0]!.querySelector('a.alg-link')!;
    expect(title.classList.contains('font-bold')).toBeFalse();
    expect(title.className).not.toContain('bold');
  });

  it('shows level permissions as dots on the editor scale and leaves Can enter as text', () => {
    setup();
    flush([ grant({}, {
      can_view: 'content',
      can_edit: 'all',
      can_enter_from: iso(-1),
      can_enter_until: '9999-12-31T23:59:59Z',
    }) ], []);
    const row = rows()[0]!;
    const level = (label: string): Element => {
      const item = Array.from(row.querySelectorAll('.permissions li.level')).find(li => li.textContent!.includes(label));
      expect(item).withContext(label).toBeDefined();
      return item!;
    };
    const counts = (li: Element): { total: number, active: number } => ({
      total: li.querySelectorAll('.progress-level-item').length,
      active: li.querySelectorAll('.progress-level-item-active').length,
    });
    expect(counts(level('Can view'))).toEqual({ total: 4, active: 2 });
    expect(counts(level('Can edit'))).toEqual({ total: 3, active: 2 });
    const enter = Array.from(row.querySelectorAll('.permissions li')).find(li => li.textContent!.includes('Can enter'))!;
    expect(enter.querySelector('alg-progress-level')).toBeNull();
  });

  it('shows the help target as "group (id)" with the small-font class and primary link color', () => {
    setup();
    flush([ grant({}, { can_request_help_to: '8' }) ], []);
    const link = rows()[0]!.querySelector('[data-testid=help-target]')!;
    expect(lines(rows()[0]!)).toEqual([ 'Can request help: group (8)' ]);
    expect(text(link)).toBe('group (8)');
    expect(link.getAttribute('href')).toContain('8');
    expect(link.classList.contains('level-value')).toBeTrue();
    expect(link.classList.contains('alg-link')).toBeTrue();
  });

  describe('item grouping', () => {
    const manageable = { id: '3', name: 'Manageable', current_user_can_grant_group_access: true };
    const contentCell = (group: HTMLElement): HTMLElement => group.querySelector('.content-td')!;

    it('shows the title once with rowspan and a pencil per grant when two grants share an item', () => {
      setup();
      flush([
        grant({ source_group: manageable, group: { id: '1', name: 'A' } }),
        grant({
          source_group: manageable,
          group: { id: '2', name: 'B' },
          item: { id: '10', type: 'Chapter', requires_explicit_entry: false, string: { title: 'Title', language_tag: 'en' } },
        }),
      ], []);
      expect(itemGroups().length).toBe(1);
      expect(rows().length).toBe(2);
      const cell = contentCell(itemGroups()[0]!);
      expect(cell.tagName).toBe('TH');
      expect(cell.getAttribute('scope')).toBe('rowgroup');
      expect(itemGroups()[0]!.querySelectorAll('.content-td').length).toBe(1);
      expect(cell.getAttribute('rowspan')).toBe('2');
      expect(text(cell)).toContain('Title');
      expect(el().querySelectorAll('[data-testid=edit-grant]').length).toBe(2);
      expect(text(rows()[0]!.querySelector('[data-testid=receiver]')!)).toBe('A');
      expect(text(rows()[1]!.querySelector('[data-testid=receiver]')!)).toBe('B');
    });

    it('keeps different items in separate groups', () => {
      setup();
      flush([
        grant({ item: { id: '10', type: 'Chapter', requires_explicit_entry: false, string: { title: 'First', language_tag: 'en' } } }),
        grant({ item: { id: '20', type: 'Task', requires_explicit_entry: false, string: { title: 'Second', language_tag: 'en' } } }),
      ], []);
      expect(itemGroups().length).toBe(2);
      expect(rows().length).toBe(2);
      expect(contentCell(itemGroups()[0]!).getAttribute('rowspan')).toBe('1');
      expect(text(itemGroups()[0]!)).toContain('First');
      expect(text(itemGroups()[1]!)).toContain('Second');
    });

    it('preserves first-seen item order when the same item reappears later', () => {
      setup();
      flush([
        grant({ item: { id: '10', type: 'Chapter', requires_explicit_entry: false, string: { title: 'Alpha', language_tag: 'en' } } }),
        grant({ item: { id: '20', type: 'Task', requires_explicit_entry: false, string: { title: 'Beta', language_tag: 'en' } } }),
        grant({
          group: { id: '2', name: 'Other' },
          item: { id: '10', type: 'Chapter', requires_explicit_entry: false, string: { title: 'Alpha', language_tag: 'en' } },
        }),
      ], []);
      expect(itemGroups().length).toBe(2);
      expect(text(contentCell(itemGroups()[0]!))).toContain('Alpha');
      expect(contentCell(itemGroups()[0]!).getAttribute('rowspan')).toBe('2');
      expect(text(contentCell(itemGroups()[1]!))).toContain('Beta');
      expect(contentCell(itemGroups()[1]!).getAttribute('rowspan')).toBe('1');
      expect(itemGroups()[1]!.querySelectorAll('[data-testid=grant-row]').length).toBe(1);
      expect(text(rows()[0]!.querySelector('[data-testid=receiver]')!)).toBe('Receiver');
      expect(text(rows()[1]!.querySelector('[data-testid=receiver]')!)).toBe('Other');
      expect(text(rows()[2]!.querySelector('[data-testid=receiver]')!)).toBe('Receiver');
    });

    it('shows a hidden item once with rowspan across multiple grants', () => {
      setup();
      flush([
        grant({ item: { id: '99', type: 'Task' }, group: { id: '1', name: 'A' } }),
        grant({ item: { id: '99', type: 'Task' }, group: { id: '2', name: 'B' } }),
      ], []);
      expect(itemGroups().length).toBe(1);
      const cell = contentCell(itemGroups()[0]!);
      expect(cell.getAttribute('rowspan')).toBe('2');
      expect(itemGroups()[0]!.querySelectorAll('[data-testid=hidden-item]').length).toBe(1);
      expect(text(cell)).toContain('Content that you cannot view (99)');
    });
  });

  describe('Can enter small-font class', () => {
    const enterValue = (from: string, until: string): HTMLElement => {
      setup();
      flush([ grant({}, { can_enter_from: from, can_enter_until: until }) ], []);
      const enter = Array.from(rows()[0]!.querySelectorAll('.permissions li'))
        .find(li => li.textContent!.includes('Can enter'))!;
      return enter.querySelector('.level-value') as HTMLElement;
    };

    it('wraps Always in level-value and keeps the label normal', () => {
      const always = enterValue(iso(-1), '9999-12-31T23:59:59Z');
      expect(always.textContent!.trim()).toBe('Always');
      expect(always.closest('li')!.querySelector('span:not(.level-value)')!.textContent).toContain('Can enter');
    });

    it('wraps From … in level-value', () => {
      const from = enterValue(iso(2), '2099-12-30T23:59:00Z');
      expect(from.classList.contains('level-value')).toBeTrue();
      expect(text(from)).toMatch(/^From /);
      expect(text(from)).not.toContain('until');
    });

    it('wraps From … until … in level-value', () => {
      const bounded = enterValue(iso(-1), iso(3));
      expect(bounded.classList.contains('level-value')).toBeTrue();
      expect(text(bounded)).toMatch(/^From .+ until .+$/);
    });
  });

  it('shows one section when the other fails and retries only the failed one', () => {
    setup();
    http.expectOne(r => r.params.get('descendants') === '0').flush([ grant() ]);
    http.expectOne(r => r.params.get('descendants') === '1').flush('', { status: 500, statusText: 'err' });
    fixture.detectChanges();
    expect(rows().length).toBe(1);
    expect(text(el())).toContain('Error while loading grants.');
    (el().querySelector('alg-error button') as HTMLButtonElement).click();
    fixture.detectChanges();
    http.expectNone(r => r.params.get('descendants') === '0');
    http.expectOne(r => r.params.get('descendants') === '1').flush([]);
  });

  describe('Edit', () => {
    const editButtons = (): HTMLButtonElement[] => Array.from(el().querySelectorAll('[data-testid=edit-grant]'));
    const manageable = { id: '3', name: 'Manageable', current_user_can_grant_group_access: true };

    it('is rendered only when the source group allows it', () => {
      setup();
      flush([ grant(), grant({ source_group: manageable }) ], []);
      expect(rows().map(r => !!r.querySelector('[data-testid=edit-grant]'))).toEqual([ false, true ]);
    });

    it('is a pen icon button labelled for the grant', () => {
      setup();
      flush([ grant({ source_group: manageable }) ], []);
      const button = editButtons()[0]!;
      expect(button.tagName).toBe('BUTTON');
      expect(button.classList.contains('size-xs')).toBeTrue();
      expect(button.querySelector('.ph-pencil-simple')).not.toBeNull();
      expect(button.getAttribute('aria-label')).toBe('Edit grant on Title given to Receiver');
    });

    it('opens the editor with the current user permissions on a visible item, then reloads after save', () => {
      setup();
      const perms = { canView: 'solution' };
      getItem.and.returnValue(of({ requiresExplicitEntry: false, permissions: perms }));
      flush(
        [ grant({
          source_group: manageable,
          group: { id: '7', name: 'Alice' },
          item: { id: '10', type: 'Chapter', requires_explicit_entry: true, string: { title: 'Title', language_tag: 'en' } },
        }) ],
        [],
      );
      editButtons()[0]!.click();
      expect(getItem).toHaveBeenCalledWith('10');
      const [ component, config ] = dialogOpen.calls.mostRecent().args;
      expect(component).toBe(PermissionsEditDialogComponent);
      expect(config.data).toEqual(jasmine.objectContaining({
        currentUserPermissions: perms,
        item: { id: '10', requiresExplicitEntry: true, string: { title: 'Title' } },
        group: jasmine.objectContaining({ id: '7', contentType: 'group' }),
        sourceGroup: jasmine.objectContaining({ id: '3', contentType: 'group' }),
        permReceiverName: 'Alice',
        permGiverName: 'Manageable',
      }));
      dialogClosed.next(true);
      http.expectOne(r => r.params.get('descendants') === '0').flush([]);
      http.expectOne(r => r.params.get('descendants') === '1').flush([]);
    });

    it('opens the editor with no giver rights and Can enter for a hidden item, without loading it', () => {
      setup();
      flush([ grant({ source_group: manageable, item: { id: '99', type: 'Task' } }) ], []);
      editButtons()[0]!.click();
      expect(getItem).not.toHaveBeenCalled();
      expect(dialogOpen.calls.mostRecent().args[1].data).toEqual(jasmine.objectContaining({
        currentUserPermissions: { canView: 'none', canGrantView: 'none', canWatch: 'none', canEdit: 'none', isOwner: false },
        item: { id: '99', requiresExplicitEntry: true, string: { title: 'Content that you cannot view (99)' } },
      }));
    });

    it('does not open the editor and shows an error when loading the permissions fails', () => {
      setup();
      getItem.and.returnValue(throwError(() => new Error('fail')));
      flush([ grant({ source_group: manageable }) ], []);
      editButtons()[0]!.click();
      fixture.detectChanges();
      expect(dialogOpen).not.toHaveBeenCalled();
      expect(text(el())).toContain('Error while loading your permissions on this content.');
    });
  });
});
