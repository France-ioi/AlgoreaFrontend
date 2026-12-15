import { itemRoute } from 'src/app/models/routing/item-route';
import { selectObservedGroupRouteAsItemRouteParameter } from 'src/app/models/routing/item-route-observation-selector';
import { rawGroupRoute } from 'src/app/models/routing/group-route';
import { typeCategoryOfItem } from 'src/app/items/models/item-type';
import { ItemData } from '../../models/item-data';
import { AttemptView } from '../../models/attempt-view';
import { ProgressData } from '../user-progress-details/user-progress-details.component';
import { DataColumn, DataRow, Progress, ProgressDataDialog } from './group-progress-grid.types';

export interface ProgressDetailContext {
  itemData: ItemData,
  sourceGroupName: string,
  isUser: boolean,
  attemptView: AttemptView,
  observedGroupRouteParam: ReturnType<typeof selectObservedGroupRouteAsItemRouteParameter>,
}

/** The progress overlay and the permissions dialog data of a grid cell. */
export function progressDetailOf(
  row: DataRow,
  col: DataColumn,
  progress: Progress,
  context: ProgressDetailContext,
): { progressOverlay: ProgressData, progressDataDialog: ProgressDataDialog } {
  const { itemData } = context;
  const attemptId = itemData.currentResult?.attemptId;
  return {
    progressOverlay: {
      progress,
      colItem: {
        type: col.type,
        // without an attempt, there is nothing to build the answer/history links from
        fullRoute: attemptId ? itemRoute(
          typeCategoryOfItem(col),
          col.id,
          {
            path: [ ...itemData.route.path, ...(col.id !== itemData.route.id ? [ itemData.route.id ] : []) ],
            ...col.id === itemData.route.id ? {
              attemptId,
            } : {
              parentAttemptId: attemptId,
            },
            ...context.observedGroupRouteParam,
          }
        ) : undefined,
        permissions: col.permissions,
      },
      rowGroup: {
        id: row.id,
        isUser: context.isUser,
      },
      attemptView: context.attemptView,
    },
    progressDataDialog: {
      item: {
        id: col.id,
        requiresExplicitEntry: col.requiresExplicitEntry,
        string: {
          title: col.title,
        },
      },
      group: rawGroupRoute({ id: row.id, isUser: context.isUser }),
      groupName: row.header,
      sourceGroupName: context.sourceGroupName,
    },
  };
}
