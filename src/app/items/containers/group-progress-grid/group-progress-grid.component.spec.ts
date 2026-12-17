import { ComponentFixture } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { GroupProgressGridComponent } from './group-progress-grid.component';
import { ItemViewPerm } from '../../models/item-view-permission';
import {
  bothProgress,
  GroupProgressGridSetup,
  permissions,
  progressOf,
  result,
  setupGroupProgressGrid,
} from './group-progress-grid.harness.spec';

describe('GroupProgressGridComponent', () => {
  let fixture: ComponentFixture<GroupProgressGridComponent>;
  let listChildren: jasmine.Spy;
  let getTeamsProgress: jasmine.Spy;
  let el: HTMLElement;

  async function setup(s: GroupProgressGridSetup = {}): Promise<void> {
    ({ fixture, el, listChildren, getTeamsProgress } = await setupGroupProgressGrid(s));
  }

  const headers = (): string[] => Array.from(el.querySelectorAll('th.alg-table-th')).map(th => (th.textContent ?? '').trim());
  const cellText = (cell: Element): string => (cell.textContent ?? '').replace(/\s+/g, '');

  async function subGroupCells(averageScore: number): Promise<HTMLTableCellElement[]> {
    await setup({
      groups: [ { id: 'sg1', name: 'Students' } ],
      groupsProgress: [ {
        groupId: 'sg1',
        itemId: 'root',
        averageScore,
        avgTimeSpent: 10,
        avgHintsRequested: 0,
        avgSubmissions: 1,
        validationRate: 0.4,
      } ],
    });
    fixture.componentInstance.onFilterChange('Groups');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return Array.from(el.querySelectorAll('td.user-progress-td'));
  }

  it('builds columns from progress when the viewer only has info view, without listing children', async () => {
    await setup({ progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
    expect(headers()).toEqual([ 'Contest', 'Title c1', 'Title c2' ]);
    expect(el.textContent).not.toContain('do not allow you to list');
  });

  it('skips listing children when there is no current result', async () => {
    await setup({ canView: ItemViewPerm.Content, progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
    expect(headers()).toEqual([ 'Contest', 'Title c1', 'Title c2' ]);
  });

  it('skips listing children when the current result is not started', async () => {
    await setup({ canView: ItemViewPerm.Content, currentResult: result(null), progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
  });

  it('skips listing children when started but only info view', async () => {
    await setup({ currentResult: result(new Date()), progress: bothProgress });
    expect(listChildren).not.toHaveBeenCalled();
  });

  it('keeps listing children with content view and a started result', async () => {
    await setup({
      canView: ItemViewPerm.Content,
      currentResult: result(new Date()),
      progress: [ progressOf('root'), progressOf('c9') ],
      listChildren: of([ { id: 'c9', type: 'Task', string: { title: 'Listed' }, permissions: permissions(ItemViewPerm.Content) } ]),
    });
    expect(listChildren).toHaveBeenCalledWith('root', 'a1');
    expect(headers()).toEqual([ 'Contest', 'Listed' ]);
  });

  it('shows the chapter sentence when only the current item column remains', async () => {
    await setup({ progress: [ progressOf('root') ] });
    expect(headers()).toEqual([ 'Contest' ]);
    expect(el.textContent).toContain('Your current access rights do not allow you to list the content of this chapter.');
  });

  it('shows the empty-group message, not the chapter sentence, for an empty group', async () => {
    await setup({ progress: [], users: [] });
    expect(el.textContent).toContain('This group has no');
    expect(el.textContent).not.toContain('do not allow you to list');
  });

  it('drops a column whose item read fails and keeps the others', async () => {
    await setup({ progress: bothProgress, failingItems: [ 'c1' ] });
    expect(headers()).toEqual([ 'Contest', 'Title c2' ]);
  });

  it('shows the generic error when the progress call fails', async () => {
    await setup({ progress: throwError(() => new Error('down')) });
    expect(el.textContent).toContain('Error while loading the data');
  });

  it('shows the generic error when a requested children listing fails', async () => {
    await setup({
      canView: ItemViewPerm.Content,
      currentResult: result(new Date()),
      progress: bothProgress,
      listChildren: throwError(() => new Error('fail')),
    });
    expect(el.textContent).toContain('Error while loading the data');
  });

  it('renders titles as text and still opens the overlay without answer/history links when there is no attempt', async () => {
    await setup({ progress: bothProgress });
    expect(el.querySelectorAll('th.alg-table-th a').length).toBe(0);
    (el.querySelector('td.user-progress-td') as HTMLElement).click();
    fixture.detectChanges();
    const overlay = document.body.querySelector('alg-user-progress-details');
    expect(overlay).not.toBeNull();
    expect(overlay?.querySelector('a[alg-button]')).toBeNull();
  });

  it('keeps titles as links when an attempt is available even if children are not listed', async () => {
    await setup({ currentResult: result(null), progress: bothProgress });
    expect(el.querySelectorAll('th.alg-table-th a').length).toBe(3);
  });

  it('shows the sub-group average score in the row when sub-groups are selected', async () => {
    const cells = await subGroupCells(50);
    expect(el.textContent).toContain('Students');
    expect(cells.map(cellText)).toEqual([ '50' ]);
  });

  it('shows the success check for a sub-group average of 100', async () => {
    const cells = await subGroupCells(100);
    expect(cells.map(cellText)).toEqual([ '' ]);
    expect(cells[0]?.querySelector('i.ph-check')).not.toBeNull();
  });

  it('shows an empty cell for a sub-group average of 0', async () => {
    const cells = await subGroupCells(0);
    expect(cells.map(cellText)).toEqual([ '' ]);
    expect(cells[0]?.querySelector('i.ph-check')).toBeNull();
    expect(cells[0]?.querySelector('alg-score-ring')).toBeNull();
  });

  it('shows the user score in the row', async () => {
    await setup({ progress: bothProgress });
    const cells = Array.from(el.querySelectorAll('td.user-progress-td'));
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.every(cell => cellText(cell) === '50')).toBeTrue();
  });

  it('applies the same column rule when switching to teams', async () => {
    await setup({ progress: bothProgress, teamsProgress: [ progressOf('root', 't1'), progressOf('c3', 't1') ] });
    fixture.componentInstance.onFilterChange('Teams');
    await fixture.whenStable();
    expect(getTeamsProgress).toHaveBeenCalledWith('g1', [ 'root' ], jasmine.anything());
    expect(listChildren).not.toHaveBeenCalled();
  });

  it('keeps the answer and history links in the overlay when an attempt is available', async () => {
    await setup({ currentResult: result(null), progress: bothProgress });
    (el.querySelector('td.user-progress-td') as HTMLElement).click();
    fixture.detectChanges();
    expect(document.body.querySelector('alg-user-progress-details a[alg-button]')).not.toBeNull();
  });
});
