import { GrantRow, groupByItem } from './group-access-row';
import { GrantedPermission } from '../../data-access/granted-permissions.service';

function grantRow(
  itemId: string,
  title: string | null | undefined = 'Title',
  groupId = '1',
): GrantRow {
  return {
    grant: {
      item: { id: itemId },
      group: { id: groupId, name: 'Receiver' },
      sourceGroup: { id: '1', name: 'Source', currentUserCanGrantGroupAccess: false },
      permissions: {},
    } as GrantedPermission,
    title,
    givenBy: undefined,
    entry: undefined,
    levels: [],
    canAttachOfficialSessions: false,
    isOwner: false,
  };
}

describe('groupByItem', () => {
  it('returns an empty list for no rows', () => {
    expect(groupByItem([])).toEqual([]);
  });

  it('keeps a single grant as one group', () => {
    const row = grantRow('10', 'Alone');
    expect(groupByItem([ row ])).toEqual([
      { itemId: '10', title: 'Alone', rows: [ row ] },
    ]);
  });

  it('merges interleaved grants by first-seen item order and keeps API order within a group', () => {
    const a1 = grantRow('10', 'Alpha', '1');
    const b1 = grantRow('20', 'Beta', '1');
    const a2 = grantRow('10', 'Alpha again', '2');
    const groups = groupByItem([ a1, b1, a2 ]);
    expect(groups.map(g => g.itemId)).toEqual([ '10', '20' ]);
    expect(groups[0]!.rows).toEqual([ a1, a2 ]);
    expect(groups[1]!.rows).toEqual([ b1 ]);
  });

  it('takes the title from the first row of each item group', () => {
    const first = grantRow('10', 'First title', '1');
    const second = grantRow('10', 'Ignored title', '2');
    expect(groupByItem([ first, second ])[0]!.title).toBe('First title');
  });
});
