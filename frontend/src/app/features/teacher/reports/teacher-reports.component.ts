import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { BadgeDisplayComponent } from '../../../shared/components/badge-display/badge-display.component';

@Component({
  selector: 'app-teacher-reports',
  standalone: true,
  imports: [CommonModule, BadgeDisplayComponent],
  template: `
    <div class="reports-page">
      <h1 class="page-title">تقارير الطلاب</h1>
      <div class="students-table-wrap" *ngIf="studentStats.length > 0; else loading">
        <table class="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>الطالب</th>
              <th>التسميعات</th>
              <th>متوسط الدرجات</th>
              <th>نسبة الحضور</th>
              <th>النقاط</th>
              <th>الشارة</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let s of studentStats; let i = index">
              <td>{{ i + 1 }}</td>
              <td><strong>{{ s.student.nameAr || s.student.name }}</strong></td>
              <td>{{ s.totalRecitations }}</td>
              <td><span class="grade" [ngClass]="gradeClass(s.averageGrade)">{{ s.averageGrade }}/10</span></td>
              <td><span class="attendance" [ngClass]="attendanceClass(s.attendanceRate)">{{ s.attendanceRate }}%</span></td>
              <td>🏆 {{ s.points }}</td>
              <td><app-badge-display [badge]="s.badge" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <ng-template #loading>
        <div class="loading">جاري تحميل التقارير...</div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .students-table-wrap { background: white; border-radius: 14px; overflow-x: auto; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 18px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; color: #495057; }
    .grade, .attendance { padding: 3px 10px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; }
    .grade.high { background: #d4edda; color: #155724; }
    .grade.mid { background: #fff3cd; color: #856404; }
    .grade.low { background: #f8d7da; color: #842029; }
    .attendance.high { background: #d4edda; color: #155724; }
    .attendance.mid { background: #fff3cd; color: #856404; }
    .attendance.low { background: #f8d7da; color: #842029; }
    .loading { text-align: center; color: #6c757d; padding: 48px; }
  `],
})
export class TeacherReportsComponent implements OnInit {
  studentStats: any[] = [];

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get<any>('analytics/students').subscribe({
      next: (res) => { if (res.success) this.studentStats = res.data || []; },
    });
  }

  gradeClass(grade: number): string {
    if (grade >= 7) return 'high';
    if (grade >= 5) return 'mid';
    return 'low';
  }

  attendanceClass(rate: number): string {
    if (rate >= 75) return 'high';
    if (rate >= 50) return 'mid';
    return 'low';
  }
}
