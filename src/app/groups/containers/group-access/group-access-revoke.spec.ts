import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { APPCONFIG } from 'src/app/config';
import { selectObservedGroupRouteAsItemRouteParameter } from 'src/app/models/routing/item-route-observation-selector';
import { ActionFeedbackService } from 'src/app/services/action-feedback.service';
import { GroupAccessComponent } from './group-access.component';

const source = { id: '3', name: 'Source', current_user_can_grant_group_access: true };
const hiddenGrant = {
  source_group: source,
  group: { id: '7', name: 'Receiver' },
  item: { id: '99', type: 'Task' },
  permissions: {
    can_view: 'content', can_grant_view: 'content', can_watch: 'answer', can_edit: 'all', is_owner: true,
    can_make_session_official: true, can_enter_from: '2024-01-01T00:00:00Z', can_enter_until: '2024-02-01T00:00:00Z',
    can_request_help_to: null,
  },
};
const grantListUrl = '/api/groups/1/granted_permissions';
const grantUrl = '/api/groups/3/permissions/7/99';
const minimumPermissions = {
  can_view: 'none', can_grant_view: 'none', can_watch: 'none', can_edit: 'none',
  can_make_session_official: false, is_owner: false, can_enter_from: '9999-12-31T23:59:59.000Z',
};

describe('Revoking a grant on the Group Access tab', () => {
  let fixture: ComponentFixture<GroupAccessComponent>;
  let http: HttpTestingController;
  let feedback: jasmine.SpyObj<ActionFeedbackService>;
  let overlay: HTMLElement;

  beforeEach(() => {
    feedback = jasmine.createSpyObj<ActionFeedbackService>('ActionFeedbackService', [ 'success', 'error' ]);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideMockStore(),
        { provide: APPCONFIG, useValue: { apiUrl: '/api', redirects: {} } },
        { provide: ActionFeedbackService, useValue: feedback },
      ],
    });
    TestBed.inject(MockStore).overrideSelector(selectObservedGroupRouteAsItemRouteParameter, {});
    http = TestBed.inject(HttpTestingController);
    overlay = TestBed.inject(OverlayContainer).getContainerElement();
    fixture = TestBed.createComponent(GroupAccessComponent);
    fixture.componentRef.setInput('group', { id: '1', name: 'Group', currentUserCanGrantGroupAccess: true });
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  function flushLists(whole: unknown[], descendants: unknown[]): void {
    http.expectOne(r => r.url === grantListUrl && r.params.get('descendants') === '0').flush(whole);
    http.expectOne(r => r.url === grantListUrl && r.params.get('descendants') === '1').flush(descendants);
    fixture.detectChanges();
  }

  function buttons(): HTMLButtonElement[] {
    const root: HTMLElement = fixture.nativeElement;
    return Array.from(root.querySelectorAll<HTMLButtonElement>('[data-testid=revoke-grant]'));
  }

  function clickDialogButton(label: string): void {
    const button = Array.from(overlay.querySelectorAll('button')).find(b => b.textContent?.trim() === label);
    expect(button).withContext(label).toBeDefined();
    button!.click();
    fixture.detectChanges();
  }

  function confirm(): TestRequest {
    buttons()[0]!.click();
    fixture.detectChanges();
    http.expectNone(() => true);
    clickDialogButton('Revoke grant');
    return http.expectOne({ method: 'PUT', url: grantUrl });
  }

  it('only offers revocation next to the pencil on editable grants and does nothing on cancellation', () => {
    const readOnlyGrant = {
      ...hiddenGrant,
      source_group: { id: '4', name: 'Other source', current_user_can_grant_group_access: false },
    };
    flushLists([ readOnlyGrant ], [ hiddenGrant ]);
    expect(buttons().length).toBe(1);
    const button = buttons()[0]!;
    expect(button.previousElementSibling?.getAttribute('data-testid')).toBe('edit-grant');
    expect(button.querySelector('.ph-trash')).not.toBeNull();
    expect(button.getAttribute('aria-label')).toContain('Content that you cannot view (99) given to Receiver by Source');

    button.click();
    fixture.detectChanges();
    expect(overlay.textContent).toContain('Content that you cannot view (99)');
    expect(overlay.textContent).toContain('Receiver');
    expect(overlay.textContent).toContain('Source');
    clickDialogButton('Cancel');
    http.expectNone(() => true);
    expect(feedback.success).not.toHaveBeenCalled();
    expect(feedback.error).not.toHaveBeenCalled();
  });

  it('resets the selected grant only and reloads both lists after success', () => {
    const otherGrant = { ...hiddenGrant, source_group: { ...source, id: '4' } };
    flushLists([], [ hiddenGrant, otherGrant ]);

    const request = confirm();
    expect(JSON.parse(request.request.serializeBody() as string)).toEqual(minimumPermissions);
    expect(buttons().every(button => button.disabled)).toBeTrue();
    http.expectNone(() => true);
    request.flush({ success: true, message: 'updated' });

    expect(feedback.success).toHaveBeenCalledWith('Grant successfully revoked.');
    expect(feedback.error).not.toHaveBeenCalled();
    flushLists([], [ otherGrant ]);
    expect(buttons().length).toBe(1);
    expect(buttons()[0]!.disabled).toBeFalse();
  });

  it('names the visible title, an untitled item, and the grant chosen among several on one item', () => {
    const visible = {
      ...hiddenGrant,
      item: { id: '10', type: 'Task', string: { title: 'Visible task', language_tag: 'en' } },
    };
    const sameItemOtherGrant = {
      ...visible,
      group: { id: '8', name: 'Other receiver' },
      source_group: { ...source, id: '4', name: 'Other source' },
    };
    const untitled = {
      ...hiddenGrant,
      item: { id: '11', type: 'Task', string: { title: null, language_tag: 'en' } },
      group: { id: '9', name: 'Descendant' },
      source_group: { ...source, name: 'Descendant source' },
    };
    flushLists([ visible, sameItemOtherGrant ], [ untitled ]);
    expect(buttons().length).toBe(3);

    buttons()[1]!.click();
    fixture.detectChanges();
    expect(overlay.textContent).toContain('Visible task');
    expect(overlay.textContent).toContain('Other receiver');
    expect(overlay.textContent).toContain('Other source');
    expect(overlay.textContent).not.toContain('given to Receiver by Source');
    clickDialogButton('Cancel');

    const untitledButton = buttons().find(button => button.getAttribute('aria-label')?.includes('Content (11)'));
    expect(untitledButton).withContext('untitled item revoke').toBeDefined();
    untitledButton!.click();
    fixture.detectChanges();
    expect(overlay.textContent).toContain('Content (11)');
    expect(overlay.textContent).toContain('Descendant source');
    clickDialogButton('Cancel');
    http.expectNone(() => true);
  });

  it('clears a help group explicitly and reloads both lists after a rejected update', () => {
    const helpGrant = { ...hiddenGrant, permissions: { ...hiddenGrant.permissions, can_request_help_to: '8' } };
    flushLists([ helpGrant ], []);

    const request = confirm();
    expect(JSON.parse(request.request.serializeBody() as string)).toEqual({
      ...minimumPermissions, can_request_help_to: { id: null },
    });
    request.flush({ success: false }, { status: 400, statusText: 'Bad Request' });

    expect(feedback.error).toHaveBeenCalledWith('The grant could not be revoked.');
    expect(feedback.success).not.toHaveBeenCalled();
    flushLists([ helpGrant ], []);
    expect(buttons()[0]!.disabled).toBeFalse();
  });
});
