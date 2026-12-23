import { catchError, defer, forkJoin, map, Observable, of } from 'rxjs';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { UnlockedItems } from 'src/app/items/data-access/grade.service';

export function fetchUnlockedItems$(
  itemIds: string[],
  getItemById: GetItemByIdService,
  languageTag: string | undefined,
): Observable<UnlockedItems> {
  if (itemIds.length === 0) return of([]);
  return defer(() => forkJoin(itemIds.map(itemId => getItemById.get(itemId, languageTag ? { languageTag } : undefined).pipe(
    map(item => ({
      itemId,
      languageTag: item.string.languageTag,
      title: item.string.title,
      type: item.type,
    })),
    catchError(() => of(unlockedItemFallback(itemId, languageTag))),
  )))).pipe(
    catchError(() => of(itemIds.map(itemId => unlockedItemFallback(itemId, languageTag)))),
  );
}

function unlockedItemFallback(itemId: string, languageTag: string | undefined): UnlockedItems[number] {
  // GET /items/:id can fail after an unlock (access lag, deleted item). The dialog still needs a
  // routable row: `type: 'Task'` is the modal's link/icon fallback, and a null title renders as "No title".
  return {
    itemId,
    languageTag: languageTag ?? '',
    title: null,
    type: 'Task',
  };
}
