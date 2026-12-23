import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { catchError, EMPTY, filter, map, mergeMap, Observable, of, withLatestFrom } from 'rxjs';
import { UnlockedItems } from 'src/app/items/data-access/grade.service';
import { websocketClientActions } from 'src/app/store/websocket';
import {
  isForumNewMessageNotification,
  isItemsUnlockedNotification,
  isNotificationWsMessage,
  ItemsUnlockedNotification,
  NotificationWsMessage,
  notificationWsMessageSchema,
} from 'src/app/models/notification';
import { isUnlockSourceOnCurrentItemPath } from 'src/app/models/notification-display';
import { reportAnError } from 'src/app/utils/error-handling/error-reporting';
import { notificationApiActions, notificationWebsocketActions } from './notification.actions';
import { fromForum } from 'src/app/forum/store';
import { NotificationHttpService } from 'src/app/data-access/notification.service';
import { APPCONFIG } from 'src/app/config';
import { UnlockedItemsDialogService } from 'src/app/items/services/unlocked-items-dialog.service';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { LocaleService } from 'src/app/services/localeService';
import { fromCurrentContent } from 'src/app/store/navigation/current-content/current-content.store';
import { fetchUnlockedItems$ } from 'src/app/items/services/fetch-unlocked-items';

/**
 * Handles incoming WebSocket notifications.
 * If the notification is about a thread that is currently visible, it is deleted immediately
 * instead of being added to the list. This handles race conditions where the backend might
 * send a notification for a thread that the user has already opened.
 * Note: The backend should not send notifications for threads the user is viewing, but we
 * handle this case defensively.
 *
 * An items-unlocked notification whose unlock source is on the current item path opens the
 * unlock dialog and is marked as read; the panel entry is kept.
 */
export const notificationWebsocketEffect = createEffect(
  (
    actions$ = inject(Actions),
    store$ = inject(Store),
    notificationService = inject(NotificationHttpService),
    config = inject(APPCONFIG),
    unlockedItemsDialog = inject(UnlockedItemsDialogService),
    getItemById = inject(GetItemByIdService),
    locale = inject(LocaleService),
  ) => (config.featureFlags.enableNotifications ?
    actions$.pipe(
      ofType(websocketClientActions.messageReceived),
      filter(({ message }) => isNotificationWsMessage(message)),
      map(({ message }) => {
        const result = notificationWsMessageSchema.safeParse(message);
        if (!result.success) {
          reportAnError(result.error);
          return undefined;
        }
        return result.data;
      }),
      filter((msg): msg is NotificationWsMessage => msg !== undefined),
      withLatestFrom(
        store$.select(fromForum.selectThreadStatus),
        store$.select(fromCurrentContent.selectContentRoute),
      ),
      mergeMap(([ wsMessage, threadStatus, route ]) => {
        const notification = wsMessage.notification;

        // Check if notification is about the currently visible thread
        if (
          isForumNewMessageNotification(notification) &&
          threadStatus?.visible &&
          threadStatus.id.participantId === notification.payload.participantId &&
          threadStatus.id.itemId === notification.payload.itemId
        ) {
          // Delete immediately instead of adding
          return notificationService.deleteNotification(notification.sk).pipe(
            map(() => notificationApiActions.notificationDeleted({ sk: notification.sk })),
            catchError(() => of(notificationApiActions.notificationDeleted({ sk: notification.sk }))),
          );
        }

        if (
          isItemsUnlockedNotification(notification) &&
          isUnlockSourceOnCurrentItemPath(notification.payload.unlockSourceItemId, route)
        ) {
          return announceInPathUnlock$(
            notification,
            notificationService,
            unlockedItemsDialog,
            getItemById,
            locale.currentLang?.tag,
          );
        }

        // Normal flow: add notification
        return of(notificationWebsocketActions.notificationReceived({ notification }));
      }),
    ) : EMPTY),
  { functional: true }
);

function announceInPathUnlock$(
  notification: ItemsUnlockedNotification,
  notificationService: NotificationHttpService,
  unlockedItemsDialog: UnlockedItemsDialogService,
  getItemById: GetItemByIdService,
  languageTag: string | undefined,
): Observable<ReturnType<typeof notificationWebsocketActions.notificationReceived>> {
  const readNotification: ItemsUnlockedNotification = { ...notification, readTime: Date.now() };
  const fallbackItems: UnlockedItems = notification.payload.unlockedItemIds.map(itemId => ({
    itemId,
    languageTag: languageTag ?? '',
    title: null,
    type: 'Task',
  }));
  return fetchUnlockedItems$(notification.payload.unlockedItemIds, getItemById, languageTag).pipe(
    catchError(() => of(fallbackItems)),
    mergeMap(items => {
      unlockedItemsDialog.open(items);
      return notificationService.markAsRead(notification.sk).pipe(
        catchError(() => of(undefined)),
        map(() => notificationWebsocketActions.notificationReceived({ notification: readNotification })),
      );
    }),
  );
}
