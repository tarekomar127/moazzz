import { Routes } from '@angular/router';
import { MainLayoutComponent } from '../../layouts/main-layout/main-layout.component';

export const studentRoutes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    data: { roles: ['student'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./dashboard/student-dashboard.component').then(m => m.StudentDashboardComponent) },
      { path: 'courses', loadComponent: () => import('./courses/student-courses.component').then(m => m.StudentCoursesComponent) },
      { path: 'recitations', loadComponent: () => import('./recitations/history/recitations-history.component').then(m => m.RecitationsHistoryComponent) },
      { path: 'recitations/upload', loadComponent: () => import('./recitations/upload/recitation-upload.component').then(m => m.RecitationUploadComponent) },
      { path: 'homework', loadComponent: () => import('./homework/student-homework.component').then(m => m.StudentHomeworkComponent) },
      { path: 'attendance', loadComponent: () => import('./attendance/student-attendance.component').then(m => m.StudentAttendanceComponent) },
      { path: 'progress', loadComponent: () => import('./progress/student-progress.component').then(m => m.StudentProgressComponent) },
      { path: 'payments', loadComponent: () => import('./payments/student-payments.component').then(m => m.StudentPaymentsComponent) },
    ],
  },
];
