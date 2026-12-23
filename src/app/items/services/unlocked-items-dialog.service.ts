import { inject, Injectable } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { UnlockedItems } from 'src/app/items/data-access/grade.service';
import { UnlockedItemsModalComponent } from 'src/app/items/containers/unlocked-items-modal/unlocked-items-modal.component';

@Injectable({
  providedIn: 'root',
})
export class UnlockedItemsDialogService {
  private dialog = inject(Dialog);

  open(items: UnlockedItems): void {
    this.dialog.open(UnlockedItemsModalComponent, {
      data: items,
      autoFocus: undefined,
    });
  }
}
