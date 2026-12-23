import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Banner } from './banner/banner';
import { Reveal } from './reveal/reveal';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Banner, Reveal],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
