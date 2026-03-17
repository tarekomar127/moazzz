import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-student-attendance',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="attendance-page">
      <h1 class="page-title">سجل الحضور</h1>
      <div class="stats-row">
        <div class="stat-chip green">✅ حاضر: {{ stats.present }}</div>
        <div class="stat-chip red">❌ غائب: {{ stats.absent }}</div>
        <div class="stat-chip yellow">⏰ متأخر: {{ stats.late }}</div>
        <div class="stat-chip blue">📊 نسبة الحضور: {{ stats.rate }}%</div>
      </div>
      <div class="attendance-table-wrap">
        <table class="attendance-table">
          <thead>
            <tr>
              <th>التاريخ</th>
              <th>الدورة</th>
              <th>الحالة</th>
              <th>ملاحظة</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let rec of records">
              <td>{{ rec.date | date:'dd/MM/yyyy' }}</td>
              <td>{{ rec.courseId?.titleAr || rec.courseId?.title || '—' }}</td>
              <td><span class="status-badge" [ngClass]="rec.status">{{ statusLabels[rec.status] }}</span></td>
              <td>{{ rec.note || '—' }}</td>
            </tr>
            <tr *ngIf="records.length === 0">
              <td colspan="4" class="empty">لا توجد سجلات حضور</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .stats-row { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
    .stat-chip { padding: 8px 16px; border-radius: 20px; font-size: 0.875rem; font-weight: 600; }
    .stat-chip.green { background: #d4edda; color: #155724; }
    .stat-chip.red { background: #f8d7da; color: #842029; }
    .stat-chip.yellow { background: #fff3cd; color: #856404; }
    .stat-chip.blue { background: #d1ecf1; color: #0c5460; }
    .attendance-table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .attendance-table { width: 100%; border-collapse: collapse; }
    .attendance-table th, .attendance-table td { padding: 14px 18px; text-align: start; font-size: 0.9rem; border-bottom: 1px solid #f0f0f0; }
    .attendance-table th { background: #f8f9fa; font-weight: 700; color: #495057; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .status-badge.present { background: #d4edda; color: #155724; }
    .status-badge.absent { background: #f8d7da; color: #842029; }
    .status-badge.late { background: #fff3cd; color: #856404; }
    .status-badge.excused { background: #d1ecf1; color: #0c5460; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class StudentAttendanceComponent implements OnInit {
  records: any[] = [];
  stats = { present: 0, absent: 0, late: 0, rate: 0 };
  statusLabels: Record<string, string> = { present: 'حاضر', absent: 'غائب', late: 'متأخر', excused: 'معذور' };

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void { this.loadAttendance(); }

  loadAttendance(): void {
    const userId = this.authService.currentUser?.id;
    if (!userId) return;
    this.api.get<any>(`attendance/student/${userId}`).subscribe({
      next: (res) => {
        this.records = res.data || [];
        this.calcStats();
      },
    });
  }

  calcStats(): void {
    this.stats.present = this.records.filter(r => r.status === 'present').length;
    this.stats.absent = this.records.filter(r => r.status === 'absent').length;
    this.stats.late = this.records.filter(r => r.status === 'late').length;
    this.stats.rate = this.records.length ? Math.round((this.stats.present / this.records.length) * 100) : 0;
  }
}
