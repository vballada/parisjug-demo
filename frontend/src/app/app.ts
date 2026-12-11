import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Banner } from './banner/banner';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Banner],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
