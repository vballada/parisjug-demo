import { Routes } from '@angular/router';
import { Home } from './home/home';
import { NotFound } from './not-found/not-found';
import { TalkPage } from './talk-page/talk-page';

export const routes: Routes = [
  { path: '', component: Home, title: 'Paris JUG' },
  { path: 'links', component: TalkPage, title: 'Links · Paris JUG' },
  { path: '**', component: NotFound, title: 'Not found · Paris JUG' },
];
