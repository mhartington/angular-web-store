import { Component, computed, effect, inject, signal } from '@angular/core';
import { Product } from '../../types';
import { RouterLink } from '@angular/router';
import { StateService } from '../../services/state.service';
import { getProducts } from '../../utils/api';
import { NgOptimizedImage } from '@angular/common';

interface ProductResponse {
  products: Product[];
}
@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  imports: [RouterLink, NgOptimizedImage],
})
export class ProductList {
  category = signal('');
  search = signal('');
  readonly stateService = inject(StateService);
  data = this.stateService.query<ProductResponse>(`products`, async () =>
    getProducts(this.category()),
  );

  filteredProducts = computed(
    () =>
      this.data
        .data()
        ?.products?.filter((product) =>
          product.name.toLowerCase().includes(this.search().toLowerCase()),
        ) || [],
  );

  constructor() {
    effect(() => {
      this.data.refetch();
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
