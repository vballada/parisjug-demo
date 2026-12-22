import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Links } from './links/links';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  { path: '', component: Home, title: 'My App' },
  { path: 'links', component: Links, title: 'Links · My App' },
  { path: '**', component: NotFound, title: 'Not found · My App' },
];
