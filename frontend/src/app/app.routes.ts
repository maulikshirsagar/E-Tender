import { Routes } from '@angular/router';
import { authGuard, adminGuard, userGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  // Public routes
  { path: 'home',     loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
  { path: 'login',    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent) },
  { path: 'about',    loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent) },
  { path: 'contact',  loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent) },

  // Admin routes (protected)
  {
    path: 'admin-dashboard',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
  },
  {
    path: 'tender-management',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./pages/tender-management/tender-management.component').then(m => m.TenderManagementComponent)
  },
  {
    path: 'bid-management',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./pages/bid-management/bid-management.component').then(m => m.BidManagementComponent)
  },
  {
    path: 'document-management',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./pages/document-management/document-management.component').then(m => m.DocumentManagementComponent)
  },
  {
    path: 'contract-allotment',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./pages/contract-allotment/contract-allotment.component').then(m => m.ContractAllotmentComponent)
  },
  {
    path: 'reports',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./pages/reports/reports.component').then(m => m.ReportsComponent)
  },
  {
    path: 'notifications',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/notifications/notifications.component').then(m => m.NotificationsComponent)
  },

  // User routes (protected)
  {
    path: 'user-dashboard',
    canActivate: [authGuard, userGuard],
    loadComponent: () => import('./pages/user-dashboard/user-dashboard.component').then(m => m.UserDashboardComponent)
  },
  {
    path: 'tenders',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tenders/tenders.component').then(m => m.TendersComponent)
  },
  {
    path: 'my-bids',
    canActivate: [authGuard, userGuard],
    loadComponent: () => import('./pages/my-bids/my-bids.component').then(m => m.MyBidsComponent)
  },
  {
    path: 'my-documents',
    canActivate: [authGuard, userGuard],
    loadComponent: () => import('./pages/my-documents/my-documents.component').then(m => m.MyDocumentsComponent)
  },
  {
    path: 'my-contracts',
    canActivate: [authGuard, userGuard],
    loadComponent: () => import('./pages/my-contracts/my-contracts.component').then(m => m.MyContractsComponent)
  },
  {
    path: 'feedback',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/feedback/feedback.component').then(m => m.FeedbackComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent)
  },

  // Fallback
  { path: '**', redirectTo: 'home' }
];
