import { Routes } from '@angular/router';
import { Home } from './home/home';
import { NotFound } from './not-found/not-found';
import { Talk } from './talk/talk';

export const routes: Routes = [
  { path: '', component: Home, title: 'My App' },
  { path: 'links', component: Talk, title: 'Talk · My App' },
  { path: '**', component: NotFound, title: 'Not found · My App' },
];
