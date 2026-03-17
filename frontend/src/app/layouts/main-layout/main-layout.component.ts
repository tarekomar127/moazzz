import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { LanguageSwitcherComponent } from '../../shared/components/language-switcher/language-switcher.component';
import { User } from '../../core/models/user.model';

interface NavItem {
  label: string;
  labelAr: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule, TranslateModule, LanguageSwitcherComponent],
  template: `
    <div class="app-shell" [class.sidebar-collapsed]="sidebarCollapsed()">
      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-logo">☪️</div>
          <div class="brand-text" *ngIf="!sidebarCollapsed()">
            <div class="brand-name">زمر الجنة</div>
            <div class="brand-tagline">أكاديمية تحفيظ القرآن</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <a *ngFor="let item of navItems"
             [routerLink]="item.route"
             routerLinkActive="active"
             class="nav-item">
            <span class="nav-icon">{{ item.icon }}</span>
            <span class="nav-label" *ngIf="!sidebarCollapsed()">{{ item.labelAr }}</span>
          </a>
        </nav>

        <div class="sidebar-footer" *ngIf="!sidebarCollapsed()">
          <button class="logout-btn" (click)="logout()">
            🚪 تسجيل الخروج
          </button>
        </div>
      </aside>

      <!-- Main Content -->
      <div class="main-content">
        <!-- Header -->
        <header class="app-header">
          <button class="toggle-btn" (click)="toggleSidebar()">☰</button>
          <div class="header-title">{{ pageTitle }}</div>
          <div class="header-actions">
            <app-language-switcher />
            <div class="notif-btn" (click)="toggleNotifications()">
              🔔
              <span class="notif-badge" *ngIf="(notifService.unreadCount$ | async) as count">
                {{ count > 0 ? count : '' }}
              </span>
            </div>
            <div class="user-avatar">
              {{ currentUser?.name?.charAt(0) || 'U' }}
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="page-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-shell {
      display: flex;
      min-height: 100vh;
      background: var(--color-bg);
    }
    .sidebar {
      width: 260px;
      background: linear-gradient(160deg, var(--color-primary) 0%, var(--color-secondary) 100%);
      color: white;
      display: flex;
      flex-direction: column;
      transition: width 0.3s ease;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
    }
    .sidebar-collapsed .sidebar { width: 70px; }
    .sidebar-brand {
      padding: 24px 16px;
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1px solid rgba(255,255,255,0.15);
    }
    .brand-logo { font-size: 2rem; }
    .brand-name { font-size: 1.1rem; font-weight: 700; }
    .brand-tagline { font-size: 0.75rem; opacity: 0.8; }
    .sidebar-nav {
      padding: 16px 8px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      border-radius: 10px;
      color: rgba(255,255,255,0.8);
      text-decoration: none;
      transition: all 0.2s;
      font-size: 0.9rem;
      font-weight: 500;
    }
    .nav-item:hover, .nav-item.active {
      background: rgba(255,255,255,0.2);
      color: white;
    }
    .nav-icon { font-size: 1.2rem; min-width: 24px; text-align: center; }
    .sidebar-footer { padding: 16px; border-top: 1px solid rgba(255,255,255,0.15); }
    .logout-btn {
      width: 100%;
      background: rgba(255,255,255,0.1);
      color: white;
      border: none;
      padding: 10px;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
    }
    .logout-btn:hover { background: rgba(220,53,69,0.4); }
    .main-content { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .app-header {
      background: var(--color-surface);
      padding: 0 24px;
      height: 64px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .toggle-btn { background: none; border: none; font-size: 1.4rem; cursor: pointer; padding: 8px; border-radius: 8px; }
    .toggle-btn:hover { background: #f0f0f0; }
    .header-title { flex: 1; font-weight: 600; font-size: 1.1rem; }
    .header-actions { display: flex; align-items: center; gap: 16px; }
    .notif-btn { position: relative; cursor: pointer; font-size: 1.3rem; }
    .notif-badge {
      position: absolute; top: -6px; inset-inline-end: -6px;
      background: #dc3545; color: white; font-size: 0.65rem;
      width: 18px; height: 18px; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-weight: 700;
    }
    .user-avatar {
      width: 38px; height: 38px; background: var(--color-primary);
      color: white; border-radius: 50%; display: flex;
      align-items: center; justify-content: center;
      font-weight: 700; font-size: 1rem; cursor: pointer;
    }
    .page-content { padding: 24px; flex: 1; }
    @media (max-width: 768px) {
      .sidebar { width: 0; overflow: hidden; }
      .app-shell:not(.sidebar-collapsed) .sidebar { width: 260px; position: fixed; z-index: 200; }
    }
  `],
})
export class MainLayoutComponent implements OnInit {
  sidebarCollapsed = signal(false);
  currentUser: User | null = null;
  pageTitle = 'زمر الجنة';
  navItems: NavItem[] = [];

  constructor(
    private authService: AuthService,
    public notifService: NotificationService,
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.buildNavItems();
    this.notifService.loadUnreadCount();
  }

  buildNavItems(): void {
    const role = this.currentUser?.role;
    if (role === 'student') {
      this.navItems = [
        { label: 'Dashboard', labelAr: 'الرئيسية', icon: '🏠', route: '/student/dashboard' },
        { label: 'Courses', labelAr: 'الدورات', icon: '📚', route: '/student/courses' },
        { label: 'Recitations', labelAr: 'التسميع', icon: '🎙️', route: '/student/recitations' },
        { label: 'Homework', labelAr: 'الواجبات', icon: '📝', route: '/student/homework' },
        { label: 'Attendance', labelAr: 'الحضور', icon: '📅', route: '/student/attendance' },
        { label: 'Progress', labelAr: 'التقدم', icon: '📈', route: '/student/progress' },
        { label: 'Payments', labelAr: 'المدفوعات', icon: '💳', route: '/student/payments' },
      ];
    } else if (role === 'teacher') {
      this.navItems = [
        { label: 'Dashboard', labelAr: 'الرئيسية', icon: '🏠', route: '/teacher/dashboard' },
        { label: 'Courses', labelAr: 'الدورات', icon: '📚', route: '/teacher/courses' },
        { label: 'Recitations', labelAr: 'التسميع', icon: '🎙️', route: '/teacher/recitations' },
        { label: 'Attendance', labelAr: 'الحضور', icon: '📅', route: '/teacher/attendance' },
        { label: 'Homework', labelAr: 'الواجبات', icon: '📝', route: '/teacher/homework' },
        { label: 'Reports', labelAr: 'التقارير', icon: '📊', route: '/teacher/reports' },
      ];
    } else if (role === 'admin') {
      this.navItems = [
        { label: 'Dashboard', labelAr: 'الرئيسية', icon: '🏠', route: '/admin/dashboard' },
        { label: 'Students', labelAr: 'الطلاب', icon: '👨‍🎓', route: '/admin/users/students' },
        { label: 'Teachers', labelAr: 'المعلمون', icon: '👨‍🏫', route: '/admin/users/teachers' },
        { label: 'Courses', labelAr: 'الدورات', icon: '📚', route: '/admin/courses' },
        { label: 'Attendance', labelAr: 'الحضور', icon: '📅', route: '/admin/attendance' },
        { label: 'Payments', labelAr: 'المدفوعات', icon: '💰', route: '/admin/payments' },
        { label: 'Salaries', labelAr: 'الرواتب', icon: '💵', route: '/admin/salaries' },
        { label: 'Analytics', labelAr: 'الإحصائيات', icon: '📊', route: '/admin/analytics' },
      ];
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed.update(v => !v);
  }

  toggleNotifications(): void {
    // Could open a dropdown — placeholder
  }

  logout(): void {
    this.authService.logout();
  }
}
