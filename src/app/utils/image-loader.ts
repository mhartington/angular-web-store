import type { ImageLoaderConfig } from '@angular/common';

// Used for the plain `src`, which only browsers without `srcset` support request.
const FALLBACK_WIDTH = 1280;

/** Requests Pexels images at the size they are shown. Leaves other image URLs unchanged. */
export function pexelsImageLoader({ src, width, height }: ImageLoaderConfig): string {
  if (!src.startsWith('https://images.pexels.com/')) return src;

  const url = new URL(src);
  url.searchParams.set('auto', 'compress');
  url.searchParams.set('cs', 'tinysrgb');
  url.searchParams.set('w', String(width ?? FALLBACK_WIDTH));
  if (width && height) {
    url.searchParams.set('h', String(height));
    url.searchParams.set('fit', 'crop');
  }
  return url.href;
}
