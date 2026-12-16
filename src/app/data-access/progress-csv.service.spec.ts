import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { APPCONFIG } from '../config';
import { ProgressCSVService } from './progress-csv.service';

describe('ProgressCSVService', () => {
  let service: ProgressCSVService;
  let httpTestingController: HttpTestingController;
  const apiUrl = 'http://mock.api';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APPCONFIG, useValue: { apiUrl } },
      ],
    });
    service = TestBed.inject(ProgressCSVService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('requests the first-attempt CSV', () => {
    service.getCSVData('42', 'user', [ '210' ], 'first').subscribe();
    httpTestingController.expectOne(`${apiUrl}/groups/42/user-progress-csv?parent_item_ids=210&attempt_view=first`).flush('a;b');
  });

  it('omits attempt_view for the best CSV', () => {
    service.getCSVData('42', 'group', [ '210' ], 'best').subscribe();
    httpTestingController.expectOne(`${apiUrl}/groups/42/group-progress-csv?parent_item_ids=210`).flush('a;b');
  });
});
