import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { GroupProgressGridComponent } from './group-progress-grid.component';
import { bothProgress, GroupProgressGridSetup, result, setupGroupProgressGrid } from './group-progress-grid.harness.spec';

describe('GroupProgressGridComponent attempt view', () => {
  let fixture: ComponentFixture<GroupProgressGridComponent>;
  let getUsersProgress: jasmine.Spy;
  let getCSVData: jasmine.Spy;
  let requestExport: jasmine.Spy;
  let el: HTMLElement;

  async function setup(s: GroupProgressGridSetup = {}): Promise<void> {
    ({ fixture, el, getUsersProgress, getCSVData, requestExport } = await setupGroupProgressGrid(s));
  }

  const attemptViewControlOptions = (): HTMLElement[] =>
    Array.from(el.querySelectorAll<HTMLElement>('[data-testid="attempt-view-control"] [data-testid="selection-control-value"]'));
  const chooseAttemptView = async (label: string): Promise<void> => {
    attemptViewControlOptions().find(option => (option.textContent ?? '').trim() === label)?.click();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const requestedAttemptViews = (): unknown[] =>
    [ ...new Set(getUsersProgress.calls.allArgs().map(args => (args[2] as { attemptView?: unknown } | undefined)?.attemptView)) ];

  it('offers best and first-attempt views on an item allowing multiple attempts, even without any progress', async () => {
    await setup({ allowsMultipleAttempts: true, progress: [], users: [] });
    expect(attemptViewControlOptions().map(option => (option.textContent ?? '').trim()))
      .toEqual([ 'All attempts (best)', 'First attempt only' ]);
  });

  it('shows a compact attempt view control next to the export buttons', async () => {
    await setup({ allowsMultipleAttempts: true, progress: bothProgress });
    const control = el.querySelector('.operations [data-testid="attempt-view-control"]');
    expect(control?.classList).toContain('small');
  });

  it('keeps the attempt view control when the progress fails to load, so that the view can be changed back', async () => {
    await setup({ allowsMultipleAttempts: true, progress: throwError(() => new Error('decode')), initialUrl: '/?attemptView=first' });
    expect(el.textContent).toContain('Error while loading the data');
    expect(attemptViewControlOptions().length).toBe(2);
  });

  it('hides the attempt view control on an item not allowing multiple attempts', async () => {
    await setup({ allowsMultipleAttempts: false, progress: bothProgress });
    expect(el.querySelector('[data-testid="attempt-view-control"]')).toBeNull();
  });

  it('uses the best view by default', async () => {
    await setup({ allowsMultipleAttempts: true, progress: bothProgress });
    expect(requestedAttemptViews()).toEqual([ 'best' ]);
  });

  it('puts the first-attempt view in the URL and reloads the grid with it when chosen', async () => {
    await setup({ allowsMultipleAttempts: true, progress: bothProgress });
    getUsersProgress.calls.reset();
    await chooseAttemptView('First attempt only');
    expect(TestBed.inject(Router).url).toBe('/?attemptView=first');
    expect(getUsersProgress).toHaveBeenCalledWith('g1', [ 'root' ], jasmine.anything());
    expect(requestedAttemptViews()).toEqual([ 'first' ]);
  });

  it('opens on the first-attempt view when the URL carries it', async () => {
    await setup({ allowsMultipleAttempts: true, progress: bothProgress, initialUrl: '/?attemptView=first' });
    expect(requestedAttemptViews()).toEqual([ 'first' ]);
    const active = el.querySelector('[data-testid="attempt-view-control"] .tabs-item.active');
    expect((active?.textContent ?? '').trim()).toBe('First attempt only');
  });

  it('returns to the best view and drops it from the URL when chosen back', async () => {
    await setup({ allowsMultipleAttempts: true, progress: bothProgress, initialUrl: '/?attemptView=first' });
    getUsersProgress.calls.reset();
    await chooseAttemptView('All attempts (best)');
    expect(TestBed.inject(Router).url).toBe('/');
    expect(requestedAttemptViews()).toEqual([ 'best' ]);
  });

  it('ignores a first-attempt URL on an item not allowing multiple attempts', async () => {
    await setup({ allowsMultipleAttempts: false, progress: bothProgress, initialUrl: '/?attemptView=first' });
    expect(requestedAttemptViews()).toEqual([ 'best' ]);
  });

  const clickButton = (label: string): void => {
    const button = Array.from(el.querySelectorAll('button')).find(b => (b.textContent ?? '').trim() === label);
    if (!button) throw new Error(`no "${label}" button`);
    button.click();
  };

  it('exports the CSV and the ZIP of the first attempt in the first-attempt view', async () => {
    await setup({ allowsMultipleAttempts: true, progress: bothProgress, initialUrl: '/?attemptView=first', zipExportAllowed: true });
    clickButton('Export as CSV');
    clickButton('Export as zip');
    expect(getCSVData).toHaveBeenCalledWith('g1', 'user', [ 'root' ], 'first');
    expect(requestExport).toHaveBeenCalledWith('tok', 'g1', [ 'root' ], 'first');
  });

  it('exports the CSV and the ZIP of the best results in the best view', async () => {
    await setup({ allowsMultipleAttempts: true, progress: bothProgress, zipExportAllowed: true });
    clickButton('Export as CSV');
    clickButton('Export as zip');
    expect(getCSVData).toHaveBeenCalledWith('g1', 'user', [ 'root' ], 'best');
    expect(requestExport).toHaveBeenCalledWith('tok', 'g1', [ 'root' ], 'best');
  });

  const openTaskCellDetail = (): Element | null => {
    (el.querySelectorAll('td.user-progress-td')[1] as HTMLElement).click(); // c1, a task
    fixture.detectChanges();
    return document.body.querySelector('alg-user-progress-details');
  };
  const linkLabels = (overlay: Element | null): string[] =>
    Array.from(overlay?.querySelectorAll('a[alg-button]') ?? []).map(a => (a.textContent ?? '').trim());

  it('links the progress detail to the best answer in the best view', async () => {
    await setup({ allowsMultipleAttempts: true, currentResult: result(null), progress: bothProgress });
    expect(linkLabels(openTaskCellDetail())).toEqual([ 'View answer', 'History' ]);
  });

  it('does not link the progress detail to the best answer in the first-attempt view', async () => {
    await setup({ allowsMultipleAttempts: true, currentResult: result(null), progress: bothProgress, initialUrl: '/?attemptView=first' });
    expect(linkLabels(openTaskCellDetail())).toEqual([ 'History' ]);
  });
});
