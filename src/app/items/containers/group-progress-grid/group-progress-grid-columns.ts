import { defer, forkJoin, Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { GetItemChildrenService } from '../../../data-access/get-item-children.service';
import { GetItemByIdService, Item } from 'src/app/data-access/get-item-by-id.service';
import { GetGroupProgressService } from 'src/app/data-access/get-group-progress.service';
import { canCurrentUserViewContent } from '../../models/item-view-permission';
import { ItemData } from '../../models/item-data';
import { TypeFilter } from '../../models/composition-filter';
import { DataColumn } from './group-progress-grid.types';
import { getGroupProgress } from './group-progress-grid-data';
import { AttemptView } from '../../models/attempt-view';

/**
 * Listing the children of an item requires a started result and a content view on it, which an observer who can only
 * view the item at info level often lacks. In that case the columns are derived from the progress payload instead.
 */
export function canListGroupProgressGridChildren(itemData: ItemData): boolean {
  return !!itemData.currentResult?.startedAt && canCurrentUserViewContent(itemData.item);
}

function columnFromItem(item: Item): DataColumn {
  return {
    id: item.id,
    requiresExplicitEntry: item.requiresExplicitEntry,
    title: item.string.title,
    type: item.type,
    permissions: item.permissions,
  };
}

const currentItemColumn = (itemData: ItemData): DataColumn => columnFromItem(itemData.item);

function getColumnsFromChildrenListing(
  getItemChildrenService: GetItemChildrenService,
  itemData: ItemData,
): Observable<DataColumn[]> {
  const attemptId = itemData.currentResult?.attemptId;
  if (!attemptId) throw new Error('unexpected');
  return getItemChildrenService.get(itemData.item.id, attemptId).pipe(
    map(items => [
      currentItemColumn(itemData),
      ...items.map(item => ({
        id: item.id,
        requiresExplicitEntry: !!item.requiresExplicitEntry,
        title: item.string.title,
        type: item.type,
        permissions: item.permissions,
      }))
    ]),
  );
}

/**
 * The progress payload lists the current item, then each direct child the viewer can see at info level, in child order.
 * A child whose info read fails is dropped.
 * Only the first page is read: the backend returns a (possibly zero) score for every visible item, so any page lists all columns.
 * The first page is requested again by the rows fetch; this is accepted to keep the columns independent of paging.
 */
function getColumnsFromProgress(
  getItemByIdService: GetItemByIdService,
  getGroupProgressService: GetGroupProgressService,
  itemData: ItemData,
  groupId: string,
  filter: TypeFilter,
  pageSize: number,
  attemptView: AttemptView,
): Observable<DataColumn[]> {
  const currentItemId = itemData.item.id;
  return getGroupProgress(getGroupProgressService, { itemId: currentItemId, groupId, filter, pageSize, attemptView }).pipe(
    map(progress => [ ...new Set(progress.map(p => p.itemId)) ].filter(id => id !== currentItemId)),
    switchMap(childIds => {
      if (childIds.length === 0) return of([]);
      return forkJoin(childIds.map(id => getItemByIdService.get(id).pipe(
        map((item): DataColumn | null => columnFromItem(item)),
        catchError(() => of(null)),
      )));
    }),
    map(children => [ currentItemColumn(itemData), ...children.filter(c => c !== null) ]),
  );
}

export function getGroupProgressGridColumns(
  services: {
    itemChildren: GetItemChildrenService,
    itemById: GetItemByIdService,
    groupProgress: GetGroupProgressService,
  },
  itemData: ItemData,
  params: { groupId: string, filter: TypeFilter, pageSize: number, attemptView: AttemptView },
): Observable<DataColumn[]> {
  return defer(() => {
    if (canListGroupProgressGridChildren(itemData)) return getColumnsFromChildrenListing(services.itemChildren, itemData);
    return getColumnsFromProgress(
      services.itemById, services.groupProgress, itemData, params.groupId, params.filter, params.pageSize, params.attemptView,
    );
  });
}
