import { attemptNumberForLabel, newestActivityLogAttemptId } from './history-view-mode';
import { Result } from '../../models/attempts';
import { ActivityLogs } from 'src/app/data-access/activity-log.service';
import { HistoryListRow } from './history-list-merge';

function result(attemptId: string, startedAt: string): Result {
  return {
    attemptId,
    latestActivityAt: new Date(startedAt),
    score: 0,
    validated: false,
    startedAt: new Date(startedAt),
    endedAt: null,
    allowsSubmissionsUntil: new Date('9999-12-31T00:00:00Z'),
  };
}

describe('history view captions', () => {
  describe('attemptNumberForLabel', () => {
    it('returns null for a single attempt', () => {
      expect(attemptNumberForLabel([ result('0', '2024-01-01T00:00:00Z') ], '0')).toBeNull();
    });

    it('returns the 1-based Attempts-tab number when there are several attempts', () => {
      const results = [
        result('b', '2024-01-02T00:00:00Z'),
        result('a', '2024-01-01T00:00:00Z'),
      ];
      expect(attemptNumberForLabel(results, 'b')).toBe(2);
      expect(attemptNumberForLabel(results, 'a')).toBe(1);
    });
  });

  describe('newestActivityLogAttemptId', () => {
    it('reads the newest event row attempt id', () => {
      const event = { attemptId: '9' } as ActivityLogs[number];
      const rows: HistoryListRow[] = [
        { kind: 'event', at: new Date('2024-06-02T00:00:00Z'), event },
      ];
      expect(newestActivityLogAttemptId(rows)).toBe('9');
      expect(newestActivityLogAttemptId([])).toBeUndefined();
    });
  });
});
