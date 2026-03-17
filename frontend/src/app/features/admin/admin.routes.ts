import { Routes } from '@angular/router';
import { MainLayoutComponent } from '../../layouts/main-layout/main-layout.component';

export const adminRoutes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    data: { roles: ['admin'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent) },
      { path: 'users/students', loadComponent: () => import('./users/students/admin-students.component').then(m => m.AdminStudentsComponent) },
      { path: 'users/teachers', loadComponent: () => import('./users/teachers/admin-teachers.component').then(m => m.AdminTeachersComponent) },
      { path: 'courses', loadComponent: () => import('./courses/admin-courses.component').then(m => m.AdminCoursesComponent) },
      { path: 'attendance', loadComponent: () => import('./attendance/admin-attendance.component').then(m => m.AdminAttendanceComponent) },
      { path: 'payments', loadComponent: () => import('./payments/admin-payments.component').then(m => m.AdminPaymentsComponent) },
      { path: 'salaries', loadComponent: () => import('./salaries/admin-salaries.component').then(m => m.AdminSalariesComponent) },
      { path: 'analytics', loadComponent: () => import('./analytics/admin-analytics.component').then(m => m.AdminAnalyticsComponent) },
    ],
  },
];
