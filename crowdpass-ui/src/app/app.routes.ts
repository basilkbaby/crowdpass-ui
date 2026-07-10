import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent),
    title: 'CrowdPass - Discover Live Events & Book Tickets',
  },
  {
    path: 'events',
    loadComponent: () => import('./pages/events/events.component').then((m) => m.EventsComponent),
    title: 'Events - CrowdPass',
  },
  {
    path: 'sell',
    loadComponent: () => import('./pages/sell/sell.component').then((m) => m.SellComponent),
    title: 'Sell Events - CrowdPass',
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about.component').then((m) => m.AboutComponent),
    title: 'About - CrowdPass',
  },
  {
    path: 'contact',
    loadComponent: () => import('./pages/contact/contact.component').then((m) => m.ContactComponent),
    title: 'Contact - CrowdPass',
  },
  { path: '**', redirectTo: '' },
];
