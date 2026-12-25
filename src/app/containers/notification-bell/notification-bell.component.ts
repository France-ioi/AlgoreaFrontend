import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { CdkMenu, CdkMenuItem, CdkMenuTrigger } from '@angular/cdk/menu';
import { Store } from '@ngrx/store';
import { fromNotification, notificationApiActions } from '../../store/notification';
import { LoadingComponent } from 'src/app/ui-components/loading/loading.component';
import { ErrorComponent } from 'src/app/ui-components/error/error.component';
import { RelativeTimeComponent } from 'src/app/ui-components/relative-time/relative-time.component';
import { ToDatePipe } from 'src/app/pipes/toDate';
import {
  DisplayableNotification,
  GroupResultsExportReadyNotification,
  isDisplayableNotification,
  isForumNewMessageNotification,
  isGroupResultsExportFailedNotification,
  isGroupResultsExportReadyNotification,
  isItemsUnlockedNotification,
  ItemsUnlockedNotification,
} from 'src/app/models/notification';
import {
  exportFailedSummary,
  exportReadySummary,
  itemsUnlockedSummary,
} from 'src/app/models/notification-display';
import { fetchUnlockedItems$ } from 'src/app/items/services/fetch-unlocked-items';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { LocaleService } from 'src/app/services/localeService';
import { mapStateData } from 'src/app/utils/state';
import { MessageService } from 'src/app/services/message.service';
import { NotificationHttpService } from 'src/app/data-access/notification.service';
import { NotificationInteractionService } from 'src/app/services/notification-interaction.service';

@Component({
  selector: 'alg-notification-bell',
  templateUrl: './notification-bell.component.html',
  styleUrl: './notification-bell.component.scss',
  imports: [
    CdkMenuTrigger,
    CdkMenu,
    CdkMenuItem,
    LoadingComponent,
    ErrorComponent,
    RelativeTimeComponent,
    ToDatePipe,
    DatePipe,
  ],
})
export class NotificationBellComponent {
  private store = inject(Store);
  private messageService = inject(MessageService);
  private notificationService = inject(NotificationHttpService);
  private notificationInteraction = inject(NotificationInteractionService);
  private getItemById = inject(GetItemByIdService);
  private locale = inject(LocaleService);
  private destroyRef = inject(DestroyRef);
  private unlockedSummaries = signal<Record<number, string>>({});

  private rawState = this.store.selectSignal(fromNotification.selectNotificationsState);

  readonly isForumNewMessageNotification = isForumNewMessageNotification;
  readonly isGroupResultsExportReadyNotification = isGroupResultsExportReadyNotification;
  readonly isGroupResultsExportFailedNotification = isGroupResultsExportFailedNotification;
  readonly isItemsUnlockedNotification = isItemsUnlockedNotification;

  constructor() {
    effect(() => {
      const state = this.notificationsState();
      if (!state.isReady) return;
      for (const notification of state.data) {
        if (isItemsUnlockedNotification(notification) && this.unlockedSummaries()[notification.sk] === undefined) {
          this.loadUnlockedSummary(notification);
        }
      }
    });
  }

  refreshNotifications(): void {
    const state = this.notificationsState();
    if (!state.isReady) return;
    for (const notification of state.data) {
      this.refreshNotification(notification);
    }
  }

  notificationsState = computed(() =>
    mapStateData(this.rawState(), data => data.filter(isDisplayableNotification))
  );

  badgeText = computed(() => {
    const s = this.notificationsState();
    switch (s.tag) {
      case 'fetching': return '?';
      case 'error': return '!';
      case 'ready': return String(s.data.filter(n => n.readTime === undefined).length);
    }
  });

  isExportLinkExpired(notification: GroupResultsExportReadyNotification): boolean {
    return this.notificationInteraction.isExportLinkExpired(notification);
  }

  isDownloading(notification: GroupResultsExportReadyNotification): boolean {
    return this.notificationInteraction.isDownloading(notification);
  }

  readySummary(notification: GroupResultsExportReadyNotification): string {
    return exportReadySummary(notification.payload.groupName, notification.payload.items);
  }

  failedSummary(groupName: string, error: string): string {
    return exportFailedSummary(groupName, error);
  }

  unlockedSummary(notification: ItemsUnlockedNotification): string {
    return this.unlockedSummaries()[notification.sk] ?? itemsUnlockedSummary([]);
  }

  private refreshNotification(notification: DisplayableNotification): void {
    if (isItemsUnlockedNotification(notification)) this.loadUnlockedSummary(notification);
  }

  private loadUnlockedSummary(notification: ItemsUnlockedNotification): void {
    fetchUnlockedItems$(
      notification.payload.unlockedItemIds,
      this.getItemById,
      this.locale.currentLang?.tag,
    ).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(items => {
      const titles = items.map(item => item.title ?? '').filter(title => title.length > 0);
      this.unlockedSummaries.update(current => ({ ...current, [notification.sk]: itemsUnlockedSummary(titles) }));
    });
  }

  onNotificationClick(notification: DisplayableNotification): void {
    this.notificationInteraction.activate$(notification).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe();
  }

  onClearClick(event: Event, notification: DisplayableNotification): void {
    event.preventDefault();
    event.stopPropagation();
    this.notificationInteraction.clear$(notification.sk).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe();
  }

  clearAll(): void {
    this.notificationService.deleteAllNotifications().pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: () => this.store.dispatch(notificationApiActions.allNotificationsCleared()),
      error: () => this.messageService.add({
        severity: 'error',
        detail: $localize`Failed to clear notifications`,
      }),
    });
  }
}
