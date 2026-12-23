import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ParisNight } from '../paris-night/paris-night';
import { reloadOnNewBuild } from '../reveal/new-build';

@Component({
  selector: 'app-not-found',
  imports: [ParisNight, RouterLink],
  template: `
    <app-paris-night>
      <h1 data-testid="not-found">404</h1>
      <p>This page does not exist… yet.</p>
      <a routerLink="/">Back home</a>
    </app-paris-night>
  `,
  styles: `
    h1 { margin: 0; font-size: clamp(6rem, 15vw, 14rem); font-weight: 800; line-height: .85; letter-spacing: -.03em; }
    p { margin: 24px 0 28px; font-size: clamp(1.3rem, 2.2vw, 2rem); line-height: 1.3; }
    a { display: inline-block; padding: 14px 26px; border-radius: 14px; background: var(--amber); color: var(--ink); font-weight: 700; text-decoration: none; }
    a:hover { background: #ffc56c; }
  `,
})
export class NotFound {
  constructor() {
    reloadOnNewBuild();
  }
}
