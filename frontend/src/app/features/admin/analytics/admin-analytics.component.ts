import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { BadgeDisplayComponent } from '../../../shared/components/badge-display/badge-display.component';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [CommonModule, BadgeDisplayComponent],
  template: `
    <div class="analytics-page">
      <h1 class="page-title">التحليلات والتقارير</h1>

      <!-- Leaderboard -->
      <div class="section-card">
        <h2>🏆 لوحة الصدارة</h2>
        <div class="leaderboard">
          <div class="leader-row" *ngFor="let s of leaderboard; let i = index">
            <div class="rank" [ngClass]="i < 3 ? ['gold','silver','bronze'][i] : ''">{{ i + 1 }}</div>
            <div class="leader-info">
              <strong>{{ s.nameAr || s.name }}</strong>
              <span class="pts">{{ s.points }} نقطة</span>
            </div>
            <app-badge-display [badge]="s.badge" />
          </div>
        </div>
      </div>

      <!-- Attendance Stats -->
      <div class="section-card">
        <h2>📅 إحصائيات الحضور (30 يوم)</h2>
        <div class="pie-stats" *ngIf="attendanceStats.stats">
          <div class="pie-item" *ngFor="let stat of attendanceStats.stats">
            <div class="pie-value" [ngClass]="stat._id">{{ stat.count }}</div>
            <div class="pie-label">{{ statusLabels[stat._id] }}</div>
          </div>
        </div>
      </div>

      <!-- Payment Stats -->
      <div class="section-card">
        <h2>💰 إحصائيات المدفوعات</h2>
        <div class="payment-stats" *ngIf="paymentStats.byStatus">
          <div class="payment-item" *ngFor="let p of paymentStats.byStatus">
            <div class="payment-count">{{ p.count }}</div>
            <div class="payment-label">{{ paymentLabels[p._id] }}</div>
            <div class="payment-total">{{ p.total | number }} EGP</div>
          </div>
        </div>
      </div>

      <!-- Student Rankings Table -->
      <div class="section-card">
        <h2>👨‍🎓 أداء الطلاب</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>الطالب</th><th>التسميعات</th><th>متوسط الدرجات</th><th>الحضور</th><th>النقاط</th></tr></thead>
            <tbody>
              <tr *ngFor="let s of studentStats">
                <td><strong>{{ s.student.nameAr || s.student.name }}</strong></td>
                <td>{{ s.totalRecitations }}</td>
                <td>{{ s.averageGrade }}/10</td>
                <td>{{ s.attendanceRate }}%</td>
                <td>🏆 {{ s.points }}</td>
              </tr>
              <tr *ngIf="studentStats.length === 0"><td colspan="5" class="empty">لا توجد بيانات</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics-page { display: flex; flex-direction: column; gap: 24px; }
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 8px; }
    .section-card { background: white; border-radius: 14px; padding: 24px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .section-card h2 { font-size: 1.1rem; font-weight: 700; color: #333; margin: 0 0 20px; }
    .leaderboard { display: flex; flex-direction: column; gap: 10px; }
    .leader-row { display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 10px; background: #f8f9fa; }
    .rank { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.875rem; background: #dee2e6; }
    .rank.gold { background: #d4af37; color: white; }
    .rank.silver { background: #adb5bd; color: white; }
    .rank.bronze { background: #cd7f32; color: white; }
    .leader-info { flex: 1; }
    .leader-info strong { font-size: 0.9rem; }
    .pts { font-size: 0.8rem; color: #6c757d; margin-inline-start: 8px; }
    .pie-stats { display: flex; gap: 16px; flex-wrap: wrap; }
    .pie-item { background: #f8f9fa; border-radius: 12px; padding: 16px 24px; text-align: center; min-width: 100px; }
    .pie-value { font-size: 1.8rem; font-weight: 700; }
    .pie-value.present { color: #198754; }
    .pie-value.absent { color: #dc3545; }
    .pie-value.late { color: #ffc107; }
    .pie-value.excused { color: #17a2b8; }
    .pie-label { font-size: 0.8rem; color: #6c757d; margin-top: 4px; }
    .payment-stats { display: flex; gap: 16px; flex-wrap: wrap; }
    .payment-item { background: #f8f9fa; border-radius: 12px; padding: 16px 24px; text-align: center; min-width: 120px; }
    .payment-count { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); }
    .payment-label { font-size: 0.8rem; color: #6c757d; }
    .payment-total { font-size: 0.875rem; font-weight: 600; color: #198754; margin-top: 4px; }
    .table-wrap { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 12px 16px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class AdminAnalyticsComponent implements OnInit {
  leaderboard: any[] = [];
  attendanceStats: any = { stats: [], byDay: [] };
  paymentStats: any = { byStatus: [], byMonth: [] };
  studentStats: any[] = [];
  statusLabels: Record<string, string> = { present: 'حاضر', absent: 'غائب', late: 'متأخر', excused: 'معذور' };
  paymentLabels: Record<string, string> = { paid: 'مدفوع', pending: 'معلق', overdue: 'متأخر', cancelled: 'ملغي' };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<any>('analytics/leaderboard').subscribe({ next: (res) => { if (res.success) this.leaderboard = res.data || []; } });
    this.api.get<any>('analytics/attendance').subscribe({ next: (res) => { if (res.success) this.attendanceStats = res.data; } });
    this.api.get<any>('analytics/payments').subscribe({ next: (res) => { if (res.success) this.paymentStats = res.data; } });
    this.api.get<any>('analytics/students').subscribe({ next: (res) => { if (res.success) this.studentStats = res.data || []; } });
  }
}
