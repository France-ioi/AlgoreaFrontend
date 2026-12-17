import { ContentRoute } from './content-route';
import { ItemTypeCategory } from '../../items/models/item-type';
import { AnswerId, AttemptId, GroupId, ItemId, ItemPath, ParticipantId } from '../ids';

/* **********************************************************************************************************
 * Item Route: Object storing information required to navigate to an item
 *
 * It exists in 3 formats depending on how fully-defined it is:
 * - `FullItemRoute` contains all required info (path and (self or parent) attempt) so that no more queries are required after navigation
 * - `ItemRoute` may miss the (self and parent) attempt, will require fetching results to determine attempt after navigation
 * - `RawItemRoute` may miss path and attempt (will require fetching the path and attempts after navigation). Is not a `ContentRoute`
 *
 * When navigating, as many information as possible should be given to the item router so that the navigation is not slowed down.
 * So always prefer building a `FullItemRoute` over a `ItemRoute` over a `RawItemRoute` (if you have the info)
 * ********************************************************************************************************** */

// STRUCTURES
export interface ItemRoute extends ContentRoute {
  contentType: ItemTypeCategory,
  id: ItemId,
  path: ItemPath,
  attemptId?: AttemptId,
  parentAttemptId?: AttemptId,
  answer?:
    | { id: AnswerId, best?: undefined }
    | { best: { id?: ParticipantId /* not set -> mine */, attemptId?: AttemptId }, id?: undefined },
  observedGroup?: { id: GroupId, isUser: boolean },
}
export type FullItemRoute = ItemRoute & (Required<Pick<ItemRoute, 'attemptId'>> | Required<Pick<ItemRoute, 'parentAttemptId'>>);
export type RawItemRoute = Omit<ItemRoute, 'path'> & Partial<Pick<ItemRoute, 'path'>>;

/**
 * Minimal identity of an item view: the item id together with the observed-group id (if any).
 * Two views with the same `ItemContentIdentifier` show the same content; views differing on either
 * field show different content (different item, or same item from a different observation context).
 */
export interface ItemContentIdentifier {
  id: ItemId,
  observedGroupId?: GroupId,
}

/** Sentinel `a=` value: the user asked for a brand new attempt; no existing result must be selected. */
export const newAttemptId = 'new';

// TYPE ASSERT FUNCTIONS
export function isItemRoute(route: ContentRoute): route is ItemRoute {
  return ([ 'activity', 'skill' ].includes(route.contentType));
}

export function isFullItemRoute(route: ContentRoute): route is FullItemRoute {
  return isItemRoute(route) && (!!route.attemptId || !!route.parentAttemptId);
}

export function isRouteWithSelfAttempt(item: FullItemRoute): item is ItemRoute & Required<Pick<ItemRoute, 'attemptId'>> {
  return item.attemptId !== undefined && item.attemptId !== newAttemptId;
}

export function isRouteWithParentAttempt(item: FullItemRoute): item is ItemRoute & Required<Pick<ItemRoute, 'parentAttemptId'>> {
  return item.parentAttemptId !== undefined;
}

/**
 * Cache / fetch identity for the attempts list of an item view.
 * The parent attempt identifies the whole sibling list, so the self attempt adds nothing once it is
 * known. Without a parent attempt we cannot tell which list a self attempt belongs to, so it stays
 * part of the key. `contentType` and `answer` are deliberately omitted: `/attempts` does not take them.
 * The `a=new` sentinel is never part of the key (it is not a real attempt).
 */
export type ResultsFetchKey = Pick<ItemRoute, 'id' | 'path' | 'observedGroup' | 'parentAttemptId' | 'attemptId'>;

export function resultsFetchKey(
  { id, path, observedGroup, parentAttemptId, attemptId }: FullItemRoute,
): ResultsFetchKey {
  return {
    id,
    path,
    observedGroup,
    parentAttemptId,
    attemptId: parentAttemptId === undefined && attemptId !== newAttemptId ? attemptId : undefined,
  };
}

// FACTORIES
export function itemRoute(contentType: ItemTypeCategory, id: ItemId, attrs: Omit<FullItemRoute, 'contentType'|'id'>): FullItemRoute;
export function itemRoute(contentType: ItemTypeCategory, id: ItemId, attrs: Omit<ItemRoute, 'contentType'|'id'>): ItemRoute;
export function itemRoute(contentType: ItemTypeCategory, id: ItemId, attrs?: Omit<RawItemRoute, 'contentType'|'id'>): RawItemRoute;

export function itemRoute(contentType: ItemTypeCategory, id: ItemId, attrs?: Omit<RawItemRoute, 'contentType'|'id'>): RawItemRoute {
  return { ...attrs, contentType, id };
}

export function itemRouteWith<T extends RawItemRoute, U extends T>(route: T, attrs: Partial<ItemRoute>): U {
  return { ...route, ...attrs } as U;
}


/**
 * Set the self attempt id on the route when one is provided.
 * Leaves the route unchanged when `attemptId` is undefined (does not clear an existing value).
 */
export function routeWithSelfAttempt(route: FullItemRoute, attemptId: string|undefined): FullItemRoute {
  return attemptId === undefined ? route : { ...route, attemptId };
}

/**
 * Remove the attempt from the given route and use the given parent attempt id
 */
export function itemRouteUsingParentAttempt<T extends RawItemRoute, U extends T>(route: T, parentAttemptId: string|undefined): U {
  return { ...route, attemptId: undefined, parentAttemptId } as U;
}

export function routeWithNoObservation(route: FullItemRoute): FullItemRoute {
  // when leaving observation, we also leave the loaded answer if any
  return { ...route, observedGroup: undefined, answer: undefined };
}

/**
 * Return the route of the parent item of the given item route.
 * Beware it assumes the parent has the same content type as its child... which is not fully guaranteed
 */
export function parentRoute(route: ItemRoute, defaultActivityRoute: FullItemRoute): ItemRoute {
  if (route.path.length === 0) return defaultActivityRoute;
  return itemRoute(route.contentType, route.path[route.path.length - 1]!, {
    attemptId: route.parentAttemptId ?? undefined,
    path: route.path.slice(0, -1),
  });
}

