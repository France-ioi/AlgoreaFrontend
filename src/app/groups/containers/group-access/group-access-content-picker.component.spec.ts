import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { APPCONFIG } from 'src/app/config';
import { GroupAccessContentPickerComponent } from './group-access-content-picker.component';

describe('Group access content search clearing', () => {
  const searchUrl = '/api/items/search';
  let fixture: ComponentFixture<GroupAccessContentPickerComponent>;
  let http: HttpTestingController;

  beforeEach(() => {
    jasmine.clock().install();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: APPCONFIG, useValue: { apiUrl: '/api' } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(GroupAccessContentPickerComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    try {
      http.verify();
    } finally {
      jasmine.clock().uninstall();
    }
  });

  function element<T extends HTMLElement = HTMLElement>(selector: string): T | null {
    return (fixture.nativeElement as HTMLElement).querySelector<T>(selector);
  }

  const input = (): HTMLInputElement => element<HTMLInputElement>('[data-testid=content-search]')!;
  const clearButton = (): HTMLButtonElement | null => element<HTMLButtonElement>('button[aria-label="Clear search"]');

  function type(value: string): void {
    const searchInput = input();
    searchInput.value = value;
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  function clear(): void {
    clearButton()!.click();
    fixture.detectChanges();
  }

  it('can clear even a query too short to search and gives focus back to the field', () => {
    expect(clearButton()).toBeNull();
    type('a');

    const button = clearButton()!;
    expect(button.tabIndex).toBe(0);
    button.focus();
    expect(document.activeElement).toBe(button);

    clear();
    expect(input().value).toBe('');
    expect(document.activeElement).toBe(input());
    expect(clearButton()).toBeNull();
  });

  it('discards displayed results', () => {
    type('algebra');
    jasmine.clock().tick(300);
    http.expectOne(r => r.url === searchUrl).flush([ {
      id: '10',
      title: 'Algebra',
      type: 'Chapter',
      permissions: { can_view: 'content', can_grant_view: 'enter', can_watch: 'none', can_edit: 'none', is_owner: false },
    } ]);
    fixture.detectChanges();
    expect(element('[data-testid=content-search-result]')).not.toBeNull();

    clear();
    expect(element('[data-testid=content-search-result]')).toBeNull();
    http.expectNone(() => true);
  });

  it('cancels the debounce timer and any in-flight search', () => {
    type('algebra');
    clear();
    jasmine.clock().tick(300);
    http.expectNone(r => r.url === searchUrl);

    type('geometry');
    jasmine.clock().tick(300);
    const inFlight = http.expectOne(r => r.url === searchUrl);
    expect(element('[data-testid=search-loading]')).not.toBeNull();

    clear();
    expect(inFlight.cancelled).toBeTrue();
    expect(element('[data-testid=search-loading]')).toBeNull();
  });

  it('dismisses the search error', () => {
    type('algebra');
    jasmine.clock().tick(300);
    http.expectOne(r => r.url === searchUrl).flush('', { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(element('[data-testid=search-error]')).not.toBeNull();

    clear();
    expect(element('[data-testid=search-error]')).toBeNull();
  });
});
