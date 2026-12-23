import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { EMPTY, ReplaySubject } from 'rxjs';
import { itemRoute } from 'src/app/models/routing/item-route';
import { ActivityNavTreeService } from 'src/app/services/navigation/item-nav-tree.service';
import { AskHintService } from '../data-access/ask-hint.service';
import { Task } from '../api/task-proxy';
import { DeviceProxyService } from './device-proxy.service';
import { ItemLoadedTaskRegistry, LoadedItemTask } from './item-loaded-task-registry';
import { ItemTaskAnswerService } from './item-task-answer.service';
import { ItemTaskInitService } from './item-task-init.service';
import { ItemTaskService } from './item-task.service';
import { ItemTaskViewsService } from './item-task-views.service';

describe('ItemTaskService loaded-task snapshot', () => {
  function snapshotFor(readOnly: boolean): LoadedItemTask | null {
    const loadedTask$ = new ReplaySubject<Task>(1);
    const savesEditorHistory$ = new ReplaySubject<boolean>(1);
    const task = {} as Task;
    const registry = new ItemLoadedTaskRegistry();
    const idle = { error$: EMPTY, scoreChange$: EMPTY, unlockedItems$: EMPTY, autoSaveResult$: EMPTY };

    TestBed.configureTestingModule({
      providers: [
        ItemTaskService,
        { provide: ItemLoadedTaskRegistry, useValue: registry },
        {
          provide: ItemTaskInitService,
          useValue: {
            initError$: EMPTY,
            urlError$: EMPTY,
            apiVersionError$: EMPTY,
            task$: EMPTY,
            loadedTask$,
            iframeSrc$: EMPTY,
            savesEditorHistory$,
            initialized: false,
            configure: (): void => undefined,
            initTask: (): void => undefined,
          },
        },
        { provide: ItemTaskAnswerService, useValue: idle },
        {
          provide: ItemTaskViewsService,
          useValue: { error$: EMPTY, views$: EMPTY, display$: EMPTY, activeView$: EMPTY },
        },
        { provide: ActivityNavTreeService, useValue: { navigationNeighbors$: EMPTY } },
        { provide: Location, useValue: {} },
        { provide: AskHintService, useValue: {} },
        { provide: DeviceProxyService, useValue: { disconnectTask: (): void => undefined } },
      ],
    });

    const service = TestBed.inject(ItemTaskService);
    service.configure(
      itemRoute('activity', '1', { attemptId: '7', path: [] }),
      'http://example.com/task',
      '7',
      { readOnly, initialAnswer: null },
    );
    service.initTask(document.createElement('iframe'));
    loadedTask$.next(task);
    savesEditorHistory$.next(true);

    let snapshot: LoadedItemTask | null = null;
    registry.snapshot$.subscribe(value => {
      snapshot = value;
    });
    return snapshot;
  }

  it('records readOnly when the task was given a read-only config', () => {
    expect(snapshotFor(true)?.readOnly).toBeTrue();
  });

  it('records readOnly when the task was given an editable config', () => {
    expect(snapshotFor(false)?.readOnly).toBeFalse();
  });
});
