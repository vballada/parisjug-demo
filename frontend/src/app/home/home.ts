import { Component } from '@angular/core';
import { ParisNight } from '../paris-night/paris-night';

@Component({
  selector: 'app-home',
  imports: [ParisNight],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly steps = [
    { name: 'Jira', text: 'An Epic asks for the page.' },
    { name: 'OpenSpec', text: 'The request becomes scenarios.' },
    { name: 'Contract', text: 'One OpenAPI file, written first.' },
    { name: 'Agents', text: 'Back and front, in parallel.' },
    { name: 'Xray', text: 'Every scenario has its test.' },
    { name: 'Live', text: 'Deployed, and Jira says Done.' },
  ];
}
