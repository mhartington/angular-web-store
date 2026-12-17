import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideExperimentalWebMcpTools,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import {
  provideClientHydration,
  withEventReplay,
  withNoIncrementalHydration
} from '@angular/platform-browser';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { getProducts } from './utils/api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    provideClientHydration(withEventReplay(), withNoIncrementalHydration()),
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: { duration: 4000, horizontalPosition: 'end', verticalPosition: 'bottom' },
    },
    provideExperimentalWebMcpTools([
      {
        name: 'searchCatalog',
        description: 'Searches products by name or category with an optional maximum price in USD.',
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Part of a product name or category, e.g. "wireless" or "electronics".',
            },
            maxPrice: { type: 'number', description: 'Optional max price in USD.' },
          },
          required: ['query'],
          additionalProperties: false,
        },
        annotations: { readOnlyHint: true },
        execute: async ({ query, maxPrice }) => {
          // Agents don't always follow the schema, so check at runtime too.
          if (typeof query !== 'string') throw new Error(`Invalid query: ${query}`);
          if (maxPrice !== undefined && !Number.isFinite(maxPrice)) {
            throw new Error(`Invalid maxPrice: ${maxPrice}`);
          }

          const { products } = await getProducts();
          const search = query.trim().toLowerCase();
          const results = products.filter(
            (product) =>
              (product.name.toLowerCase().includes(search) ||
                product.category.toLowerCase().includes(search)) &&
              (maxPrice === undefined || product.price <= maxPrice),
          );

          return {
            content: [{ type: 'text', text: JSON.stringify(results) }],
          };
        },
      },
    ]),
  ],
};
