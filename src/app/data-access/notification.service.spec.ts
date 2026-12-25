import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { BehaviorSubject, of } from 'rxjs';
import { APPCONFIG } from '../config';
import { IdentityTokenService } from '../services/auth/identity-token.service';
import { Notification } from '../models/notification';
import { NotificationHttpService } from './notification.service';

describe('NotificationHttpService', () => {
  let service: NotificationHttpService;
  let httpTestingController: HttpTestingController;

  const slsApiUrl = 'http://mock.sls';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: APPCONFIG, useValue: { apiUrl: 'http://mock.api', slsApiUrl } },
        { provide: IdentityTokenService, useValue: { identityToken$: of('mock-token') } },
      ],
    });
    service = TestBed.inject(NotificationHttpService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should retry getNotifications on a transient 503 and succeed on the second attempt', () => {
    jasmine.clock().install();
    try {
      let result: Notification[] | undefined;
      let error: unknown;
      service.getNotifications().subscribe({
        next: notifications => {
          result = notifications;
        },
        error: err => {
          error = err;
        },
      });

      const firstReq = httpTestingController.expectOne(`${slsApiUrl}/notifications`);
      expect(firstReq.request.method).toBe('GET');
      firstReq.flush('', { status: 503, statusText: 'Service Unavailable' });

      jasmine.clock().tick(200);

      const secondReq = httpTestingController.expectOne(`${slsApiUrl}/notifications`);
      expect(secondReq.request.method).toBe('GET');
      secondReq.flush({ notifications: [] });

      expect(error).toBeUndefined();
      expect(result).toEqual([]);
    } finally {
      jasmine.clock().uninstall();
    }
  });

  it('markAsRead sends { read: true } and accepts { status: ok }', () => {
    let completed = false;
    service.markAsRead(42).subscribe({
      complete: () => {
        completed = true;
      },
    });

    const req = httpTestingController.expectOne(`${slsApiUrl}/notifications/42/mark-as-read`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ read: true });
    req.flush({ status: 'ok' });

    expect(completed).toBeTrue();
  });

  it('markAsRead errors when the response is not { status: ok }', () => {
    let error: unknown;
    service.markAsRead(42).subscribe({
      error: err => {
        error = err;
      },
    });

    const req = httpTestingController.expectOne(`${slsApiUrl}/notifications/42/mark-as-read`);
    req.flush({ success: true });

    expect(error).toBeDefined();
  });

  it('deleteNotification completes after one delete even when identityToken$ stays open', () => {
    const token$ = new BehaviorSubject('mock-token');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr(), withInterceptorsFromDi()),
        provideHttpClientTesting(),
        { provide: APPCONFIG, useValue: { apiUrl: 'http://mock.api', slsApiUrl } },
        { provide: IdentityTokenService, useValue: { identityToken$: token$.asObservable() } },
      ],
    });
    const oneShotService = TestBed.inject(NotificationHttpService);
    const http = TestBed.inject(HttpTestingController);

    let completed = false;
    oneShotService.deleteNotification(42).subscribe({
      complete: () => {
        completed = true;
      },
    });

    const req = http.expectOne(`${slsApiUrl}/notifications/42`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ success: true });

    expect(completed).toBeTrue();
    token$.next('other-token');
    http.expectNone(`${slsApiUrl}/notifications/42`);
    http.verify();
  });
});
