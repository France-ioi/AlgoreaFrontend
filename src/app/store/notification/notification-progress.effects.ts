import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { filter, tap } from 'rxjs';
import { isItemsUnlockedNotification } from 'src/app/models/notification';
import { CurrentContentService } from 'src/app/services/current-content.service';
import { notificationWebsocketActions } from './notification.actions';

/**
 * Ancestor scores and newly unlocked children lag behind save-grade until background
 * propagation finishes. An items.unlocked notification is the signal that those writes
 * have landed, so the left nav can catch up without a later navigation.
 */
export const refreshProgressOnItemsUnlockedEffect = createEffect(
  (
    actions$ = inject(Actions),
    currentContent = inject(CurrentContentService),
  ) => actions$.pipe(
    ofType(notificationWebsocketActions.notificationReceived),
    filter(({ notification }) => isItemsUnlockedNotification(notification)),
    tap(() => {
      currentContent.forceNavMenuReload();
    }),
  ),
  { functional: true, dispatch: false },
);
