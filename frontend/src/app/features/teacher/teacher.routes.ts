import { Routes } from '@angular/router';
import { MainLayoutComponent } from '../../layouts/main-layout/main-layout.component';

export const teacherRoutes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    data: { roles: ['teacher'] },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./dashboard/teacher-dashboard.component').then(m => m.TeacherDashboardComponent) },
      { path: 'courses', loadComponent: () => import('./courses/teacher-courses.component').then(m => m.TeacherCoursesComponent) },
      { path: 'recitations', loadComponent: () => import('./recitations/teacher-recitations.component').then(m => m.TeacherRecitationsComponent) },
      { path: 'attendance', loadComponent: () => import('./attendance/teacher-attendance.component').then(m => m.TeacherAttendanceComponent) },
      { path: 'homework', loadComponent: () => import('./homework/teacher-homework.component').then(m => m.TeacherHomeworkComponent) },
      { path: 'reports', loadComponent: () => import('./reports/teacher-reports.component').then(m => m.TeacherReportsComponent) },
    ],
  },
];
