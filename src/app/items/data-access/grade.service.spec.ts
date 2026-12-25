import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { APPCONFIG } from 'src/app/config';
import { GradeService } from './grade.service';

describe('GradeService', () => {
  let service: GradeService;
  let http: HttpTestingController;
  const apiUrl = 'http://api.test';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APPCONFIG, useValue: { apiUrl } },
      ],
    });
    service = TestBed.inject(GradeService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts displays_unlocks true when the caller already shows direct unlocks', () => {
    service.save('task-token', 'answer-token', 80, 'score-token', true).subscribe();

    const request = http.expectOne(`${apiUrl}/items/save-grade`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(jasmine.objectContaining({
      task_token: 'task-token',
      answer_token: 'answer-token',
      score: 80,
      score_token: 'score-token',
      displays_unlocks: true,
    }));
    request.flush({
      success: true,
      message: 'created',
      data: { validated: false, unlocked_items: [] },
    });
  });

  it('posts displays_unlocks false when the caller does not show unlocks', () => {
    service.save('task-token', 'answer-token', 80, 'score-token').subscribe();

    const request = http.expectOne(`${apiUrl}/items/save-grade`);
    expect(request.request.body).toEqual(jasmine.objectContaining({
      displays_unlocks: false,
    }));
    request.flush({
      success: true,
      message: 'created',
      data: { validated: false, unlocked_items: [] },
    });
  });

  it('decodes unlocked items from the save-grade response', () => {
    let unlockedType: string | undefined;
    service.save('task-token', 'answer-token', 100, 'score-token', true).subscribe(result => {
      unlockedType = result.unlockedItems[0]?.type;
    });

    const request = http.expectOne(`${apiUrl}/items/save-grade`);
    request.flush({
      success: true,
      message: 'created',
      data: {
        validated: true,
        unlocked_items: [ {
          item_id: '42',
          language_tag: 'fr',
          title: 'Chapitre suivant',
          type: 'Chapter',
        } ],
      },
    });

    expect(unlockedType).toBe('Chapter');
  });
});
