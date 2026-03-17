import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { BadgeDisplayComponent } from '../../../shared/components/badge-display/badge-display.component';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatCardComponent, BadgeDisplayComponent],
  template: `
    <div class="dashboard">
      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <div class="welcome-text">
          <h1>أهلاً، {{ currentUser?.nameAr || currentUser?.name }} 👋</h1>
          <p>مرحباً بك في منصة زمر الجنة للتحفيظ</p>
        </div>
        <app-badge-display [badge]="currentUser?.badge || 'bronze'" [points]="currentUser?.points || 0" />
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <app-stat-card icon="🎙️" label="تسميعاتي" [value]="stats.totalRecitations" color="green" />
        <app-stat-card icon="⭐" label="متوسط الدرجات" [value]="stats.averageGrade + '/10'" color="gold" />
        <app-stat-card icon="📅" label="نسبة الحضور" [value]="stats.attendanceRate + '%'" color="blue" />
        <app-stat-card icon="🏆" label="نقاطي" [value]="currentUser?.points || 0" color="gold" />
      </div>

      <!-- Quick Actions -->
      <div class="section">
        <h2 class="section-title">الإجراءات السريعة</h2>
        <div class="quick-actions">
          <a routerLink="/student/recitations/upload" class="action-card">
            <div class="action-icon">🎙️</div>
            <div class="action-label">رفع تسميع جديد</div>
          </a>
          <a routerLink="/student/courses" class="action-card">
            <div class="action-icon">📚</div>
            <div class="action-label">الدورات المتاحة</div>
          </a>
          <a routerLink="/student/homework" class="action-card">
            <div class="action-icon">📝</div>
            <div class="action-label">الواجبات</div>
          </a>
          <a routerLink="/student/progress" class="action-card">
            <div class="action-icon">📈</div>
            <div class="action-label">تتبع حفظي</div>
          </a>
        </div>
      </div>

      <!-- Recent Recitations -->
      <div class="section">
        <h2 class="section-title">آخر التسميعات</h2>
        <div class="recitations-list" *ngIf="recentRecitations.length > 0; else noRec">
          <div class="rec-item" *ngFor="let rec of recentRecitations">
            <div class="rec-info">
              <span class="rec-surah">سورة رقم {{ rec.surah }} — آية {{ rec.fromAyah }}-{{ rec.toAyah }}</span>
              <span class="rec-date">{{ rec.submittedAt | date:'dd/MM/yyyy' }}</span>
            </div>
            <div class="rec-status">
              <span class="status-badge" [ngClass]="rec.status">
                {{ statusLabels[rec.status] }}
              </span>
              <span class="rec-grade" *ngIf="rec.grade !== undefined">{{ rec.grade }}/10</span>
            </div>
          </div>
        </div>
        <ng-template #noRec>
          <div class="empty-state">لا توجد تسميعات حتى الآن. <a routerLink="/student/recitations/upload">ارفع أول تسميع</a></div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { display: flex; flex-direction: column; gap: 28px; }
    .welcome-banner {
      background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
      color: white; border-radius: 16px; padding: 28px;
      display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;
    }
    .welcome-banner h1 { font-size: 1.5rem; margin: 0 0 6px; }
    .welcome-banner p { opacity: 0.85; margin: 0; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
    .section-title { font-size: 1.1rem; font-weight: 700; color: var(--color-primary); margin: 0 0 16px; }
    .quick-actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px; }
    .action-card {
      background: white; border-radius: 14px; padding: 24px 16px;
      text-align: center; text-decoration: none; color: inherit;
      box-shadow: 0 2px 10px rgba(0,0,0,0.07); transition: transform 0.2s;
      display: flex; flex-direction: column; align-items: center; gap: 10px;
    }
    .action-card:hover { transform: translateY(-3px); box-shadow: 0 6px 20px rgba(0,0,0,0.12); }
    .action-icon { font-size: 2rem; }
    .action-label { font-size: 0.9rem; font-weight: 600; color: #333; }
    .recitations-list { display: flex; flex-direction: column; gap: 12px; }
    .rec-item {
      background: white; border-radius: 12px; padding: 16px 20px;
      display: flex; align-items: center; justify-content: space-between;
      box-shadow: 0 1px 6px rgba(0,0,0,0.06); flex-wrap: wrap; gap: 8px;
    }
    .rec-surah { font-weight: 600; font-size: 0.95rem; }
    .rec-date { font-size: 0.8rem; color: #6c757d; }
    .rec-status { display: flex; align-items: center; gap: 12px; }
    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .status-badge.pending { background: #fff3cd; color: #856404; }
    .status-badge.reviewed { background: #d1ecf1; color: #0c5460; }
    .status-badge.graded { background: #d4edda; color: #155724; }
    .rec-grade { font-weight: 700; color: var(--color-primary); }
    .empty-state { text-align: center; color: #6c757d; padding: 32px; }
    .empty-state a { color: var(--color-primary); font-weight: 600; }
  `],
})
export class StudentDashboardComponent implements OnInit {
  currentUser: any;
  stats = { totalRecitations: 0, averageGrade: 0, attendanceRate: 0 };
  recentRecitations: any[] = [];
  statusLabels: Record<string, string> = { pending: 'قيد المراجعة', reviewed: 'تمت المراجعة', graded: 'مقيّم' };

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadStats();
    this.loadRecentRecitations();
  }

  loadStats(): void {
    if (!this.currentUser?.id) return;
    this.api.get<any>(`users/${this.currentUser.id}/stats`).subscribe({
      next: (res) => { if (res.success) this.stats = res.data; },
    });
  }

  loadRecentRecitations(): void {
    this.api.get<any>('recitations', { limit: 5 }).subscribe({
      next: (res) => { if (res.success) this.recentRecitations = res.data || []; },
    });
  }
}
