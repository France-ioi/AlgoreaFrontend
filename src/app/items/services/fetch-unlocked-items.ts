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
  // GET /items/:id failed, so type is unknown. Do not assume Task: Chapter and Task share
  // `/a/:id`, but a Skill would get the wrong activity link, and the modal icon would lie.
  // A null title renders as "No title"; the dialog omits the link until type is known.
  return {
    itemId,
    languageTag: languageTag ?? '',
    title: null,
  };
}
