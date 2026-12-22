import { afterNextRender, inject, Injectable, Injector } from '@angular/core';

const loadSnackBar = () => import('@angular/material/snack-bar');

/** Shows short messages. Loads Material's snack bar lazily to keep it out of the initial bundle. */
@Injectable({ providedIn: 'root' })
export class Notifier {
  private readonly injector = inject(Injector);

  constructor() {
    // Loads it early, so that an error message can still be shown after the connection drops.
    afterNextRender(() => {
      // Safari has no requestIdleCallback.
      const whenIdle = globalThis.requestIdleCallback ?? ((load: () => void) => setTimeout(load, 1000));
      // A failure isn't fatal here: `open` tries again.
      whenIdle(() => void loadSnackBar().catch(() => undefined));
    });
  }

  async open(message: string): Promise<void> {
    try {
      const { MatSnackBar } = await loadSnackBar();
      this.injector.get(MatSnackBar).open(message, undefined, {
        duration: 4000,
        horizontalPosition: 'end',
        verticalPosition: 'bottom',
      });
    } catch (error) {
      console.error(`Couldn't show the message "${message}"`, error);
    }
  }
}
