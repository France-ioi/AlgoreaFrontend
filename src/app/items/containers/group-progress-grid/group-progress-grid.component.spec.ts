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
