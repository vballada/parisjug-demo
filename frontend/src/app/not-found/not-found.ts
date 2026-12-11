import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <h1 data-testid="not-found">404</h1>
    <p>This page does not exist… yet.</p>
    <a routerLink="/">Back home</a>
  `,
  styles: `h1 { font-size: 4rem; margin: 0; } a { color: #7dd3c8; }`,
})
export class NotFound {}
