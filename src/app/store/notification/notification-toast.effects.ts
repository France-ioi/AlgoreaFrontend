import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { map, mergeMap, of, take, tap } from 'rxjs';
import { isDisplayableNotification, isItemsUnlockedNotification } from 'src/app/models/notification';
import { MessageService } from 'src/app/services/message.service';
import { NotificationInteractionService } from 'src/app/services/notification-interaction.service';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { LocaleService } from 'src/app/services/localeService';
import { notificationWebsocketActions } from './notification.actions';
import { toastMessageForNotification } from './notification-toast';
import { fetchUnlockedItems$ } from 'src/app/items/services/fetch-unlocked-items';

/**
 * Shows a toast for every displayable notification by default.
 * Click runs the shared activate path (forum → open thread; export → download/clear).
 * Dismiss (X) only hides the toast; the notification stays in the bell.
 * In-path items-unlocked notifications are marked read when the websocket effect opens
 * the unlock dialog; a later route change must not toast that same unlock.
 */
export const showNotificationToastEffect = createEffect(
  (
    actions$ = inject(Actions),
    messageService = inject(MessageService),
    notificationInteraction = inject(NotificationInteractionService),
    getItemById = inject(GetItemByIdService),
    locale = inject(LocaleService),
  ) => actions$.pipe(
    ofType(notificationWebsocketActions.notificationReceived),
    mergeMap(({ notification }) => {
      if (isItemsUnlockedNotification(notification) && notification.readTime !== undefined) {
        return of(undefined);
      }

      const titles$ = isItemsUnlockedNotification(notification)
        ? fetchUnlockedItems$(notification.payload.unlockedItemIds, getItemById, locale.currentLang?.tag).pipe(
          map(items => items.map(item => item.title ?? '').filter(title => title.length > 0)),
        )
        : of([] as string[]);

      return titles$.pipe(
        tap(titles => {
          const message = toastMessageForNotification(notification, titles);
          if (!message) return;

          if (isDisplayableNotification(notification)) {
            message.onClick = (): void => {
              notificationInteraction.activate$(notification).pipe(take(1)).subscribe();
            };
          }

          messageService.add(message);
        }),
      );
    }),
  ),
  { functional: true, dispatch: false },
);
