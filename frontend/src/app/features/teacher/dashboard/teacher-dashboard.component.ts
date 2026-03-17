import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatCardComponent],
  template: `
    <div class="dashboard">
      <div class="welcome-banner">
        <div>
          <h1>مرحباً، {{ currentUser?.nameAr || currentUser?.name }}</h1>
          <p>لوحة تحكم المعلم</p>
        </div>
      </div>
      <div class="stats-grid">
        <app-stat-card icon="📚" label="دوراتي" [value]="stats.courses" color="green" />
        <app-stat-card icon="👨‍🎓" label="طلابي" [value]="stats.students" color="blue" />
        <app-stat-card icon="🎙️" label="تسميعات معلقة" [value]="stats.pendingRecitations" color="gold" />
        <app-stat-card icon="📝" label="واجبات نشطة" [value]="stats.homeworks" color="green" />
      </div>
      <div class="section">
        <h2 class="section-title">تسميعات تحتاج مراجعة</h2>
        <div class="rec-list" *ngIf="pendingRecitations.length > 0; else noRec">
          <div class="rec-item" *ngFor="let rec of pendingRecitations">
            <div class="rec-info">
              <span class="student-name">👤 {{ rec.studentId?.nameAr || rec.studentId?.name }}</span>
              <span class="rec-surah">سورة {{ rec.surah }} — آية {{ rec.fromAyah }}-{{ rec.toAyah }}</span>
            </div>
            <a [routerLink]="['/teacher/recitations']" class="review-btn">مراجعة</a>
          </div>
        </div>
        <ng-template #noRec>
          <div class="empty">لا توجد تسميعات معلقة 🎉</div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .dashboard { display: flex; flex-direction: column; gap: 28px; }
    .welcome-banner { background: linear-gradient(135deg, var(--color-primary), var(--color-secondary)); color: white; border-radius: 16px; padding: 28px; }
    .welcome-banner h1 { font-size: 1.5rem; margin: 0 0 6px; }
    .welcome-banner p { opacity: 0.85; margin: 0; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
    .section-title { font-size: 1.1rem; font-weight: 700; color: var(--color-primary); margin: 0 0 16px; }
    .rec-list { display: flex; flex-direction: column; gap: 12px; }
    .rec-item { background: white; border-radius: 12px; padding: 16px 20px; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 6px rgba(0,0,0,0.06); }
    .rec-info { display: flex; flex-direction: column; gap: 4px; }
    .student-name { font-weight: 600; font-size: 0.95rem; }
    .rec-surah { font-size: 0.875rem; color: #6c757d; }
    .review-btn { background: var(--color-primary); color: white; padding: 7px 16px; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 600; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class TeacherDashboardComponent implements OnInit {
  currentUser: any;
  stats = { courses: 0, students: 0, pendingRecitations: 0, homeworks: 0 };
  pendingRecitations: any[] = [];

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser;
    this.loadData();
  }

  loadData(): void {
    this.api.get<any>('courses', { limit: 100 }).subscribe({
      next: (res) => {
        const myCourses = (res.data || []).filter((c: any) =>
          (c.teacherId?._id || c.teacherId) === this.currentUser?.id
        );
        this.stats.courses = myCourses.length;
        const allStudents = new Set<string>();
        myCourses.forEach((c: any) => c.students?.forEach((s: any) => allStudents.add(s._id || s)));
        this.stats.students = allStudents.size;
      },
    });

    this.api.get<any>('recitations', { status: 'pending', limit: 5 }).subscribe({
      next: (res) => {
        this.pendingRecitations = res.data || [];
        this.stats.pendingRecitations = res.pagination?.total || this.pendingRecitations.length;
      },
    });

    this.api.get<any>('homework', { limit: 100 }).subscribe({
      next: (res) => { this.stats.homeworks = res.pagination?.total || (res.data || []).length; },
    });
  }
}
