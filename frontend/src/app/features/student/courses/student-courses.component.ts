import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-student-courses',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="courses-page">
      <h1 class="page-title">الدورات المتاحة</h1>
      <div class="courses-grid" *ngIf="courses.length > 0; else empty">
        <div class="course-card" *ngFor="let course of courses">
          <div class="course-level" [ngClass]="course.level">{{ levelLabel(course.level) }}</div>
          <h3 class="course-title">{{ course.titleAr || course.title }}</h3>
          <p class="course-desc">{{ course.descriptionAr || course.description }}</p>
          <div class="course-teacher" *ngIf="course.teacherId">
            👨‍🏫 {{ course.teacherId.nameAr || course.teacherId.name }}
          </div>
          <div class="course-schedule" *ngIf="course.schedule?.length">
            📅 {{ getScheduleText(course.schedule) }}
          </div>
          <div class="course-footer">
            <span class="students-count">{{ course.students?.length || 0 }}/{{ course.maxStudents }} طالب</span>
            <button
              class="enroll-btn"
              [class.enrolled]="isEnrolled(course)"
              (click)="toggleEnroll(course)"
              [disabled]="loadingId === course._id"
            >
              {{ isEnrolled(course) ? '✓ مُلتحق' : '+ الالتحاق' }}
            </button>
          </div>
        </div>
      </div>
      <ng-template #empty>
        <div class="empty-state">لا توجد دورات متاحة حالياً</div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .courses-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 20px; }
    .course-card { background: white; border-radius: 16px; padding: 24px; box-shadow: 0 2px 12px rgba(0,0,0,0.08); display: flex; flex-direction: column; gap: 12px; }
    .course-level { display: inline-block; padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 700; width: fit-content; }
    .course-level.beginner { background: #d4edda; color: #155724; }
    .course-level.intermediate { background: #fff3cd; color: #856404; }
    .course-level.advanced { background: #f8d7da; color: #842029; }
    .course-title { font-size: 1.1rem; font-weight: 700; margin: 0; }
    .course-desc { color: #6c757d; font-size: 0.875rem; margin: 0; line-height: 1.5; }
    .course-teacher, .course-schedule { font-size: 0.875rem; color: #495057; }
    .course-footer { display: flex; align-items: center; justify-content: space-between; margin-top: auto; padding-top: 12px; border-top: 1px solid #f0f0f0; }
    .students-count { font-size: 0.8rem; color: #6c757d; }
    .enroll-btn {
      background: var(--color-primary); color: white; border: none;
      padding: 8px 18px; border-radius: 8px; font-size: 0.875rem; font-weight: 600; cursor: pointer;
    }
    .enroll-btn.enrolled { background: #6c757d; }
    .enroll-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .empty-state { text-align: center; color: #6c757d; padding: 48px; }
  `],
})
export class StudentCoursesComponent implements OnInit {
  courses: any[] = [];
  currentUser: any;
  loadingId: string | null = null;

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadCourses();
  }

  loadCourses(): void {
    this.api.get<any>('courses', { isActive: true }).subscribe({
      next: (res) => { this.courses = res.data || []; },
    });
  }

  isEnrolled(course: any): boolean {
    return course.students?.some((s: any) => (s._id || s) === this.currentUser?.id);
  }

  toggleEnroll(course: any): void {
    this.loadingId = course._id;
    const endpoint = `courses/${course._id}/enroll`;
    const action = this.isEnrolled(course)
      ? this.api.delete<any>(endpoint)
      : this.api.post<any>(endpoint, {});
    action.subscribe({
      next: () => { this.loadCourses(); },
      complete: () => { this.loadingId = null; },
    });
  }

  levelLabel(level: string): string {
    const labels: Record<string, string> = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
    return labels[level] || level;
  }

  getScheduleText(schedule: any[]): string {
    const days: Record<string, string> = { sun: 'الأحد', mon: 'الاثنين', tue: 'الثلاثاء', wed: 'الأربعاء', thu: 'الخميس', fri: 'الجمعة', sat: 'السبت' };
    return schedule.map(s => `${days[s.day] || s.day} ${s.startTime}-${s.endTime}`).join(' | ');
  }
}
