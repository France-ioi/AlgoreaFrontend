import { TestScheduler } from 'rxjs/testing';
import { notificationWebsocketEffect } from './notification-websocket.effects';
import { websocketClientActions } from 'src/app/store/websocket';
import { notificationApiActions, notificationWebsocketActions } from './notification.actions';
import { ForumNewMessageNotification, ItemsUnlockedNotification } from 'src/app/models/notification';
import { NotificationHttpService } from 'src/app/data-access/notification.service';
import { EMPTY, of, throwError, toArray } from 'rxjs';
import { AppConfig } from 'src/app/config';
import { fromForum } from 'src/app/forum/store';
import { UnlockedItemsDialogService } from 'src/app/items/services/unlocked-items-dialog.service';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { LocaleService } from 'src/app/services/localeService';

const testScheduler = new TestScheduler((actual, expected) => {
  expect(actual).toEqual(expected);
});

const createForumNotification = (
  participantId: string,
  itemId: string,
  sk = 123
): ForumNewMessageNotification => ({
  sk,
  notificationType: 'forum.new_message',
  payload: { participantId, itemId, time: 1000, text: 'Hello', authorId: '3', uuid: 'abc' },
  readTime: undefined,
});

const enabledConfig = { featureFlags: { enableNotifications: true } } as AppConfig;
const disabledConfig = { featureFlags: { enableNotifications: false } } as AppConfig;

const itemsUnlockedNotification: ItemsUnlockedNotification = {
  sk: 321,
  notificationType: 'items-unlocked',
  payload: {
    participantId: 'p1',
    unlockSourceItemId: 'chapter-1',
    unlockedItemIds: [ 'item-a' ],
    direct: false,
  },
};

describe('notificationWebsocketEffect', () => {
  let notificationServiceSpy: jasmine.SpyObj<NotificationHttpService>;
  let unlockedItemsDialogSpy: jasmine.SpyObj<UnlockedItemsDialogService>;
  let getItemByIdSpy: jasmine.SpyObj<GetItemByIdService>;
  const localeService = { currentLang: { tag: 'fr' } } as LocaleService;

  beforeEach(() => {
    notificationServiceSpy = jasmine.createSpyObj<NotificationHttpService>(
      'NotificationHttpService',
      [ 'deleteNotification', 'markAsRead' ]
    );
    notificationServiceSpy.deleteNotification.and.returnValue(of(undefined));
    notificationServiceSpy.markAsRead.and.returnValue(of(undefined));
    unlockedItemsDialogSpy = jasmine.createSpyObj<UnlockedItemsDialogService>('UnlockedItemsDialogService', [ 'open' ]);
    getItemByIdSpy = jasmine.createSpyObj<GetItemByIdService>('GetItemByIdService', [ 'get' ]);
    getItemByIdSpy.get.and.returnValue(of({
      id: 'item-a',
      type: 'Chapter',
      string: { title: 'Chapitre 1', languageTag: 'fr' },
    } as never) as never);
  });

  function runEffect(
    actions$: Parameters<typeof notificationWebsocketEffect>[0],
    store$: Parameters<typeof notificationWebsocketEffect>[1],
    config: AppConfig = enabledConfig,
  ): ReturnType<typeof notificationWebsocketEffect> {
    return notificationWebsocketEffect(
      actions$,
      store$,
      notificationServiceSpy,
      config,
      unlockedItemsDialogSpy,
      getItemByIdSpy,
      localeService,
    );
  }

  it('does nothing when enableNotifications is false', done => {
    runEffect(EMPTY, {} as never, disabledConfig)
      .pipe(toArray())
      .subscribe({
        next: actions => {
          expect(actions.length).toEqual(0);
          done();
        },
      });
  });

  it('dispatches notificationReceived when thread is not visible', done => {
    testScheduler.run(({ hot, cold }) => {
      const notification = createForumNotification('participant1', 'item1');
      const wsMessage = { action: 'notification.new', notification };

      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      const threadStatus$ = cold('a|', { a: undefined }); // No active thread
      const store$ = { select: () => threadStatus$ } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({ notification }));
          expect(notificationServiceSpy.deleteNotification).not.toHaveBeenCalled();
          done();
        },
      });
    });
  });

  it('dispatches notificationReceived when thread is visible but different from notification', done => {
    testScheduler.run(({ hot, cold }) => {
      const notification = createForumNotification('participant1', 'item1');
      const wsMessage = { action: 'notification.new', notification };

      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      // Thread visible but different participantId/itemId
      const threadStatus$ = cold('a|', {
        a: { id: { participantId: 'other', itemId: 'other' }, visible: true, open: true },
      });
      const store$ = { select: () => threadStatus$ } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({ notification }));
          expect(notificationServiceSpy.deleteNotification).not.toHaveBeenCalled();
          done();
        },
      });
    });
  });

  it('dispatches notificationReceived when thread matches but is not visible', done => {
    testScheduler.run(({ hot, cold }) => {
      const notification = createForumNotification('participant1', 'item1');
      const wsMessage = { action: 'notification.new', notification };

      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      // Thread matches but not visible
      const threadStatus$ = cold('a|', {
        a: { id: { participantId: 'participant1', itemId: 'item1' }, visible: false, open: true },
      });
      const store$ = { select: () => threadStatus$ } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({ notification }));
          expect(notificationServiceSpy.deleteNotification).not.toHaveBeenCalled();
          done();
        },
      });
    });
  });

  it('deletes notification when thread is visible and matches notification', done => {
    testScheduler.run(({ hot, cold }) => {
      const notification = createForumNotification('participant1', 'item1', 456);
      const wsMessage = { action: 'notification.new', notification };

      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      // Thread matches and is visible
      const threadStatus$ = cold('a|', {
        a: { id: { participantId: 'participant1', itemId: 'item1' }, visible: true, open: true },
      });
      const store$ = { select: () => threadStatus$ } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(action).toEqual(notificationApiActions.notificationDeleted({ sk: 456 }));
          expect(notificationServiceSpy.deleteNotification).toHaveBeenCalledWith(456);
          done();
        },
      });
    });
  });

  it('still dispatches notificationDeleted when delete API fails', done => {
    testScheduler.run(({ hot, cold }) => {
      const notification = createForumNotification('participant1', 'item1', 789);
      const wsMessage = { action: 'notification.new', notification };

      notificationServiceSpy.deleteNotification.and.returnValue(
        cold('#', undefined, new Error('API error'))
      );

      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      const threadStatus$ = cold('a|', {
        a: { id: { participantId: 'participant1', itemId: 'item1' }, visible: true, open: true },
      });
      const store$ = { select: () => threadStatus$ } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(action).toEqual(notificationApiActions.notificationDeleted({ sk: 789 }));
          done();
        },
      });
    });
  });

  it('opens the unlock dialog and marks as read when the unlock source is on the current item path', done => {
    testScheduler.run(({ hot, cold }) => {
      const wsMessage = { action: 'notification.new', notification: itemsUnlockedNotification };
      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      const store$ = {
        select: (selector: unknown) => {
          if (selector === fromForum.selectThreadStatus) return cold('a|', { a: undefined });
          return cold('a|', { a: { contentType: 'activity', id: 'task-1', path: [ 'root', 'chapter-1' ], attemptId: '0' } });
        },
      } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(unlockedItemsDialogSpy.open).toHaveBeenCalledWith([ {
            itemId: 'item-a',
            languageTag: 'fr',
            title: 'Chapitre 1',
            type: 'Chapter',
          } ]);
          expect(notificationServiceSpy.markAsRead).toHaveBeenCalledWith(321);
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({
            notification: { ...itemsUnlockedNotification, readTime: jasmine.any(Number) as unknown as number },
          }));
          done();
        },
      });
    });
  });

  it('keeps an in-path items-unlocked notification unread when markAsRead fails', done => {
    testScheduler.run(({ hot, cold }) => {
      notificationServiceSpy.markAsRead.and.returnValue(throwError(() => new Error('mark-as-read failed')));
      const wsMessage = { action: 'notification.new', notification: itemsUnlockedNotification };
      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      const store$ = {
        select: (selector: unknown) => {
          if (selector === fromForum.selectThreadStatus) return cold('a|', { a: undefined });
          return cold('a|', { a: { contentType: 'activity', id: 'task-1', path: [ 'root', 'chapter-1' ], attemptId: '0' } });
        },
      } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(unlockedItemsDialogSpy.open).toHaveBeenCalled();
          expect(notificationServiceSpy.markAsRead).toHaveBeenCalledWith(321);
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({
            notification: itemsUnlockedNotification,
          }));
          done();
        },
      });
    });
  });

  it('opens the unlock dialog, stores, and marks read even when unlocked-item title fetches fail', done => {
    testScheduler.run(({ hot, cold }) => {
      getItemByIdSpy.get.and.returnValue(throwError(() => new Error('item fetch failed')));
      const wsMessage = { action: 'notification.new', notification: itemsUnlockedNotification };
      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      const store$ = {
        select: (selector: unknown) => {
          if (selector === fromForum.selectThreadStatus) return cold('a|', { a: undefined });
          return cold('a|', { a: { contentType: 'activity', id: 'task-1', path: [ 'root', 'chapter-1' ], attemptId: '0' } });
        },
      } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(unlockedItemsDialogSpy.open).toHaveBeenCalled();
          const openedItems = unlockedItemsDialogSpy.open.calls.mostRecent().args[0];
          expect(openedItems[0]?.itemId).toBe('item-a');
          expect(openedItems[0]?.type).not.toBe('Task');
          expect(notificationServiceSpy.markAsRead).toHaveBeenCalledWith(321);
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({
            notification: { ...itemsUnlockedNotification, readTime: jasmine.any(Number) as unknown as number },
          }));
          done();
        },
      });
    });
  });

  it('opens the unlock dialog, stores, and marks read when the title fetch stream errors', done => {
    testScheduler.run(({ hot, cold }) => {
      getItemByIdSpy.get.and.throwError('item fetch exploded');
      const wsMessage = { action: 'notification.new', notification: itemsUnlockedNotification };
      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      const store$ = {
        select: (selector: unknown) => {
          if (selector === fromForum.selectThreadStatus) return cold('a|', { a: undefined });
          return cold('a|', { a: { contentType: 'activity', id: 'task-1', path: [ 'root', 'chapter-1' ], attemptId: '0' } });
        },
      } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(unlockedItemsDialogSpy.open).toHaveBeenCalled();
          expect(notificationServiceSpy.markAsRead).toHaveBeenCalledWith(321);
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({
            notification: { ...itemsUnlockedNotification, readTime: jasmine.any(Number) as unknown as number },
          }));
          done();
        },
        error: () => {
          fail('in-path unlock handling must not fail the websocket effect');
          done();
        },
      });
    });
  });

  it('keeps an out-of-path items-unlocked notification unread and does not open the dialog', done => {
    testScheduler.run(({ hot, cold }) => {
      const wsMessage = { action: 'notification.new', notification: itemsUnlockedNotification };
      const actions$ = hot('-a|', {
        a: websocketClientActions.messageReceived({ message: wsMessage }),
      });
      const store$ = {
        select: (selector: unknown) => {
          if (selector === fromForum.selectThreadStatus) return cold('a|', { a: undefined });
          return cold('a|', { a: { contentType: 'activity', id: 'other-task', path: [ 'root' ], attemptId: '0' } });
        },
      } as never;

      runEffect(actions$, store$).subscribe({
        next: action => {
          expect(action).toEqual(notificationWebsocketActions.notificationReceived({ notification: itemsUnlockedNotification }));
          expect(unlockedItemsDialogSpy.open).not.toHaveBeenCalled();
          expect(notificationServiceSpy.markAsRead).not.toHaveBeenCalled();
          done();
        },
      });
    });
  });
});
