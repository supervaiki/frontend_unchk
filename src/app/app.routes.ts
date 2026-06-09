import {Routes} from '@angular/router';
import {authGuard} from './core/guards/auth';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login').then(m => m.Login)
  },
  {
    path: '',
    loadComponent: () => import('./features/main-layout').then(m => m.MainLayout),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'etudiants',
        loadComponent: () => import('./features/etudiants/etudiants').then(m => m.Etudiants)
      },
      {
        path: 'formations',
        loadComponent: () => import('./features/formations/formations').then(m => m.Formations)
      },
      {
        path: 'administration',
        loadComponent: () => import('./features/administration/administration').then(m => m.Administration)
      },
      {
        path: 'insertion',
        loadComponent: () => import('./features/insertion/insertion').then(m => m.Insertion)
      },
      {
        path: 'communication',
        loadComponent: () => import('./features/communication/communication').then(m => m.Communication)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
