import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="attendance-page">
      <h1 class="page-title">تقارير الحضور</h1>
      <div class="filters">
        <input type="date" class="filter-select" [(ngModel)]="dateFilter" (change)="loadAttendance()" />
        <select class="filter-select" [(ngModel)]="statusFilter" (change)="loadAttendance()">
          <option value="">جميع الحالات</option>
          <option value="present">حاضر</option>
          <option value="absent">غائب</option>
          <option value="late">متأخر</option>
        </select>
      </div>
      <div class="stats-row">
        <div class="stat-chip green">✅ حاضر: {{ countByStatus('present') }}</div>
        <div class="stat-chip red">❌ غائب: {{ countByStatus('absent') }}</div>
        <div class="stat-chip yellow">⏰ متأخر: {{ countByStatus('late') }}</div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>الطالب</th><th>الدورة</th><th>التاريخ</th><th>الحالة</th><th>ملاحظة</th></tr></thead>
          <tbody>
            <tr *ngFor="let r of records">
              <td>{{ r.studentId?.nameAr || r.studentId?.name || '—' }}</td>
              <td>{{ r.courseId?.titleAr || r.courseId?.title || '—' }}</td>
              <td>{{ r.date | date:'dd/MM/yyyy' }}</td>
              <td><span class="status-badge" [ngClass]="r.status">{{ statusLabels[r.status] }}</span></td>
              <td>{{ r.note || '—' }}</td>
            </tr>
            <tr *ngIf="records.length === 0"><td colspan="5" class="empty">لا توجد سجلات</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .filters { display: flex; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
    .filter-select { padding: 9px 14px; border: 1.5px solid #dee2e6; border-radius: 9px; font-size: 0.9rem; }
    .stats-row { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; }
    .stat-chip { padding: 8px 16px; border-radius: 20px; font-size: 0.875rem; font-weight: 600; }
    .stat-chip.green { background: #d4edda; color: #155724; }
    .stat-chip.red { background: #f8d7da; color: #842029; }
    .stat-chip.yellow { background: #fff3cd; color: #856404; }
    .table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 16px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; }
    .status-badge.present { background: #d4edda; color: #155724; }
    .status-badge.absent { background: #f8d7da; color: #842029; }
    .status-badge.late { background: #fff3cd; color: #856404; }
    .status-badge.excused { background: #d1ecf1; color: #0c5460; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class AdminAttendanceComponent implements OnInit {
  records: any[] = [];
  dateFilter = '';
  statusFilter = '';
  statusLabels: Record<string, string> = { present: 'حاضر', absent: 'غائب', late: 'متأخر', excused: 'معذور' };

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.loadAttendance(); }

  loadAttendance(): void {
    const params: any = { limit: 100 };
    if (this.dateFilter) params.date = this.dateFilter;
    if (this.statusFilter) params.status = this.statusFilter;
    this.api.get<any>('attendance', params).subscribe({ next: (res) => { this.records = res.data || []; } });
  }

  countByStatus(status: string): number {
    return this.records.filter(r => r.status === status).length;
  }
}
