import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { GetItemByIdService } from 'src/app/data-access/get-item-by-id.service';
import { UnlockedItems } from 'src/app/items/data-access/grade.service';

export function fetchUnlockedItems$(
  itemIds: string[],
  getItemById: GetItemByIdService,
  languageTag: string | undefined,
): Observable<UnlockedItems> {
  if (itemIds.length === 0) return of([]);
  return forkJoin(itemIds.map(itemId => getItemById.get(itemId, languageTag ? { languageTag } : undefined).pipe(
    map(item => ({
      itemId,
      languageTag: item.string.languageTag,
      title: item.string.title,
      type: item.type,
    })),
    catchError(() => {
      const fallback: UnlockedItems[number] = {
        itemId,
        languageTag: languageTag ?? '',
        title: null,
        type: 'Task',
      };
      return of(fallback);
    }),
  )));
}
