import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { BadgeDisplayComponent } from '../../../shared/components/badge-display/badge-display.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatCardComponent, BadgeDisplayComponent],
  template: `
    <div class="dashboard">
      <div class="welcome-banner">
        <h1>لوحة تحكم المسؤول</h1>
        <p>مرحباً بك في منصة زمر الجنة — إدارة شاملة للأكاديمية</p>
      </div>

      <div class="stats-grid">
        <app-stat-card icon="👨‍🎓" label="الطلاب النشطون" [value]="data.totalStudents" color="green" />
        <app-stat-card icon="👨‍🏫" label="المعلمون" [value]="data.totalTeachers" color="blue" />
        <app-stat-card icon="📚" label="الدورات النشطة" [value]="data.activeCourses" color="gold" />
        <app-stat-card icon="💰" label="إجمالي الإيرادات" [value]="data.totalRevenue + ' EGP'" color="green" />
        <app-stat-card icon="⏳" label="مدفوعات معلقة" [value]="data.pendingPayments" color="red" />
        <app-stat-card icon="🎙️" label="تسميعات معلقة" [value]="data.pendingRecitations" color="gold" />
        <app-stat-card icon="📅" label="نسبة الحضور" [value]="data.attendanceRate + '%'" color="blue" />
      </div>

      <div class="lower-section">
        <!-- Leaderboard -->
        <div class="card leaderboard-card">
          <h2 class="card-title">🏆 لوحة الصدارة</h2>
          <div class="leaderboard-list">
            <div class="leader-item" *ngFor="let student of leaderboard; let i = index">
              <div class="rank" [ngClass]="rankClass(i)">{{ i + 1 }}</div>
              <div class="leader-name">{{ student.nameAr || student.name }}</div>
              <div class="leader-points">{{ student.points }} نقطة</div>
              <app-badge-display [badge]="student.badge" />
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="card quick-actions-card">
          <h2 class="card-title">الإجراءات السريعة</h2>
          <div class="actions-grid">
            <a routerLink="/admin/users/students" class="action-btn green">👨‍🎓 إدارة الطلاب</a>
            <a routerLink="/admin/users/teachers" class="action-btn blue">👨‍🏫 إدارة المعلمين</a>
            <a routerLink="/admin/payments" class="action-btn gold">💳 إدارة المدفوعات</a>
            <a routerLink="/admin/salaries" class="action-btn purple">💵 إدارة الرواتب</a>
            <a routerLink="/admin/analytics" class="action-btn teal">📊 التقارير</a>
            <a routerLink="/admin/courses" class="action-btn green">📚 الدورات</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { display: flex; flex-direction: column; gap: 28px; }
    .welcome-banner { background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); color: white; border-radius: 16px; padding: 28px; }
    .welcome-banner h1 { font-size: 1.5rem; margin: 0 0 8px; }
    .welcome-banner p { opacity: 0.85; margin: 0; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
    .lower-section { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    .card { background: white; border-radius: 14px; padding: 24px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .card-title { font-size: 1.1rem; font-weight: 700; color: var(--color-primary); margin: 0 0 20px; }
    .leaderboard-list { display: flex; flex-direction: column; gap: 10px; }
    .leader-item { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 10px; background: #f8f9fa; }
    .rank { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.875rem; background: #dee2e6; }
    .rank.gold { background: #d4af37; color: white; }
    .rank.silver { background: #adb5bd; color: white; }
    .rank.bronze { background: #cd7f32; color: white; }
    .leader-name { flex: 1; font-weight: 600; font-size: 0.9rem; }
    .leader-points { font-size: 0.8rem; color: #6c757d; }
    .actions-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .action-btn { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 14px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 0.875rem; text-align: center; }
    .action-btn.green { background: #d4edda; color: #155724; }
    .action-btn.blue { background: #d1ecf1; color: #0c5460; }
    .action-btn.gold { background: #fff3cd; color: #856404; }
    .action-btn.purple { background: #e2d9f3; color: #4a1e8c; }
    .action-btn.teal { background: #d1ecf1; color: #0c5460; }
    @media (max-width: 768px) { .lower-section { grid-template-columns: 1fr; } }
  `],
})
export class AdminDashboardComponent implements OnInit {
  data: any = { totalStudents: 0, totalTeachers: 0, activeCourses: 0, totalRevenue: 0, pendingPayments: 0, pendingRecitations: 0, attendanceRate: 0 };
  leaderboard: any[] = [];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<any>('analytics/dashboard').subscribe({ next: (res) => { if (res.success) this.data = res.data; } });
    this.api.get<any>('analytics/leaderboard').subscribe({ next: (res) => { if (res.success) this.leaderboard = res.data?.slice(0, 5) || []; } });
  }

  rankClass(i: number): string {
    if (i === 0) return 'gold';
    if (i === 1) return 'silver';
    if (i === 2) return 'bronze';
    return '';
  }
}
