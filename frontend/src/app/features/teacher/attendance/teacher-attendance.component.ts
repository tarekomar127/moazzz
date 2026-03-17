import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

interface AttendanceRecord {
  studentId: string;
  studentName: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  note: string;
}

@Component({
  selector: 'app-teacher-attendance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="attendance-page">
      <h1 class="page-title">تسجيل الحضور</h1>
      <div class="controls-row">
        <div class="form-group">
          <label>الدورة</label>
          <select class="form-control" [(ngModel)]="selectedCourse" (change)="onCourseChange()">
            <option value="">اختر الدورة</option>
            <option *ngFor="let c of courses" [value]="c._id">{{ c.titleAr || c.title }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>التاريخ</label>
          <input type="date" class="form-control" [(ngModel)]="selectedDate" />
        </div>
        <button class="btn-load" (click)="loadStudents()" [disabled]="!selectedCourse">
          تحميل الطلاب
        </button>
      </div>

      <div class="students-table-wrap" *ngIf="attendanceRecords.length > 0">
        <div class="table-header">
          <span>{{ attendanceRecords.length }} طالب</span>
          <div class="bulk-btns">
            <button (click)="setAll('present')" class="bulk-btn present">تحضير الكل</button>
            <button (click)="setAll('absent')" class="bulk-btn absent">غياب الكل</button>
          </div>
        </div>
        <table class="data-table">
          <thead><tr><th>الطالب</th><th>الحالة</th><th>ملاحظة</th></tr></thead>
          <tbody>
            <tr *ngFor="let rec of attendanceRecords">
              <td>{{ rec.studentName }}</td>
              <td>
                <div class="status-toggle">
                  <button *ngFor="let s of statuses" [class.active]="rec.status === s.value"
                    [ngClass]="s.class" (click)="setStatus(rec, s.value)">{{ s.label }}</button>
                </div>
              </td>
              <td><input type="text" class="note-input" [(ngModel)]="rec.note" placeholder="ملاحظة اختيارية" /></td>
            </tr>
          </tbody>
        </table>
        <div class="save-row">
          <button class="btn-save" (click)="saveAttendance()" [disabled]="saving">
            {{ saving ? 'جاري الحفظ...' : '💾 حفظ الحضور' }}
          </button>
        </div>
        <div class="success-msg" *ngIf="saved">✅ تم حفظ الحضور بنجاح</div>
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .controls-row { display: flex; gap: 16px; align-items: flex-end; flex-wrap: wrap; background: white; border-radius: 14px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); margin-bottom: 20px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; min-width: 180px; }
    .form-group label { font-size: 0.875rem; font-weight: 600; }
    .form-control { padding: 9px 13px; border: 1.5px solid #dee2e6; border-radius: 9px; font-size: 0.9rem; }
    .btn-load { background: var(--color-primary); color: white; border: none; padding: 10px 20px; border-radius: 9px; cursor: pointer; font-weight: 600; align-self: flex-end; }
    .students-table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .table-header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; border-bottom: 1px solid #f0f0f0; font-weight: 600; }
    .bulk-btns { display: flex; gap: 8px; }
    .bulk-btn { padding: 6px 14px; border: none; border-radius: 8px; cursor: pointer; font-size: 0.8rem; font-weight: 600; }
    .bulk-btn.present { background: #d4edda; color: #155724; }
    .bulk-btn.absent { background: #f8d7da; color: #842029; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 18px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; color: #495057; }
    .status-toggle { display: flex; gap: 6px; flex-wrap: wrap; }
    .status-toggle button { padding: 5px 12px; border: 1.5px solid #dee2e6; border-radius: 8px; background: transparent; cursor: pointer; font-size: 0.8rem; font-weight: 600; }
    .status-toggle button.active.present { background: #d4edda; border-color: #198754; color: #155724; }
    .status-toggle button.active.absent { background: #f8d7da; border-color: #dc3545; color: #842029; }
    .status-toggle button.active.late { background: #fff3cd; border-color: #ffc107; color: #856404; }
    .status-toggle button.active.excused { background: #d1ecf1; border-color: #17a2b8; color: #0c5460; }
    .note-input { padding: 6px 10px; border: 1px solid #dee2e6; border-radius: 7px; font-size: 0.875rem; width: 100%; max-width: 200px; }
    .save-row { padding: 16px 20px; display: flex; justify-content: flex-end; }
    .btn-save { background: var(--color-primary); color: white; border: none; padding: 12px 28px; border-radius: 10px; cursor: pointer; font-weight: 700; font-size: 1rem; }
    .success-msg { text-align: center; color: #155724; background: #d4edda; padding: 12px; font-weight: 600; }
  `],
})
export class TeacherAttendanceComponent implements OnInit {
  courses: any[] = [];
  selectedCourse = '';
  selectedDate = new Date().toISOString().split('T')[0];
  attendanceRecords: AttendanceRecord[] = [];
  saving = false;
  saved = false;
  currentUser: any;

  statuses = [
    { value: 'present', label: 'حاضر', class: 'present' },
    { value: 'absent', label: 'غائب', class: 'absent' },
    { value: 'late', label: 'متأخر', class: 'late' },
    { value: 'excused', label: 'معذور', class: 'excused' },
  ];

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadCourses();
  }

  loadCourses(): void {
    this.api.get<any>('courses', { limit: 100 }).subscribe({
      next: (res) => {
        this.courses = (res.data || []).filter((c: any) =>
          (c.teacherId?._id || c.teacherId) === this.currentUser?.id
        );
      },
    });
  }

  onCourseChange(): void { this.attendanceRecords = []; }

  loadStudents(): void {
    const course = this.courses.find(c => c._id === this.selectedCourse);
    if (!course) return;
    this.attendanceRecords = (course.students || []).map((s: any) => ({
      studentId: s._id || s,
      studentName: s.nameAr || s.name || 'طالب',
      status: 'present' as const,
      note: '',
    }));
  }

  setStatus(rec: AttendanceRecord, value: string): void {
    rec.status = value as AttendanceRecord['status'];
  }

  setAll(status: 'present' | 'absent'): void {
    this.attendanceRecords.forEach(r => r.status = status);
  }

  saveAttendance(): void {
    this.saving = true;
    const records = this.attendanceRecords.map(r => ({
      studentId: r.studentId,
      courseId: this.selectedCourse,
      date: this.selectedDate,
      status: r.status,
      note: r.note,
    }));
    this.api.post<any>('attendance', records).subscribe({
      next: () => { this.saved = true; setTimeout(() => this.saved = false, 3000); },
      complete: () => { this.saving = false; },
    });
  }
}
