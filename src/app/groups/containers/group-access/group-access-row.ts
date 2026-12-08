import { GrantedPermission } from '../../data-access/granted-permissions.service';
import { enterIntervalDisplay, EnterIntervalDisplay } from 'src/app/items/models/item-entering';
import { permissionsInfoString } from 'src/app/items/models/permissions-string';
import {
  generateCanEditValues,
  generateCanGrantViewValues,
  generateCanViewValues,
  generateCanWatchValues,
} from 'src/app/items/models/permissions-texts';

export interface GrantRow {
  grant: GrantedPermission,
  /** `undefined` when the current user cannot view the item */
  title: string | null | undefined,
  givenBy: GrantedPermission['sourceGroup'] | undefined,
  entry: Exclude<EnterIntervalDisplay, { kind: 'none' }> | undefined,
  /**
   * Given levels, captioned as in the permission editor, in the editor's section order.
   * Includes the position on the editor's scale: `level` is the value's index (filled dots)
   * and `levelCount` is the scale length (the dot row draws one fewer).
   */
  levels: { label: string, value: string, level: number, levelCount: number }[],
  canAttachOfficialSessions: boolean,
  isOwner: boolean,
}

/** Grants that share an item, for a single Content cell with rowspan. */
export interface GrantItemGroup {
  itemId: string,
  title: GrantRow['title'],
  rows: GrantRow[],
}

/**
 * Merges all grants that share an `item.id` into one group.
 * Group order follows first-seen item ids; within a group, row order matches the input (API order).
 */
export function groupByItem(rows: GrantRow[]): GrantItemGroup[] {
  const byItemId = new Map<string, GrantItemGroup>();
  for (const row of rows) {
    const itemId = row.grant.item.id;
    const existing = byItemId.get(itemId);
    if (existing) {
      existing.rows.push(row);
    } else {
      byItemId.set(itemId, { itemId, title: row.title, rows: [ row ] });
    }
  }
  return [ ...byItemId.values() ];
}

type LevelKey = 'canView' | 'canGrantView' | 'canWatch' | 'canEdit';
const levelKeys: LevelKey[] = [ 'canView', 'canGrantView', 'canWatch', 'canEdit' ];

const levelScales = {
  canView: generateCanViewValues('Groups'),
  canGrantView: generateCanGrantViewValues('Groups'),
  canWatch: generateCanWatchValues('Groups'),
  canEdit: generateCanEditValues('Groups'),
};

type Permissions = GrantedPermission['permissions'];

/** `now` is the time at which the row is shown: it classifies the entry window. */
export function toGrantRow(grant: GrantedPermission, now: Date): GrantRow {
  const { permissions, sourceGroup, group, item } = grant;
  const entry = enterIntervalDisplay(permissions, now);
  return {
    grant,
    title: item.string ? item.string.title : undefined,
    givenBy: sourceGroup.id === group.id ? undefined : sourceGroup,
    entry: entry.kind === 'none' ? undefined : entry,
    levels: levelKeys
      .filter(key => (permissions[key] as string) !== 'none')
      .map(key => levelOnScale(key, permissions)),
    canAttachOfficialSessions: permissions.canMakeSessionOfficial,
    isOwner: permissions.isOwner,
  };
}

function levelOnScale(key: LevelKey, permissions: Permissions): GrantRow['levels'][number] {
  switch (key) {
    case 'canView': return place(key, permissions.canView, levelScales.canView);
    case 'canGrantView': return place(key, permissions.canGrantView, levelScales.canGrantView);
    case 'canWatch': return place(key, permissions.canWatch, levelScales.canWatch);
    case 'canEdit': return place(key, permissions.canEdit, levelScales.canEdit);
  }
}

function place<T extends string>(
  key: LevelKey,
  permission: T,
  scale: readonly { value: T, label: string }[],
): GrantRow['levels'][number] {
  const index = scale.findIndex(option => option.value === permission);
  // A value missing from the editor scale keeps the raw permission and fills no dots.
  const match = index >= 0 ? scale[index] : undefined;
  return {
    label: permissionsInfoString[key].string,
    value: match?.label ?? permission,
    level: Math.max(index, 0),
    levelCount: scale.length,
  };
}
