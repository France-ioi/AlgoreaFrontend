import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task } from '../api/task-proxy';

export interface LoadedItemTask {
  task: Task,
  attemptId: string,
  /** True when negotiated ≥ 3 and metadata.savesHistory. Undefined until metadata is known. */
  savesEditorHistory: boolean | undefined,
  /**
   * Set when the iframe was loaded with an observed-user (or answer) token for that participant.
   * Undefined means the signed-in user's own token — must not count as the observed user's task.
   */
  participantId?: string,
  /** The read-only flag of the config this task was actually given. */
  readOnly: boolean,
}

/**
 * Bridges the task iframe (ItemDisplay / ItemTaskService) to sibling tabs such as History.
 * Provided on the item host so both the display and the log view share one instance.
 * Snapshot is one-shot at `task.load` (not live-synced to later `attemptId` changes).
 */
@Injectable()
export class ItemLoadedTaskRegistry {
  private readonly loaded$ = new BehaviorSubject<LoadedItemTask | null>(null);

  readonly snapshot$: Observable<LoadedItemTask | null> = this.loaded$.asObservable();

  set(value: LoadedItemTask): void {
    this.loaded$.next(value);
  }

  clear(): void {
    this.loaded$.next(null);
  }
}
