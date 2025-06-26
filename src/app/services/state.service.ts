import { Injectable, signal, Signal, effect, EffectRef } from '@angular/core';

type QueryState<T> = {
  data: Signal<T | null>;
  isLoading: Signal<boolean>;
  error: Signal<any>;
  refetch: () => void;
  invalidate: () => void;
};

type QueryOptions = {
  enabled?: Signal<unknown>;
};

@Injectable({ providedIn: 'root' })
export class StateService {
  private queries = new Map<string, QueryState<any>>();
  private effects = new Map<string, EffectRef>();

  query<T>(
    key: string,
    fetcher: () => Promise<T>,
    options: QueryOptions = {}
  ): QueryState<T> {
    if (this.queries.has(key)) {
      return this.queries.get(key)!;
    }

    const data = signal<T | null>(null);
    const isLoading = signal<boolean>(false);
    const error = signal<any>(null);

    const load = async () => {
      isLoading.set(true);
      error.set(null);
      try {
        const result = await fetcher();
        data.set(result);
      } catch (err) {
        error.set(err);
      } finally {
        isLoading.set(false);
      }
    };

    // Only run the query if enabled is true (or not provided)
    if (options.enabled) {
      const effectRef = effect(() => {
        if (options.enabled!()) {
          load();
        }
      });
      this.effects.set(key, effectRef);
    } else {
      load();
    }

    const state: QueryState<T> = {
      data,
      isLoading,
      error,
      refetch: load,
      invalidate: async () => {
        data.set(null);
        load();
      },
    };

    this.queries.set(key, state);
    return state;
  }

  invalidateQuery(key: string): void {
    if (this.queries.has(key)) {
      const query = this.queries.get(key)!;
      query.invalidate();
    }
  }
  invalidateQueries(): void {
    this.queries.forEach((query) => {
      query.invalidate();
    });
  }
}
