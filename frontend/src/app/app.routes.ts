import { Routes } from '@angular/router';
import { Home } from './home/home';
import { NotFound } from './not-found/not-found';
import { TalkPage } from './talk-page/talk-page';

export const routes: Routes = [
  { path: '', component: Home, title: 'My App' },
  { path: 'links', component: TalkPage, title: 'Talk links · My App' },
  { path: '**', component: NotFound, title: 'Not found · My App' },
];
