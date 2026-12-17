import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { APPCONFIG } from '../config';
import { GetGroupProgressService } from './get-group-progress.service';

describe('GetGroupProgressService', () => {
  let service: GetGroupProgressService;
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
    service = TestBed.inject(GetGroupProgressService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('requests the first-attempt user progress and decodes the attempt of each cell', () => {
    let attemptIds: (string | null | undefined)[] | undefined;
    service.getUsersProgress('42', [ '210' ], { attemptView: 'first' }).subscribe(progress => {
      attemptIds = progress.map(p => p.attemptId);
    });

    const req = httpTestingController.expectOne(`${apiUrl}/groups/42/user-progress?parent_item_ids=210&attempt_view=first`);
    req.flush([ {
      group_id: '1', item_id: '210', attempt_id: '7', hints_requested: 0, latest_activity_at: null,
      score: 50, submissions: 1, time_spent: 10, validated: false,
    } ]);
    expect(attemptIds).toEqual([ '7' ]);
  });

  it('decodes the participant of a first-attempt user progress cell', () => {
    let cells: { participantId: string | null | undefined, attemptId: string | null | undefined }[] | undefined;
    service.getUsersProgress('42', [ '210' ], { attemptView: 'first' }).subscribe(progress => {
      cells = progress.map(p => ({ participantId: p.participantId, attemptId: p.attemptId }));
    });

    httpTestingController.expectOne(`${apiUrl}/groups/42/user-progress?parent_item_ids=210&attempt_view=first`).flush([
      {
        group_id: '55', item_id: '210', participant_id: '55', attempt_id: '1', hints_requested: 0,
        latest_activity_at: null, score: 40, submissions: 2, time_spent: 10, validated: false,
      },
      {
        group_id: '55', item_id: '110', participant_id: '60', attempt_id: '1', hints_requested: 0,
        latest_activity_at: null, score: 30, submissions: 1, time_spent: 10, validated: false,
      },
    ]);
    expect(cells).toEqual([
      { participantId: '55', attemptId: '1' },
      { participantId: '60', attemptId: '1' },
    ]);
  });

  it('decodes the first-attempt user progress of cells without any attempt', () => {
    let attemptIds: (string | null | undefined)[] | undefined;
    service.getUsersProgress('42', [ '210' ], { attemptView: 'first' }).subscribe(progress => {
      attemptIds = progress.map(p => p.attemptId);
    });

    httpTestingController.expectOne(`${apiUrl}/groups/42/user-progress?parent_item_ids=210&attempt_view=first`).flush([ {
      group_id: '1', item_id: '210', participant_id: null, attempt_id: null, hints_requested: 0, latest_activity_at: null,
      score: 0, submissions: 0, time_spent: 0, validated: false,
    } ]);
    expect(attemptIds).toEqual([ null ]);
  });

  it('omits attempt_view in best mode', () => {
    service.getUsersProgress('42', [ '210' ], { attemptView: 'best' }).subscribe();
    httpTestingController.expectOne(`${apiUrl}/groups/42/user-progress?parent_item_ids=210`).flush([]);
  });

  it('requests the first-attempt team and group progress', () => {
    service.getTeamsProgress('42', [ '210' ], { attemptView: 'first' }).subscribe();
    service.getGroupsProgress('42', [ '210' ], { attemptView: 'first' }).subscribe();
    httpTestingController.expectOne(`${apiUrl}/groups/42/team-progress?parent_item_ids=210&attempt_view=first`).flush([]);
    httpTestingController.expectOne(`${apiUrl}/groups/42/group-progress?parent_item_ids=210&attempt_view=first`).flush([]);
  });
});
