import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AudioPlayerComponent } from '../../../shared/components/audio-player/audio-player.component';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-teacher-recitations',
  standalone: true,
  imports: [CommonModule, FormsModule, AudioPlayerComponent],
  template: `
    <div class="recitations-page">
      <div class="page-header">
        <h1>مراجعة التسميعات</h1>
        <div class="filters">
          <select class="filter-select" [(ngModel)]="statusFilter" (change)="loadRecitations()" [ngModelOptions]="{standalone: true}">
            <option value="">جميع الحالات</option>
            <option value="pending">قيد المراجعة</option>
            <option value="graded">مقيّم</option>
          </select>
        </div>
      </div>

      <div class="recitations-list">
        <div class="rec-card" *ngFor="let rec of recitations">
          <div class="rec-header">
            <div>
              <h3>{{ rec.studentId?.nameAr || rec.studentId?.name }}</h3>
              <p>سورة {{ rec.surah }} — آية {{ rec.fromAyah }} إلى {{ rec.toAyah }}</p>
            </div>
            <span class="status-badge" [ngClass]="rec.status">{{ statusLabels[rec.status] }}</span>
          </div>

          <app-audio-player *ngIf="rec.audioFile" [src]="getAudioUrl(rec._id)" label="استمع للتسميع" />

          <!-- Grade Form -->
          <div class="grade-section" *ngIf="rec.status !== 'graded'">
            <h4>إضافة التقييم</h4>
            <div class="grade-form">
              <div class="form-group">
                <label>الدرجة (0-10)</label>
                <input type="number" class="form-control" [(ngModel)]="gradeInputs[rec._id + '_grade']" min="0" max="10" [ngModelOptions]="{standalone: true}" />
              </div>
              <div class="form-group">
                <label>الملاحظات</label>
                <textarea class="form-control" rows="3" [(ngModel)]="gradeInputs[rec._id + '_feedback']" [ngModelOptions]="{standalone: true}" placeholder="أضف ملاحظاتك..."></textarea>
              </div>
              <button class="btn-grade" (click)="gradeRecitation(rec._id)" [disabled]="gradingId === rec._id">
                {{ gradingId === rec._id ? 'جاري التقييم...' : '✅ حفظ التقييم' }}
              </button>
            </div>
          </div>

          <!-- Existing Grade -->
          <div class="existing-grade" *ngIf="rec.status === 'graded'">
            <div class="grade-badge">{{ rec.grade }}/10</div>
            <p *ngIf="rec.feedbackAr || rec.feedback">{{ rec.feedbackAr || rec.feedback }}</p>
          </div>

          <div class="rec-date">{{ rec.submittedAt | date:'dd/MM/yyyy HH:mm' }}</div>
        </div>
        <div class="empty" *ngIf="recitations.length === 0">لا توجد تسميعات للعرض</div>
      </div>
    </div>
  `,
  styles: [`
    .recitations-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0; }
    .filter-select { padding: 9px 14px; border: 1.5px solid #dee2e6; border-radius: 9px; font-size: 0.9rem; }
    .recitations-list { display: flex; flex-direction: column; gap: 16px; }
    .rec-card { background: white; border-radius: 14px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .rec-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
    .rec-header h3 { font-size: 1.05rem; font-weight: 700; margin: 0 0 4px; }
    .rec-header p { color: #6c757d; font-size: 0.875rem; margin: 0; }
    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .status-badge.pending { background: #fff3cd; color: #856404; }
    .status-badge.graded { background: #d4edda; color: #155724; }
    .grade-section { background: #f8f9fa; border-radius: 10px; padding: 16px; margin: 16px 0; }
    .grade-section h4 { margin: 0 0 14px; font-size: 0.95rem; font-weight: 700; }
    .grade-form { display: grid; grid-template-columns: 1fr 2fr; gap: 16px; align-items: start; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 0.8rem; font-weight: 600; }
    .form-control { padding: 9px 12px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 0.9rem; outline: none; }
    .btn-grade { background: var(--color-primary); color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: 600; grid-column: 1 / -1; }
    .btn-grade:disabled { opacity: 0.6; cursor: not-allowed; }
    .existing-grade { display: flex; align-items: center; gap: 16px; padding: 14px; background: #d4edda; border-radius: 10px; }
    .grade-badge { font-size: 1.4rem; font-weight: 700; color: #155724; }
    .rec-date { font-size: 0.78rem; color: #adb5bd; margin-top: 10px; }
    .empty { text-align: center; color: #6c757d; padding: 48px; }
    @media (max-width: 600px) { .grade-form { grid-template-columns: 1fr; } }
  `],
})
export class TeacherRecitationsComponent implements OnInit {
  recitations: any[] = [];
  statusFilter = 'pending';
  gradingId: string | null = null;
  gradeInputs: Record<string, any> = {};
  statusLabels: Record<string, string> = { pending: 'قيد المراجعة', reviewed: 'تمت المراجعة', graded: 'مقيّم' };

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.loadRecitations(); }

  loadRecitations(): void {
    const params: any = { limit: 30 };
    if (this.statusFilter) params.status = this.statusFilter;
    this.api.get<any>('recitations', params).subscribe({ next: (res) => { this.recitations = res.data || []; } });
  }

  getAudioUrl(recId: string): string {
    return `${environment.apiUrl}/recitations/${recId}/audio`;
  }

  gradeRecitation(recId: string): void {
    const grade = parseFloat(this.gradeInputs[recId + '_grade']);
    const feedback = this.gradeInputs[recId + '_feedback'] || '';
    if (isNaN(grade) || grade < 0 || grade > 10) return;
    this.gradingId = recId;
    this.api.put<any>(`recitations/${recId}/grade`, { grade, feedback, feedbackAr: feedback }).subscribe({
      next: () => { this.loadRecitations(); },
      complete: () => { this.gradingId = null; },
    });
  }
}
