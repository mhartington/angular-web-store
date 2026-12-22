import { Component, computed, linkedSignal, resource, signal } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../types';
import { getProducts } from '../../utils/api';

const PRIORITY_IMAGE_COUNT = 4;

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  imports: [NgOptimizedImage, RouterLink],
})
export class ProductList {
  readonly category = signal('');
  readonly search = signal('');

  readonly data = resource({
    // Reuses the server-rendered products on hydration instead of fetching them again.
    id: 'products',
    params: () => ({ category: this.category() }),
    loader: ({ params, abortSignal }) => getProducts(params.category, abortSignal),
  });

  // Keeps the previous products on screen while another category loads.
  readonly products = linkedSignal<Product[] | undefined, Product[]>({
    source: () => (this.data.hasValue() ? this.data.value().products : undefined),
    computation: (products, previous) => products ?? previous?.value ?? [],
  });

  readonly filteredProducts = computed(() => {
    const search = this.search().toLowerCase();
    return this.products().filter((product) => product.name.toLowerCase().includes(search));
  });

  // Fixed after the first load: NgOptimizedImage throws in dev mode if `priority` changes on a
  // rendered image, which would happen if it followed the position in the filtered list.
  readonly priorityIds = linkedSignal<Product[], Set<string>>({
    source: this.products,
    computation: (products, previous) =>
      previous?.value.size
        ? previous.value
        : new Set(products.slice(0, PRIORITY_IMAGE_COUNT).map((product) => product.id)),
  });

  setCategory(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.category.set(target.value);
  }

  setSearch(event: Event) {
    const target = event.target as HTMLInputElement;
    this.search.set(target.value);
  }
}
