import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Static page, the same for everyone.
  { path: 'login', renderMode: RenderMode.Prerender },
  // These need the auth cookie, which only the browser can send to the API.
  { path: 'cart', renderMode: RenderMode.Client },
  { path: 'checkout', renderMode: RenderMode.Client },
  // Products need live data. This also covers the redirect from '/'.
  { path: '**', renderMode: RenderMode.Server },
];
