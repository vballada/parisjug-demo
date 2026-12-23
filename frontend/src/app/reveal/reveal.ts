import { Component, DestroyRef, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, take } from 'rxjs';
import { ParisNight } from '../paris-night/paris-night';
import { takeReveal } from './new-build';

const LASTS_MS = 5_000;

/** The sparkling Eiffel Tower, a few seconds, over a page that was a 404 until this build. */
@Component({
  selector: 'app-reveal',
  imports: [ParisNight],
  template: `
    @if (showing()) {
      <app-paris-night aria-hidden="true"><p>It’s live.</p></app-paris-night>
    }
  `,
  styleUrl: './reveal.css',
})
export class Reveal {
  protected readonly showing = signal(false);

  constructor() {
    if (!takeReveal()) return;
    const router = inject(Router);
    let timer: ReturnType<typeof setTimeout> | undefined;
    router.events
      .pipe(filter((event) => event instanceof NavigationEnd), take(1))
      .subscribe(() => {
        if (router.routerState.snapshot.root.firstChild?.routeConfig?.path === '**') return;
        this.showing.set(true);
        timer = setTimeout(() => this.showing.set(false), LASTS_MS);
      });
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }
}
