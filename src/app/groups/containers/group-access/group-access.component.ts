import { Component, DestroyRef, inject, input, signal, viewChild } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { AsyncPipe, DatePipe, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { filter, switchMap } from 'rxjs/operators';
import { Group } from '../../models/group';
import { GrantedPermission } from '../../data-access/granted-permissions.service';
import { ActionFeedbackService } from 'src/app/services/action-feedback.service';
import { ConfirmationModalService } from 'src/app/services/confirmation-modal.service';
import { CurrentContentService } from 'src/app/services/current-content.service';
import { GroupLinkPipe } from 'src/app/pipes/groupLink';
import { ItemRoutePipe } from 'src/app/pipes/itemRoute';
import { RouteUrlPipe } from 'src/app/pipes/routeUrl';
import { TimeZoneNamePipe } from 'src/app/pipes/timeZoneName';
import { ErrorComponent } from 'src/app/ui-components/error/error.component';
import { LoadingComponent } from 'src/app/ui-components/loading/loading.component';
import { ButtonIconComponent } from 'src/app/ui-components/button-icon/button-icon.component';
import { ProgressLevelComponent } from 'src/app/ui-components/progress-level/progress-level.component';
import { TooltipDirective } from 'src/app/ui-components/tooltip/tooltip.directive';
import { PathSuggestionComponent } from 'src/app/containers/path-suggestion/path-suggestion.component';
import { ShowOverlayDirective } from 'src/app/ui-components/overlay/show-overlay.directive';
import { ShowOverlayHoverTargetDirective } from 'src/app/ui-components/overlay/show-overlay-hover-target.directive';
import {
  PermissionsEditDialogComponent,
  PermissionsEditDialogParams,
} from 'src/app/items/containers/permissions-edit-dialog/permissions-edit-dialog.component';
import { ItemFound } from 'src/app/data-access/search-item.service';
import { ItemType } from 'src/app/items/models/item-type';
import { GrantItemGroup, GrantRow } from './group-access-row';
import { GroupAccessGrants, hiddenItemTitle } from './group-access-grants';
import { GroupAccessContentPickerComponent } from './group-access-content-picker.component';

@Component({
  selector: 'alg-group-access',
  templateUrl: './group-access.component.html',
  styleUrl: './group-access.component.scss',
  imports: [
    LoadingComponent,
    ErrorComponent,
    RouterLink,
    AsyncPipe,
    DatePipe,
    NgTemplateOutlet,
    GroupLinkPipe,
    ItemRoutePipe,
    RouteUrlPipe,
    TimeZoneNamePipe,
    ButtonIconComponent,
    ProgressLevelComponent,
    TooltipDirective,
    PathSuggestionComponent,
    ShowOverlayDirective,
    ShowOverlayHoverTargetDirective,
    GroupAccessContentPickerComponent,
  ],
  providers: [ GroupAccessGrants ],
})
export class GroupAccessComponent {
  private grants = inject(GroupAccessGrants);
  private dialogService = inject(Dialog);
  private confirmationModalService = inject(ConfirmationModalService);
  private actionFeedbackService = inject(ActionFeedbackService);
  private currentContentService = inject(CurrentContentService);
  private destroyRef = inject(DestroyRef);

  group = input.required<Group>();

  private readonly lists = this.grants.lists(toObservable(this.group));
  protected readonly wholeGroupState$ = this.lists.wholeGroup$;
  protected readonly descendantsState$ = this.lists.descendants$;

  private readonly contentPicker = viewChild(GroupAccessContentPickerComponent);

  protected readonly overlayItemId = signal<string | undefined>(undefined);
  protected readonly editError = signal(false);
  protected readonly revoking = signal(false);
  private readonly selectingItem = signal(false);

  protected retry(descendants: boolean): void {
    this.grants.retry(descendants ? 'descendants' : 'wholeGroup');
  }

  protected edit(row: GrantRow): void {
    this.editError.set(false);
    this.grants.editorParams(row.grant).pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: params => this.openEditor(params),
      error: () => this.editError.set(true),
    });
  }

  protected setPermissions(item: ItemFound<ItemType>): void {
    if (this.selectingItem()) return;
    this.selectingItem.set(true);
    this.editError.set(false);
    this.grants.newGrantEditorParams(this.group(), item.id).pipe(
      finalize(() => this.selectingItem.set(false)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      next: params => this.openEditor(params, () => this.contentPicker()?.clear()),
      error: () => this.editError.set(true),
    });
  }

  private openEditor(data: PermissionsEditDialogParams, onSaved?: () => void): void {
    this.dialogService.open<boolean, PermissionsEditDialogParams>(PermissionsEditDialogComponent, {
      data,
      disableClose: true,
    }).closed.pipe(
      filter(changed => !!changed),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(() => {
      onSaved?.();
      this.grants.reload();
    });
  }

  protected editLabel(row: GrantRow): string {
    const { item, group } = row.grant;
    const title = item.string ? item.string.title ?? '' : hiddenItemTitle(item.id);
    return $localize`Edit grant on ${title} given to ${group.name}`;
  }

  protected revoke(row: GrantRow): void {
    if (this.revoking()) return;

    const { item, group, sourceGroup } = row.grant;
    const title = this.revokeItemTitle(item);
    const confirmTitle = $localize`Revoke grant`;
    this.confirmationModalService.open({
      title: confirmTitle,
      message: $localize`Are you sure you want to revoke the grant on ${title} given to ${group.name} by ${sourceGroup.name}?`,
      acceptButtonCaption: confirmTitle,
      acceptButtonStyleClass: 'danger',
      rejectButtonCaption: $localize`Cancel`,
    }, { ariaLabel: confirmTitle }).pipe(
      filter(confirmed => confirmed === true),
      switchMap(() => {
        this.revoking.set(true);
        return this.grants.revoke(row.grant);
      }),
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.revoking.set(false)),
    ).subscribe({
      next: () => {
        this.actionFeedbackService.success($localize`Grant successfully revoked.`);
        this.currentContentService.forceNavMenuReload();
        this.grants.reload();
      },
      error: () => {
        this.actionFeedbackService.error($localize`The grant could not be revoked.`);
        this.grants.reload();
      },
    });
  }

  protected revokeLabel(row: GrantRow): string {
    const { item, group, sourceGroup } = row.grant;
    const title = this.revokeItemTitle(item);
    return $localize`Revoke grant on ${title} given to ${group.name} by ${sourceGroup.name}`;
  }

  private revokeItemTitle(item: GrantedPermission['item']): string {
    if (!item.string) return hiddenItemTitle(item.id);
    return item.string.title || $localize`Content (${item.id})`;
  }

  protected trackItemGroup(group: GrantItemGroup): string {
    return group.itemId;
  }

  protected trackGrant(row: GrantRow): string {
    return grantKey(row.grant);
  }
}

function grantKey(g: GrantedPermission): string {
  return `${g.sourceGroup.id}/${g.group.id}/${g.item.id}`;
}
