import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-student-homework',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="homework-page">
      <h1 class="page-title">الواجبات</h1>
      <div class="hw-list" *ngIf="homeworks.length > 0; else empty">
        <div class="hw-card" *ngFor="let hw of homeworks" [class.overdue]="isOverdue(hw)">
          <div class="hw-header">
            <div>
              <h3>{{ hw.titleAr || hw.title }}</h3>
              <p class="hw-course" *ngIf="hw.courseId">📚 {{ hw.courseId.titleAr || hw.courseId.title }}</p>
            </div>
            <div class="hw-due" [class.overdue-text]="isOverdue(hw)">
              📅 {{ hw.dueDate | date:'dd/MM/yyyy' }}
              <span *ngIf="isOverdue(hw)" class="overdue-badge">متأخر</span>
            </div>
          </div>
          <p class="hw-desc" *ngIf="hw.description">{{ hw.description }}</p>
          <div class="hw-range" *ngIf="hw.surahFrom">
            📖 من سورة {{ hw.surahFrom }} آية {{ hw.ayahFrom }} — سورة {{ hw.surahTo }} آية {{ hw.ayahTo }}
          </div>
          <div class="hw-footer">
            <span class="submission-status" [ngClass]="getMyStatus(hw)">
              {{ getMyStatusLabel(hw) }}
            </span>
            <button
              class="submit-btn"
              *ngIf="getMyStatus(hw) === 'pending'"
              (click)="submitHomework(hw._id)"
              [disabled]="submittingId === hw._id"
            >
              ✅ تسليم الواجب
            </button>
            <div class="grade-info" *ngIf="getMyGrade(hw) !== null">
              الدرجة: <strong>{{ getMyGrade(hw) }}</strong>
            </div>
          </div>
        </div>
      </div>
      <ng-template #empty>
        <div class="empty-state">لا توجد واجبات حالياً</div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .hw-list { display: flex; flex-direction: column; gap: 16px; }
    .hw-card { background: white; border-radius: 14px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .hw-card.overdue { border-inline-start: 4px solid #dc3545; }
    .hw-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; gap: 12px; }
    .hw-header h3 { margin: 0 0 4px; font-size: 1.05rem; font-weight: 700; }
    .hw-course { margin: 0; font-size: 0.875rem; color: #6c757d; }
    .hw-due { font-size: 0.875rem; color: #6c757d; text-align: end; }
    .overdue-text { color: #dc3545 !important; }
    .overdue-badge { background: #f8d7da; color: #842029; padding: 2px 8px; border-radius: 10px; font-size: 0.75rem; margin-inline-start: 6px; }
    .hw-desc { color: #495057; font-size: 0.875rem; margin: 0 0 12px; }
    .hw-range { font-size: 0.875rem; color: var(--color-primary); margin-bottom: 12px; }
    .hw-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 12px; border-top: 1px solid #f0f0f0; }
    .submission-status { padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .submission-status.pending { background: #fff3cd; color: #856404; }
    .submission-status.submitted { background: #d1ecf1; color: #0c5460; }
    .submission-status.graded { background: #d4edda; color: #155724; }
    .submit-btn { background: var(--color-primary); color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; font-size: 0.875rem; font-weight: 600; }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .grade-info { font-size: 0.875rem; color: #333; }
    .empty-state { text-align: center; color: #6c757d; padding: 48px; }
  `],
})
export class StudentHomeworkComponent implements OnInit {
  homeworks: any[] = [];
  submittingId: string | null = null;
  currentUserId: string | null = null;

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUserId = this.authService.currentUser?.id || null;
    this.loadHomework();
  }

  loadHomework(): void {
    this.api.get<any>('homework').subscribe({ next: (res) => { this.homeworks = res.data || []; } });
  }

  isOverdue(hw: any): boolean {
    return hw.dueDate && new Date(hw.dueDate) < new Date() && this.getMyStatus(hw) === 'pending';
  }

  getMySubmission(hw: any): any {
    return hw.submissions?.find((s: any) => (s.studentId?._id || s.studentId) === this.currentUserId);
  }

  getMyStatus(hw: any): string { return this.getMySubmission(hw)?.status || 'pending'; }

  getMyStatusLabel(hw: any): string {
    const labels: Record<string, string> = { pending: 'لم يُسلَّم', submitted: 'تم التسليم', graded: 'مقيّم' };
    return labels[this.getMyStatus(hw)] || 'لم يُسلَّم';
  }

  getMyGrade(hw: any): number | null {
    const sub = this.getMySubmission(hw);
    return sub?.grade ?? null;
  }

  submitHomework(hwId: string): void {
    this.submittingId = hwId;
    this.api.post<any>(`homework/${hwId}/submit`, {}).subscribe({
      next: () => { this.loadHomework(); },
      complete: () => { this.submittingId = null; },
    });
  }
}
