import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-teacher-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="courses-page">
      <div class="page-header">
        <h1>دوراتي</h1>
        <button class="btn-new" (click)="showForm = !showForm">
          {{ showForm ? '✕ إلغاء' : '+ دورة جديدة' }}
        </button>
      </div>

      <!-- Create Course Form -->
      <div class="create-form-card" *ngIf="showForm">
        <h3>إنشاء دورة جديدة</h3>
        <form [formGroup]="courseForm" (ngSubmit)="createCourse()">
          <div class="form-grid">
            <div class="form-group">
              <label>العنوان بالإنجليزية</label>
              <input type="text" class="form-control" formControlName="title" />
            </div>
            <div class="form-group">
              <label>العنوان بالعربية</label>
              <input type="text" class="form-control" formControlName="titleAr" />
            </div>
            <div class="form-group">
              <label>الوصف</label>
              <input type="text" class="form-control" formControlName="descriptionAr" />
            </div>
            <div class="form-group">
              <label>المستوى</label>
              <select class="form-control" formControlName="level">
                <option value="beginner">مبتدئ</option>
                <option value="intermediate">متوسط</option>
                <option value="advanced">متقدم</option>
              </select>
            </div>
            <div class="form-group">
              <label>الحد الأقصى للطلاب</label>
              <input type="number" class="form-control" formControlName="maxStudents" min="1" />
            </div>
          </div>
          <button type="submit" class="btn-submit" [disabled]="courseForm.invalid || creating">
            {{ creating ? 'جاري الإنشاء...' : '✅ إنشاء الدورة' }}
          </button>
        </form>
      </div>

      <div class="courses-grid">
        <div class="course-card" *ngFor="let course of courses">
          <div class="course-level" [ngClass]="course.level">{{ levelLabel(course.level) }}</div>
          <h3>{{ course.titleAr || course.title }}</h3>
          <div class="course-students">👥 {{ course.students?.length || 0 }}/{{ course.maxStudents }} طالب</div>
          <div class="course-actions">
            <button class="btn-manage" (click)="toggleCourseStatus(course)">
              {{ course.isActive ? 'تعطيل' : 'تفعيل' }}
            </button>
          </div>
        </div>
        <div class="empty" *ngIf="courses.length === 0">لا توجد دورات. أنشئ دورتك الأولى!</div>
      </div>
    </div>
  `,
  styles: [`
    .courses-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0; }
    .btn-new { background: var(--color-primary); color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: 600; }
    .create-form-card { background: white; border-radius: 14px; padding: 24px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .create-form-card h3 { margin: 0 0 20px; color: var(--color-primary); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 20px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 0.875rem; font-weight: 600; }
    .form-control { padding: 9px 12px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 0.9rem; }
    .btn-submit { background: var(--color-primary); color: white; border: none; padding: 11px 24px; border-radius: 9px; cursor: pointer; font-weight: 600; }
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .course-card { background: white; border-radius: 14px; padding: 20px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); display: flex; flex-direction: column; gap: 10px; }
    .course-level { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 700; width: fit-content; }
    .course-level.beginner { background: #d4edda; color: #155724; }
    .course-level.intermediate { background: #fff3cd; color: #856404; }
    .course-level.advanced { background: #f8d7da; color: #842029; }
    .course-card h3 { margin: 0; font-size: 1.05rem; font-weight: 700; }
    .course-students { font-size: 0.875rem; color: #6c757d; }
    .btn-manage { background: #6c757d; color: white; border: none; padding: 7px 16px; border-radius: 8px; cursor: pointer; font-size: 0.875rem; }
    .empty { text-align: center; color: #6c757d; padding: 48px; }
  `],
})
export class TeacherCoursesComponent implements OnInit {
  courses: any[] = [];
  showForm = false;
  creating = false;
  currentUser: any;
  courseForm: FormGroup;

  constructor(private api: ApiService, private authService: AuthService, private fb: FormBuilder) {
    this.courseForm = this.fb.group({
      title: ['', Validators.required],
      titleAr: [''],
      descriptionAr: [''],
      level: ['beginner'],
      maxStudents: [30],
    });
  }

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

  createCourse(): void {
    if (this.courseForm.invalid) return;
    this.creating = true;
    this.api.post<any>('courses', this.courseForm.value).subscribe({
      next: () => { this.showForm = false; this.courseForm.reset({ level: 'beginner', maxStudents: 30 }); this.loadCourses(); },
      complete: () => { this.creating = false; },
    });
  }

  toggleCourseStatus(course: any): void {
    this.api.put<any>(`courses/${course._id}`, { isActive: !course.isActive }).subscribe({
      next: () => { this.loadCourses(); },
    });
  }

  levelLabel(level: string): string {
    const labels: Record<string, string> = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
    return labels[level] || level;
  }
}
