import { GrantedPermission } from '../../data-access/granted-permissions.service';
import { enterIntervalDisplay, EnterIntervalDisplay } from 'src/app/items/models/item-entering';
import { permissionsInfoString } from 'src/app/items/models/permissions-string';

export interface GrantRow {
  grant: GrantedPermission,
  /** `undefined` when the current user cannot view the item */
  title: string | null | undefined,
  givenBy: GrantedPermission['sourceGroup'] | undefined,
  entry: Exclude<EnterIntervalDisplay, { kind: 'none' }> | undefined,
  /** Given levels, captioned as in the permission editor, in the editor's section order. */
  levels: { label: string, value: string }[],
  canAttachOfficialSessions: boolean,
  isOwner: boolean,
}

type Levels = typeof permissionsInfoString;
type LevelKey = 'canView' | 'canGrantView' | 'canWatch' | 'canEdit';
const levelKeys: LevelKey[] = [ 'canView', 'canGrantView', 'canWatch', 'canEdit' ];

function levelCaption(key: LevelKey, value: string): string {
  return (permissionsInfoString[key] as Levels[LevelKey] & Record<string, string>)[value] ?? value;
}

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
      .map(key => ({ label: permissionsInfoString[key].string, value: levelCaption(key, permissions[key]) })),
    canAttachOfficialSessions: permissions.canMakeSessionOfficial,
    isOwner: permissions.isOwner,
  };
}
