import { Result } from '../../models/attempts';
import { buildAttemptRows } from '../item-attempts/attempt-rows';
import { HistoryListRow } from './history-list-merge';

export type HistoryViewMode = 'events' | 'events_and_edits';

export function historyModeOptions(attemptNumber: number | null): { label: string, value: HistoryViewMode }[] {
  const editsLabel = attemptNumber === null
    ? $localize`Events & Edits`
    : $localize`Events & Edits of attempt #${attemptNumber}:attemptNumber:`;
  return [
    { label: $localize`Events only`, value: 'events' },
    { label: editsLabel, value: 'events_and_edits' },
  ];
}

/** Attempt number as on the Attempts tab, or null when the label should omit it. */
export function attemptNumberForLabel(results: Result[] | undefined, attemptId: string | undefined): number | null {
  if (!results || results.length <= 1 || attemptId === undefined) return null;
  const row = buildAttemptRows(results, attemptId).find(r => r.result.attemptId === attemptId);
  return row?.number ?? null;
}

/** Newest-first event list → attempt id of the first event row. */
export function newestActivityLogAttemptId(rows: HistoryListRow[]): string | undefined {
  const eventRow = rows.find(row => row.kind === 'event');
  return eventRow?.kind === 'event' ? eventRow.event.attemptId : undefined;
}
