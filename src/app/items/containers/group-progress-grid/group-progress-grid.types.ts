import { UserBaseWithId } from 'src/app/groups/models/user';
import { ItemType } from 'src/app/items/models/item-type';
import { ItemCorePerm } from 'src/app/items/models/item-permissions';
import { RawGroupRoute } from 'src/app/models/routing/group-route';
import { TypeFilter } from '../../models/composition-filter';
import { AttemptView } from '../../models/attempt-view';

export type Progress = {
  groupId: string,
  itemId: string,
  score: number,
  timeSpent: number,
  hintsRequested: number,
  submissions: number,
  latestActivityAt: Date | null,
} & ({
  type: 'user',
  validated: boolean,
  /** First-attempt view only: the user or one of their teams. An attempt id is only meaningful with this participant. */
  participantId?: string | null,
  /** First-attempt view only: that participant's attempt. Null when they have no first attempt. */
  attemptId?: string | null,
} | {
  type: 'group',
  validationRate: number,
});

export interface DataRow {
  header: string,
  id: string,
  user?: UserBaseWithId,
  data: (Progress|undefined)[],
}

export interface DataColumn {
  id: string,
  requiresExplicitEntry: boolean,
  title: string|null,
  type: ItemType,
  permissions: ItemCorePerm,
}

export interface DataFetching {
  groupId: string,
  itemId: string,
  filter: TypeFilter,
  fromId?: string,
  pageSize: number,
  attemptView: AttemptView,
}

export interface ProgressDataDialog {
  item: {
    id: string,
    requiresExplicitEntry: boolean,
    string: {
      title: string | null,
    },
  },
  group: RawGroupRoute,
  groupName: string,
  sourceGroupName: string,
}
