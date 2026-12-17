import { Injectable, signal, Signal, effect, EffectRef } from '@angular/core';

interface IQuery<T> {
  value: Signal<T | null>;
  isLoading: Signal<boolean>;
  error: Signal<unknown>;
  reload: () => void;
  invalidate: () => void;
}

interface QueryOptions<T> {
  key: string;
  queryFn: () => Promise<T>;
  enabled?: Signal<unknown>;
}

@Injectable({ providedIn: 'root' })
export class QueryState {
  private queries = new Map<string, IQuery<unknown>>();
  private effects = new Map<string, EffectRef>();

  query<T>(queryOpts: QueryOptions<T>): IQuery<T> {
    if (this.queries.has(queryOpts.key)) {
      return this.queries.get(queryOpts.key)! as IQuery<T>;
    }

    const data = signal<T | null>(null);
    const isLoading = signal<boolean>(false);
    const error = signal<unknown>(null);

    const load = async () => {
      isLoading.set(true);
      error.set(null);
      try {
        const result = await queryOpts.queryFn();
        data.set(result);
      } catch (err) {
        error.set(err);
      } finally {
        isLoading.set(false);
      }
    };

    // Only run the query if enabled is true (or not provided)
    if (queryOpts.enabled) {
      const effectRef = effect(() => {
        if (queryOpts.enabled!()) {
          load();
        }
      });
      this.effects.set(queryOpts.key, effectRef);
    } else {
      load();
    }

    const state: IQuery<T> = {
      value: data,
      isLoading,
      error,
      reload: load,
      invalidate: async () => {
        data.set(null);
        load();
      },
    };

    this.queries.set(queryOpts.key, state);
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