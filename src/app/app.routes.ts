import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';

// Layouts
import { PublicLayout } from './layouts/public-layout/public-layout';
import { CandidateLayout } from './layouts/candidate-layout/candidate-layout';
import { RecruiterLayout } from './layouts/recruiter-layout/recruiter-layout';
import { AdminLayout } from './layouts/admin-layout/admin-layout';

// Features (Public)
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { JobList } from './features/jobs/job-list/job-list';
import { JobDetail } from './features/jobs/job-detail/job-detail';
import { LandingPage } from './features/public/landing-page/landing-page';

export const routes: Routes = [
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: '', component: LandingPage },
      { path: 'jobs', component: JobList },
      { path: 'jobs/:id', component: JobDetail },
      { path: 'login', component: Login },
      { path: 'register', component: Register },
      { path: 'auth/callback', loadComponent: () => import('./features/auth/oauth-callback/oauth-callback').then(m => m.OauthCallback) },
    ]
  },
  {
    path: 'candidate',
    component: CandidateLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CANDIDATE'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/candidate/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'profile', loadComponent: () => import('./features/candidate/profile/profile').then(m => m.Profile) },
      { path: 'saved-jobs', loadComponent: () => import('./features/candidate/saved-jobs/saved-jobs').then(m => m.SavedJobs) },
      { path: 'applications', loadComponent: () => import('./features/candidate/applications/applications').then(m => m.Applications) },
      { path: 'applications/:id', loadComponent: () => import('./features/candidate/application-detail/application-detail').then(m => m.ApplicationDetail) },
      { path: 'interviews', loadComponent: () => import('./features/candidate/interviews/interviews').then(m => m.Interviews) },
      { path: 'notifications', loadComponent: () => import('./features/candidate/notifications/notifications').then(m => m.Notifications) },
      { path: 'messages', loadComponent: () => import('./shared/messages/messages').then(m => m.Messages) }
    ]
  },
  {
    path: 'recruiter',
    component: RecruiterLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['RECRUITER'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/recruiter/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'profile', loadComponent: () => import('./features/recruiter/profile/profile').then(m => m.Profile) },
      { path: 'jobs', loadComponent: () => import('./features/recruiter/jobs/jobs').then(m => m.Jobs) },
      { path: 'jobs/create', loadComponent: () => import('./features/recruiter/job-form/job-form').then(m => m.JobForm) },
      { path: 'jobs/edit/:id', loadComponent: () => import('./features/recruiter/job-form/job-form').then(m => m.JobForm) },
      { path: 'jobs/:id/applications', loadComponent: () => import('./features/recruiter/job-applications/job-applications').then(m => m.JobApplications) },
      { path: 'applications', loadComponent: () => import('./features/recruiter/job-applications/job-applications').then(m => m.JobApplications) },
      { path: 'interviews', loadComponent: () => import('./features/recruiter/interviews/interviews').then(m => m.Interviews) },
      { path: 'analytics', loadComponent: () => import('./features/recruiter/analytics/analytics').then(m => m.Analytics) },
      { path: 'subscriptions', loadComponent: () => import('./features/recruiter/subscriptions/subscriptions').then(m => m.Subscriptions) },
      { path: 'invoices', loadComponent: () => import('./features/recruiter/invoices/invoices').then(m => m.Invoices) },
      { path: 'notifications', loadComponent: () => import('./features/recruiter/notifications/notifications').then(m => m.Notifications) },
      { path: 'messages', loadComponent: () => import('./shared/messages/messages').then(m => m.Messages) }
    ]
  },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/admin/dashboard/dashboard').then(m => m.Dashboard) },
      { path: 'users', loadComponent: () => import('./features/admin/users/users').then(m => m.Users) },
      { path: 'jobs', loadComponent: () => import('./features/admin/jobs/jobs').then(m => m.Jobs) },
      { path: 'applications', loadComponent: () => import('./features/admin/applications/applications').then(m => m.AdminApplications) },
      { path: 'interviews', loadComponent: () => import('./features/admin/interviews/interviews').then(m => m.AdminInterviews) },
      { path: 'analytics', loadComponent: () => import('./features/admin/analytics/analytics').then(m => m.Analytics) },
      { path: 'subscriptions', loadComponent: () => import('./features/admin/subscriptions/subscriptions').then(m => m.Subscriptions) },
      { path: 'invoices', loadComponent: () => import('./features/admin/invoices/invoices').then(m => m.Invoices) },
      { path: 'notifications', loadComponent: () => import('./features/admin/notifications/notifications').then(m => m.Notifications) },
      { path: 'profile-detail/:role/:userId', loadComponent: () => import('./features/admin/profile-detail/profile-detail').then(m => m.ProfileDetail) }
    ]
  },
  { path: '**', redirectTo: '' }
];
