import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { BadgeDisplayComponent } from '../../../shared/components/badge-display/badge-display.component';

@Component({
  selector: 'app-student-progress',
  standalone: true,
  imports: [CommonModule, BadgeDisplayComponent],
  template: `
    <div class="progress-page">
      <h1 class="page-title">تتبع التقدم والحفظ</h1>
      <div class="progress-grid">
        <div class="progress-card">
          <div class="progress-icon">🏆</div>
          <div class="progress-stat">{{ stats.points }}</div>
          <div class="progress-label">مجموع النقاط</div>
          <app-badge-display [badge]="stats.badge" [points]="stats.points" />
        </div>
        <div class="progress-card">
          <div class="progress-icon">🎙️</div>
          <div class="progress-stat">{{ stats.totalRecitations }}</div>
          <div class="progress-label">تسميعات مكتملة</div>
        </div>
        <div class="progress-card">
          <div class="progress-icon">⭐</div>
          <div class="progress-stat">{{ stats.averageGrade }}/10</div>
          <div class="progress-label">متوسط الدرجات</div>
        </div>
        <div class="progress-card">
          <div class="progress-icon">📅</div>
          <div class="progress-stat">{{ stats.attendanceRate }}%</div>
          <div class="progress-label">نسبة الحضور</div>
        </div>
      </div>

      <div class="points-breakdown">
        <h2>كيف تحصل على نقاط؟</h2>
        <div class="points-list">
          <div class="points-item"><span class="points-icon">🎙️</span><span>رفع تسميع جديد</span><span class="pts">+5 نقاط</span></div>
          <div class="points-item"><span class="points-icon">🌟</span><span>درجة ممتازة (8 أو أكثر)</span><span class="pts">+20 نقطة</span></div>
          <div class="points-item"><span class="points-icon">📅</span><span>حضور منتظم أسبوعي</span><span class="pts">+15 نقطة</span></div>
        </div>
      </div>

      <div class="badge-progress">
        <h2>مستويات الشارات</h2>
        <div class="badges-row">
          <div class="badge-level" [class.active]="stats.points >= 0"><span>🥉</span> برونزي<span class="badge-pts">&gt;= 0</span></div>
          <div class="badge-level" [class.active]="stats.points >= 100"><span>🥈</span> فضي<span class="badge-pts">&gt;= 100</span></div>
          <div class="badge-level" [class.active]="stats.points >= 300"><span>🥇</span> ذهبي<span class="badge-pts">&gt;= 300</span></div>
          <div class="badge-level" [class.active]="stats.points >= 600"><span>💎</span> بلاتيني<span class="badge-pts">&gt;= 600</span></div>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar" [style.width]="getProgressBarWidth() + '%'"></div>
        </div>
        <div class="progress-bar-label">
          {{ stats.points }} / {{ getNextMilestone() }} نقطة للمستوى التالي
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .progress-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 28px; }
    .progress-card {
      background: white; border-radius: 14px; padding: 24px; text-align: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.07); display: flex; flex-direction: column; align-items: center; gap: 8px;
    }
    .progress-icon { font-size: 2rem; }
    .progress-stat { font-size: 1.8rem; font-weight: 700; color: var(--color-primary); }
    .progress-label { font-size: 0.875rem; color: #6c757d; }
    .points-breakdown, .badge-progress { background: white; border-radius: 14px; padding: 24px; margin-bottom: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .points-breakdown h2, .badge-progress h2 { font-size: 1.1rem; font-weight: 700; color: #333; margin: 0 0 16px; }
    .points-list { display: flex; flex-direction: column; gap: 12px; }
    .points-item { display: flex; align-items: center; gap: 12px; font-size: 0.9rem; padding: 12px; background: #f8f9fa; border-radius: 10px; }
    .points-icon { font-size: 1.2rem; }
    .pts { margin-inline-start: auto; font-weight: 700; color: var(--color-accent); }
    .badges-row { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
    .badge-level { display: flex; align-items: center; gap: 6px; padding: 8px 16px; border-radius: 10px; background: #f0f0f0; color: #aaa; font-size: 0.875rem; font-weight: 600; }
    .badge-level.active { background: var(--color-accent-light); color: var(--color-primary); }
    .badge-pts { font-size: 0.75rem; margin-inline-start: 4px; opacity: 0.7; }
    .progress-bar-wrap { height: 10px; background: #e9ecef; border-radius: 10px; overflow: hidden; margin-bottom: 8px; }
    .progress-bar { height: 100%; background: linear-gradient(90deg, var(--color-primary), var(--color-accent)); border-radius: 10px; transition: width 0.5s ease; }
    .progress-bar-label { font-size: 0.8rem; color: #6c757d; text-align: center; }
  `],
})
export class StudentProgressComponent implements OnInit {
  stats: any = { totalRecitations: 0, averageGrade: 0, attendanceRate: 0, points: 0, badge: 'bronze' };

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    const userId = this.authService.currentUser?.id;
    if (userId) {
      this.api.get<any>(`users/${userId}/stats`).subscribe({
        next: (res) => {
          if (res.success) {
            this.stats = { ...this.stats, ...res.data };
            this.stats.points = this.authService.currentUser?.points || 0;
            this.stats.badge = this.authService.currentUser?.badge || 'bronze';
          }
        },
      });
    }
  }

  getProgressBarWidth(): number {
    const milestones = [0, 100, 300, 600];
    const current = this.stats.points;
    for (let i = milestones.length - 1; i >= 0; i--) {
      if (current >= milestones[i]) {
        const from = milestones[i];
        const to = milestones[i + 1] || milestones[i] + 300;
        return Math.min(100, ((current - from) / (to - from)) * 100);
      }
    }
    return 0;
  }

  getNextMilestone(): number {
    const milestones = [100, 300, 600, 1000];
    return milestones.find(m => m > this.stats.points) || 1000;
  }
}
