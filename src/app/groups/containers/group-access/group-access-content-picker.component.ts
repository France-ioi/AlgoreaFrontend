import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Observable, of, timer } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { ItemFound, SearchItemService } from 'src/app/data-access/search-item.service';
import { allowsGrantingView } from 'src/app/items/models/item-grant-view-permission';
import { ItemType } from 'src/app/items/models/item-type';
import { ButtonIconComponent } from 'src/app/ui-components/button-icon/button-icon.component';
import { ButtonComponent } from 'src/app/ui-components/button/button.component';
import { LoadingComponent } from 'src/app/ui-components/loading/loading.component';

/** Same pause as the existing content search, so typing does not search on every key. */
const SEARCH_DEBOUNCE_MS = 300;
/** Same minimum as the existing content search. */
const MIN_QUERY_LENGTH = 3;
/** The items search API returns at most this many title matches and does not paginate. */
const ITEM_SEARCH_LIMIT = 20;
const SEARCH_TYPES: ItemType[] = [ 'Chapter', 'Task', 'Skill' ];

interface ReadySearch {
  status: 'ready',
  items: ItemFound<ItemType>[],
  truncated: boolean,
}

type SearchView = { status: 'idle' | 'loading' | 'error' } | ReadySearch;

@Component({
  selector: 'alg-group-access-content-picker',
  templateUrl: './group-access-content-picker.component.html',
  styleUrl: './group-access-content-picker.component.scss',
  imports: [
    ReactiveFormsModule,
    LoadingComponent,
    ButtonComponent,
    ButtonIconComponent,
  ],
})
export class GroupAccessContentPickerComponent {
  private searchItemService = inject(SearchItemService);
  private destroyRef = inject(DestroyRef);

  readonly itemSelected = output<ItemFound<ItemType>>();

  protected readonly query = new FormControl('', { nonNullable: true });
  protected readonly queryValue = toSignal(this.query.valueChanges, { initialValue: this.query.value });
  protected readonly view = signal<SearchView>({ status: 'idle' });

  constructor() {
    this.query.valueChanges.pipe(
      map(value => normalizeSearchTerm(value)),
      switchMap(term => this.search(term)),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(view => this.view.set(view));
  }

  /** Drops the query and results without moving focus when called after a save. */
  clear(): void {
    this.query.setValue('');
  }

  protected setPermissionsLabel(item: ItemFound<ItemType>): string {
    return $localize`Set permissions on ${item.title}`;
  }

  protected choose(item: ItemFound<ItemType>): void {
    this.itemSelected.emit(item);
  }

  private search(term: string): Observable<SearchView> {
    if (term.length < MIN_QUERY_LENGTH) return of({ status: 'idle' });
    const loading: SearchView = { status: 'loading' };
    return timer(SEARCH_DEBOUNCE_MS).pipe(
      switchMap(() => this.fetch(term)),
      // Previous matches stop being actionable as soon as the query changes; the request waits out the pause.
      startWith(loading),
    );
  }

  private fetch(term: string): Observable<SearchView> {
    return this.searchItemService.search(term, SEARCH_TYPES, undefined, ITEM_SEARCH_LIMIT).pipe(
      map((items): SearchView => ({
        status: 'ready',
        items: items.filter(item => allowsGrantingView(item.permissions)),
        truncated: items.length >= ITEM_SEARCH_LIMIT,
      })),
      catchError(() => of<SearchView>({ status: 'error' })),
    );
  }
}

/** Matches the existing content search so accented titles are found the same way. */
function normalizeSearchTerm(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}
