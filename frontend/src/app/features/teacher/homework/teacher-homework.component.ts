import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-teacher-homework',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="homework-page">
      <div class="page-header">
        <h1>الواجبات</h1>
        <button class="btn-new" (click)="showForm = !showForm">{{ showForm ? '✕ إلغاء' : '+ واجب جديد' }}</button>
      </div>
      <div class="create-form-card" *ngIf="showForm">
        <form [formGroup]="hwForm" (ngSubmit)="createHomework()">
          <div class="form-grid">
            <div class="form-group"><label>العنوان</label><input type="text" class="form-control" formControlName="titleAr" /></div>
            <div class="form-group"><label>الدورة</label>
              <select class="form-control" formControlName="courseId">
                <option value="">اختر الدورة</option>
                <option *ngFor="let c of courses" [value]="c._id">{{ c.titleAr || c.title }}</option>
              </select>
            </div>
            <div class="form-group"><label>تاريخ التسليم</label><input type="date" class="form-control" formControlName="dueDate" /></div>
            <div class="form-group"><label>السورة من</label><input type="number" class="form-control" formControlName="surahFrom" /></div>
            <div class="form-group"><label>الآية من</label><input type="number" class="form-control" formControlName="ayahFrom" /></div>
            <div class="form-group"><label>السورة إلى</label><input type="number" class="form-control" formControlName="surahTo" /></div>
            <div class="form-group"><label>الآية إلى</label><input type="number" class="form-control" formControlName="ayahTo" /></div>
          </div>
          <div class="form-group"><label>الوصف</label><textarea class="form-control" formControlName="description" rows="3"></textarea></div>
          <button type="submit" class="btn-submit" [disabled]="hwForm.invalid || creating">{{ creating ? 'جاري الإنشاء...' : 'إنشاء الواجب' }}</button>
        </form>
      </div>
      <div class="hw-list">
        <div class="hw-card" *ngFor="let hw of homeworks">
          <div class="hw-header">
            <div><h3>{{ hw.titleAr || hw.title }}</h3><p>{{ hw.courseId?.titleAr || hw.courseId?.title }}</p></div>
            <div>📅 {{ hw.dueDate | date:'dd/MM/yyyy' }}</div>
          </div>
          <div class="submissions-summary">
            مُسلَّمة: {{ getSubmittedCount(hw) }} / {{ getTotalStudents(hw) }}
          </div>
        </div>
        <div class="empty" *ngIf="homeworks.length === 0">لا توجد واجبات</div>
      </div>
    </div>
  `,
  styles: [`
    .homework-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0; }
    .btn-new { background: var(--color-primary); color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: 600; }
    .create-form-card { background: white; border-radius: 14px; padding: 24px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 0.875rem; font-weight: 600; }
    .form-control { padding: 9px 12px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 0.9rem; }
    .btn-submit { background: var(--color-primary); color: white; border: none; padding: 11px 24px; border-radius: 9px; cursor: pointer; font-weight: 600; margin-top: 12px; }
    .hw-list { display: flex; flex-direction: column; gap: 14px; }
    .hw-card { background: white; border-radius: 14px; padding: 18px 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .hw-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px; }
    .hw-header h3 { margin: 0 0 4px; font-size: 1rem; font-weight: 700; }
    .hw-header p { margin: 0; font-size: 0.875rem; color: #6c757d; }
    .submissions-summary { font-size: 0.875rem; color: #6c757d; }
    .empty { text-align: center; color: #6c757d; padding: 40px; }
  `],
})
export class TeacherHomeworkComponent implements OnInit {
  homeworks: any[] = [];
  courses: any[] = [];
  showForm = false;
  creating = false;
  hwForm: FormGroup;
  currentUser: any;

  constructor(private api: ApiService, private authService: AuthService, private fb: FormBuilder) {
    this.hwForm = this.fb.group({
      titleAr: ['', Validators.required],
      courseId: ['', Validators.required],
      dueDate: [''],
      description: [''],
      surahFrom: [null], ayahFrom: [null], surahTo: [null], ayahTo: [null],
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadCourses();
    this.loadHomework();
  }

  loadCourses(): void {
    this.api.get<any>('courses', { limit: 100 }).subscribe({
      next: (res) => { this.courses = (res.data || []).filter((c: any) => (c.teacherId?._id || c.teacherId) === this.currentUser?.id); },
    });
  }

  loadHomework(): void {
    this.api.get<any>('homework', { limit: 50 }).subscribe({ next: (res) => { this.homeworks = res.data || []; } });
  }

  createHomework(): void {
    if (this.hwForm.invalid) return;
    this.creating = true;
    this.api.post<any>('homework', this.hwForm.value).subscribe({
      next: () => { this.showForm = false; this.hwForm.reset(); this.loadHomework(); },
      complete: () => { this.creating = false; },
    });
  }

  getSubmittedCount(hw: any): number {
    return (hw.submissions || []).filter((s: any) => s.status !== 'pending').length;
  }

  getTotalStudents(hw: any): number {
    const course = this.courses.find(c => c._id === (hw.courseId?._id || hw.courseId));
    return course?.students?.length || '?';
  }
}
