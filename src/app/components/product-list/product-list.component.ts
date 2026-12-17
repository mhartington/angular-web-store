import { Component, computed, effect, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { Product } from '../../types';
import { RouterLink } from '@angular/router';
import { QueryState } from '../../services/state.service';
import { getProducts } from '../../utils/api';
import { NgOptimizedImage } from '@angular/common';

interface ProductResponse {
  products: Product[];
}
@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, NgOptimizedImage],
})
export class ProductList {
  readonly queryState = inject(QueryState);
  category = signal('');
  search = signal('');
  data = this.queryState.query<ProductResponse>({
    key: `products`,
    queryFn: () => getProducts(this.category()!),
  });
  filteredProducts = computed(
    () =>
      this.data
        .value()
        ?.products?.filter((product) =>
          product.name.toLowerCase().includes(this.search().toLowerCase()),
        ) || [],
  );

  constructor() {
    effect(() => {
      this.data.reload();
    });
  }

  setCategory(event: Event) {
    const target = event.target as HTMLSelectElement;
    const category = target.value;
    this.category.set(category);
  }
  setSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    const searchTerm = target.value;
    this.search.set(searchTerm);
  }
}
