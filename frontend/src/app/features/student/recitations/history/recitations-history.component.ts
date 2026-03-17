import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { AudioPlayerComponent } from '../../../../shared/components/audio-player/audio-player.component';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-recitations-history',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, AudioPlayerComponent],
  template: `
    <div class="history-page">
      <div class="page-header">
        <div>
          <h1>سجل التسميعات</h1>
          <p>جميع تسميعاتك ودرجاتك</p>
        </div>
        <a routerLink="/student/recitations/upload" class="btn-primary">+ تسميع جديد</a>
      </div>

      <div class="filters">
        <select class="filter-select" [(ngModel)]="statusFilter" (change)="loadRecitations()">
          <option value="">جميع الحالات</option>
          <option value="pending">قيد المراجعة</option>
          <option value="reviewed">تمت المراجعة</option>
          <option value="graded">مقيّم</option>
        </select>
      </div>

      <div class="recitations-list" *ngIf="!loading; else loadingTpl">
        <div class="rec-card" *ngFor="let rec of recitations">
          <div class="rec-header">
            <div>
              <h3 class="rec-title">سورة {{ getSurahName(rec.surah) }}</h3>
              <p class="rec-range">من الآية {{ rec.fromAyah }} إلى {{ rec.toAyah }}</p>
            </div>
            <div class="rec-meta">
              <span class="status-badge" [ngClass]="rec.status">{{ statusLabels[rec.status] }}</span>
              <span class="rec-grade" *ngIf="rec.grade !== undefined">{{ rec.grade }}/10</span>
            </div>
          </div>

          <app-audio-player *ngIf="rec.audioFile" [src]="getAudioUrl(rec._id)" label="استمع للتسميع" />

          <div class="rec-feedback" *ngIf="rec.feedback || rec.feedbackAr">
            <div class="feedback-label">💬 ملاحظات المعلم:</div>
            <p>{{ rec.feedbackAr || rec.feedback }}</p>
          </div>

          <div class="rec-date">{{ rec.submittedAt | date:'EEEE d MMMM yyyy':'':'ar' }}</div>
        </div>

        <div class="empty-state" *ngIf="recitations.length === 0">
          لا توجد تسميعات بعد.
          <a routerLink="/student/recitations/upload">ارفع أول تسميع</a>
        </div>
      </div>

      <ng-template #loadingTpl>
        <div class="loading">جاري التحميل...</div>
      </ng-template>
    </div>
  `,
  styles: [`
    .history-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 4px; }
    .page-header p { color: #6c757d; margin: 0; }
    .btn-primary {
      background: var(--color-primary); color: white; padding: 10px 20px;
      border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 0.9rem;
    }
    .filters { display: flex; gap: 12px; }
    .filter-select { padding: 9px 14px; border: 1.5px solid #dee2e6; border-radius: 9px; font-size: 0.9rem; outline: none; }
    .recitations-list { display: flex; flex-direction: column; gap: 16px; }
    .rec-card { background: white; border-radius: 14px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .rec-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 16px; }
    .rec-title { font-size: 1.1rem; font-weight: 700; margin: 0 0 4px; }
    .rec-range { color: #6c757d; font-size: 0.875rem; margin: 0; }
    .rec-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
    .status-badge { padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; }
    .status-badge.pending { background: #fff3cd; color: #856404; }
    .status-badge.reviewed { background: #d1ecf1; color: #0c5460; }
    .status-badge.graded { background: #d4edda; color: #155724; }
    .rec-grade { font-size: 1.2rem; font-weight: 700; color: var(--color-primary); }
    .rec-feedback { background: #f8f9fa; border-radius: 10px; padding: 14px; margin: 12px 0; }
    .feedback-label { font-weight: 600; font-size: 0.875rem; margin-bottom: 6px; }
    .rec-feedback p { margin: 0; color: #333; font-size: 0.9rem; }
    .rec-date { color: #adb5bd; font-size: 0.8rem; margin-top: 12px; }
    .empty-state, .loading { text-align: center; color: #6c757d; padding: 48px; }
    .empty-state a { color: var(--color-primary); font-weight: 600; }
  `],
})
export class RecitationsHistoryComponent implements OnInit {
  recitations: any[] = [];
  loading = false;
  statusFilter = '';
  statusLabels: Record<string, string> = { pending: 'قيد المراجعة', reviewed: 'تمت المراجعة', graded: 'مقيّم' };

  private surahNames: Record<number, string> = {
    1: 'الفاتحة', 2: 'البقرة', 3: 'آل عمران', 4: 'النساء', 5: 'المائدة',
    6: 'الأنعام', 7: 'الأعراف', 112: 'الإخلاص', 113: 'الفلق', 114: 'الناس',
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.loadRecitations(); }

  loadRecitations(): void {
    this.loading = true;
    const params: any = { limit: 20 };
    if (this.statusFilter) params.status = this.statusFilter;
    this.api.get<any>('recitations', params).subscribe({
      next: (res) => { if (res.success || res.data) this.recitations = res.data || []; },
      complete: () => { this.loading = false; },
    });
  }

  getSurahName(num: number): string {
    return this.surahNames[num] || `رقم ${num}`;
  }

  getAudioUrl(recId: string): string {
    return `${environment.apiUrl}/recitations/${recId}/audio`;
  }
}
