import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Links } from './links/links';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  { path: '', component: Home, title: 'Paris JUG' },
  { path: 'links', component: Links, title: 'Links · Paris JUG' },
  { path: '**', component: NotFound, title: 'Not found · Paris JUG' },
];
