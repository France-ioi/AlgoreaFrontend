import { TestScheduler } from 'rxjs/testing';
import { ForumNewMessageNotification, ItemsUnlockedNotification } from 'src/app/models/notification';
import { Store } from '@ngrx/store';
import { CurrentContentService } from 'src/app/services/current-content.service';
import { fromItemContent } from 'src/app/items/store';
import { notificationWebsocketActions } from './notification.actions';
import { refreshProgressOnItemsUnlockedEffect } from './notification-progress.effects';

const testScheduler = new TestScheduler((actual, expected) => {
  expect(actual).toEqual(expected);
});

const itemsUnlockedNotification: ItemsUnlockedNotification = {
  sk: 4,
  notificationType: 'items-unlocked',
  payload: {
    participantId: 'p1',
    unlockSourceItemId: 'chapter-1',
    unlockedItemIds: [ 'item-a' ],
    direct: false,
  },
};

const forumNotification: ForumNewMessageNotification = {
  sk: 1,
  notificationType: 'forum.new_message',
  payload: {
    participantId: 'p1',
    itemId: 'i1',
    time: 1000,
    text: 'Hello',
    authorId: 'a1',
    uuid: 'u1',
  },
};

describe('refreshProgressOnItemsUnlockedEffect', () => {
  it('reloads nav and current item progress when an items-unlocked notification arrives', () => {
    testScheduler.run(({ hot, flush }) => {
      const currentContent = jasmine.createSpyObj<CurrentContentService>('CurrentContentService', [ 'forceNavMenuReload' ]);
      const store = jasmine.createSpyObj<Store>('Store', [ 'dispatch' ]);
      const actions$ = hot('-a-|', {
        a: notificationWebsocketActions.notificationReceived({ notification: itemsUnlockedNotification }),
      });

      refreshProgressOnItemsUnlockedEffect(actions$, currentContent, store as never).subscribe();
      flush();

      expect(currentContent.forceNavMenuReload).toHaveBeenCalledTimes(1);
      expect(store.dispatch).toHaveBeenCalledWith(fromItemContent.itemByIdPageActions.refresh());
    });
  });

  it('does not reload progress for other notification types', () => {
    testScheduler.run(({ hot, flush }) => {
      const currentContent = jasmine.createSpyObj<CurrentContentService>('CurrentContentService', [ 'forceNavMenuReload' ]);
      const store = jasmine.createSpyObj<Store>('Store', [ 'dispatch' ]);
      const actions$ = hot('-a-|', {
        a: notificationWebsocketActions.notificationReceived({ notification: forumNotification }),
      });

      refreshProgressOnItemsUnlockedEffect(actions$, currentContent, store as never).subscribe();
      flush();

      expect(currentContent.forceNavMenuReload).not.toHaveBeenCalled();
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });
});
