import { Component } from '@angular/core';

@Component({
  selector: 'app-home',
  template: `
    <h1>Welcome</h1>
    <p>The information banner above is served by the Spring Boot API.</p>
  `,
  styles: `h1 { margin-top: 0; }`,
})
export class Home {}
