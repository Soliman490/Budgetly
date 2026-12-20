import { Routes } from '@angular/router';

import { Dashboard } from './features/dashboard/dashboard';
import { Transactions } from './features/transactions/transactions';
import { Income } from './features/income/income';
import { Budgets } from './features/budgets/budgets';
import { Goals } from './features/goals/goals';
import { Reports } from './features/reports/reports';
import { Settings } from './features/settings/settings';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { authGuard, guestGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', component: Login, canActivate: [guestGuard] },
  { path: 'register', component: Register, canActivate: [guestGuard] },

  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'transactions', component: Transactions, canActivate: [authGuard] },
  { path: 'income', component: Income, canActivate: [authGuard] },
  { path: 'budgets', component: Budgets, canActivate: [authGuard] },
  { path: 'goals', component: Goals, canActivate: [authGuard] },
  { path: 'reports', component: Reports, canActivate: [authGuard] },
  { path: 'settings', component: Settings, canActivate: [authGuard] },

  { path: '**', redirectTo: 'dashboard' }
];
