import {
  computed,
  declareExperimentalWebMcpTool,
  effect,
  inject,
  Injectable,
  Injector,
  isDevMode,
  signal,
  Signal,
  untracked,
} from '@angular/core';

export interface Query<T> {
  /** Last loaded value. Kept while refetching, `null` while the query is disabled. */
  value: Signal<T | null>;
  isLoading: Signal<boolean>;
  /** Error of the last finished request. Kept while refetching, cleared by the next success. */
  error: Signal<unknown>;
  /** Refetches, replacing any request in flight. Does nothing while the query is disabled. */
  reload: () => Promise<void>;
  /** Resolves once no request is pending. Never rejects: check `error`. */
  whenSettled: () => Promise<void>;
  /** Cancels any request and drops the value. An enabled query then loads again. */
  reset: () => void;
}

interface QueryOptions<T> {
  key: string;
  queryFn: (signal: AbortSignal) => Promise<T>;
  enabled?: Signal<unknown>;
}

interface QueryData<T> {
  status: 'idle' | 'loading' | 'settled';
  value: T | null;
  error: unknown;
}

@Injectable({ providedIn: 'root' })
export class QueryState {
  private readonly injector = inject(Injector);
  private readonly queries = new Map<string, Query<unknown>>();

  constructor() {
    if (!isDevMode()) return;

    declareExperimentalWebMcpTool({
      name: 'debugQueryCache',
      description:
        'Lists every query in the QueryState cache with its loading state, error, and whether it has data. ' +
        'Use it to check whether a query was invalidated, is stuck loading, or failed.',
      annotations: { readOnlyHint: true, debugging: true },
      execute: () => {
        const queries = [...this.queries].map(([key, query]) => ({
          key,
          isLoading: query.isLoading(),
          error: query.error() ? String(query.error()) : null,
          hasValue: query.value() !== null,
        }));
        return { content: [{ type: 'text', text: JSON.stringify(queries) }] };
      },
    });
  }

  query<T>({ key, queryFn, enabled = signal(true) }: QueryOptions<T>): Query<T> {
    const existing = this.queries.get(key);
    if (existing) return existing as Query<T>;

    const idle: QueryData<T> = { status: 'idle', value: null, error: null };
    const data = signal(idle);
    const status = computed(() => data().status);
    const isEnabled = computed(() => !!enabled());

    // The controller of the current request. A response is only stored while its controller is current.
    let current: AbortController | null = null;
    let request: Promise<void> = Promise.resolve();

    const fetchData = async (controller: AbortController) => {
      let result: Partial<QueryData<T>>;
      try {
        result = { value: await queryFn(controller.signal), error: null };
      } catch (error) {
        result = { error };
      }
      if (current !== controller) return;
      current = null;
      data.update((previous) => ({ ...previous, ...result, status: 'settled' }));
    };

    const load = () => {
      current?.abort();
      current = new AbortController();
      data.update((previous) => ({ ...previous, status: 'loading' }));
      request = fetchData(current);
    };

    const reset = () => {
      current?.abort();
      current = null;
      data.set(idle);
    };

    const whenSettled = async () => {
      if (untracked(isEnabled) && untracked(status) === 'idle') load();
      // A newer request may have replaced the awaited one, so check again.
      while (current) await request;
    };

    const query: Query<T> = {
      // Derived from `enabled`, so data disappears at once, before the effect below has run.
      value: computed(() => (isEnabled() ? data().value : null)),
      error: computed(() => (isEnabled() ? data().error : null)),
      isLoading: computed(() => isEnabled() && status() !== 'settled'),
      reload: async () => {
        if (!untracked(isEnabled)) return;
        load();
        await whenSettled();
      },
      whenSettled,
      reset,
    };
    this.queries.set(key, query);

    // Uses the root injector: the query must outlive the component that first asked for it.
    effect(
      () => {
        const idleNow = status() === 'idle';
        if (isEnabled() === idleNow) untracked(idleNow ? load : reset);
      },
      { injector: this.injector },
    );

    return query;
  }

  /** Drops all cached data, for example when another user signs in. */
  reset(): void {
    this.queries.forEach((query) => query.reset());
  }
}
