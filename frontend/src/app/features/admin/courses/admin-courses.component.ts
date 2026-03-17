import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-courses',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="courses-page">
      <h1 class="page-title">إدارة الدورات</h1>
      <div class="filters">
        <select class="filter-select" [(ngModel)]="levelFilter" (change)="loadCourses()">
          <option value="">جميع المستويات</option>
          <option value="beginner">مبتدئ</option>
          <option value="intermediate">متوسط</option>
          <option value="advanced">متقدم</option>
        </select>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>الدورة</th><th>المعلم</th><th>المستوى</th><th>الطلاب</th><th>الحالة</th><th>الإجراءات</th></tr></thead>
          <tbody>
            <tr *ngFor="let c of courses">
              <td><strong>{{ c.titleAr || c.title }}</strong></td>
              <td>{{ c.teacherId?.nameAr || c.teacherId?.name || '—' }}</td>
              <td><span class="level-badge" [ngClass]="c.level">{{ levelLabel(c.level) }}</span></td>
              <td>{{ c.students?.length || 0 }}/{{ c.maxStudents }}</td>
              <td><span class="status-badge" [class.active]="c.isActive">{{ c.isActive ? 'نشطة' : 'معطلة' }}</span></td>
              <td>
                <button class="action-btn" (click)="toggleStatus(c)">{{ c.isActive ? 'تعطيل' : 'تفعيل' }}</button>
                <button class="action-btn danger" (click)="confirmDelete(c)">حذف</button>
              </td>
            </tr>
            <tr *ngIf="courses.length === 0"><td colspan="6" class="empty">لا توجد دورات</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .filters { margin-bottom: 16px; }
    .filter-select { padding: 9px 14px; border: 1.5px solid #dee2e6; border-radius: 9px; font-size: 0.9rem; }
    .table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 16px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; }
    .level-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; }
    .level-badge.beginner { background: #d4edda; color: #155724; }
    .level-badge.intermediate { background: #fff3cd; color: #856404; }
    .level-badge.advanced { background: #f8d7da; color: #842029; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; background: #f8d7da; color: #842029; }
    .status-badge.active { background: #d4edda; color: #155724; }
    .action-btn { padding: 5px 12px; border: none; border-radius: 7px; background: #e9ecef; cursor: pointer; font-size: 0.8rem; font-weight: 600; margin-inline-end: 6px; }
    .action-btn.danger { background: #f8d7da; color: #842029; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class AdminCoursesComponent implements OnInit {
  courses: any[] = [];
  levelFilter = '';

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.loadCourses(); }

  loadCourses(): void {
    const params: any = { limit: 100 };
    if (this.levelFilter) params.level = this.levelFilter;
    this.api.get<any>('courses', params).subscribe({ next: (res) => { this.courses = res.data || []; } });
  }

  levelLabel(level: string): string {
    const labels: Record<string, string> = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
    return labels[level] || level;
  }

  toggleStatus(c: any): void {
    this.api.put<any>(`courses/${c._id}`, { isActive: !c.isActive }).subscribe({ next: () => this.loadCourses() });
  }

  confirmDelete(c: any): void {
    if (confirm(`حذف الدورة "${c.titleAr || c.title}"؟`)) {
      this.api.delete<any>(`courses/${c._id}`).subscribe({ next: () => this.loadCourses() });
    }
  }
}
