import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, mergeMap, of, take, tap, withLatestFrom } from 'rxjs';
import { isDisplayableNotification, isItemsUnlockedNotification } from 'src/app/models/notification';
import { isUnlockSourceOnCurrentItemPath } from 'src/app/models/notification-display';
import { MessageService } from 'src/app/services/message.service';
import { NotificationInteractionService } from 'src/app/services/notification-interaction.service';
import { fromCurrentContent } from 'src/app/store/navigation/current-content/current-content.store';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { LocaleService } from 'src/app/services/localeService';
import { notificationWebsocketActions } from './notification.actions';
import { toastMessageForNotification } from './notification-toast';
import { fetchUnlockedItems$ } from 'src/app/items/services/fetch-unlocked-items';

/**
 * Shows a toast for every displayable notification by default.
 * Click runs the shared activate path (forum → open thread; export → download/clear).
 * Dismiss (X) only hides the toast; the notification stays in the bell.
 * In-path items-unlocked notifications open the unlock dialog instead of a toast.
 */
export const showNotificationToastEffect = createEffect(
  (
    actions$ = inject(Actions),
    messageService = inject(MessageService),
    notificationInteraction = inject(NotificationInteractionService),
    store$ = inject(Store),
    getItemById = inject(GetItemByIdService),
    locale = inject(LocaleService),
  ) => actions$.pipe(
    ofType(notificationWebsocketActions.notificationReceived),
    withLatestFrom(store$.select(fromCurrentContent.selectContentRoute)),
    mergeMap(([{ notification }, route ]) => {
      if (
        isItemsUnlockedNotification(notification) &&
        isUnlockSourceOnCurrentItemPath(notification.payload.unlockSourceItemId, route)
      ) {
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
