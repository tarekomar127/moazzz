import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';

@Component({
  selector: 'app-admin-teachers',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="teachers-page">
      <div class="page-header">
        <h1>إدارة المعلمين</h1>
        <button class="btn-new" (click)="showForm = !showForm">{{ showForm ? '✕ إلغاء' : '+ إضافة معلم' }}</button>
      </div>

      <div class="create-form-card" *ngIf="showForm">
        <form [formGroup]="teacherForm" (ngSubmit)="createTeacher()">
          <div class="form-grid">
            <div class="form-group"><label>الاسم</label><input type="text" class="form-control" formControlName="name" /></div>
            <div class="form-group"><label>الاسم بالعربية</label><input type="text" class="form-control" formControlName="nameAr" /></div>
            <div class="form-group"><label>البريد الإلكتروني</label><input type="email" class="form-control" formControlName="email" /></div>
            <div class="form-group"><label>الهاتف</label><input type="tel" class="form-control" formControlName="phone" /></div>
            <div class="form-group"><label>كلمة المرور</label><input type="password" class="form-control" formControlName="password" /></div>
          </div>
          <button type="submit" class="btn-submit" [disabled]="teacherForm.invalid || creating">{{ creating ? 'جاري الإضافة...' : 'إضافة المعلم' }}</button>
        </form>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>الاسم</th><th>البريد الإلكتروني</th><th>الهاتف</th><th>الحالة</th><th>الإجراءات</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of teachers">
              <td><strong>{{ t.nameAr || t.name }}</strong></td>
              <td>{{ t.email }}</td>
              <td>{{ t.phone || '—' }}</td>
              <td><span class="status-badge" [class.active]="t.isActive">{{ t.isActive ? 'نشط' : 'معطل' }}</span></td>
              <td>
                <button class="action-btn" (click)="toggleStatus(t)">{{ t.isActive ? 'تعطيل' : 'تفعيل' }}</button>
                <button class="action-btn danger" (click)="confirmDelete(t)">حذف</button>
              </td>
            </tr>
            <tr *ngIf="teachers.length === 0"><td colspan="5" class="empty">لا يوجد معلمون</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .teachers-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0; }
    .btn-new { background: var(--color-primary); color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: 600; }
    .create-form-card { background: white; border-radius: 14px; padding: 24px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 0.875rem; font-weight: 600; }
    .form-control { padding: 9px 12px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 0.9rem; }
    .btn-submit { background: var(--color-primary); color: white; border: none; padding: 11px 24px; border-radius: 9px; cursor: pointer; font-weight: 600; }
    .table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 16px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; background: #f8d7da; color: #842029; }
    .status-badge.active { background: #d4edda; color: #155724; }
    .action-btn { padding: 5px 12px; border: none; border-radius: 7px; background: #e9ecef; cursor: pointer; font-size: 0.8rem; font-weight: 600; margin-inline-end: 6px; }
    .action-btn.danger { background: #f8d7da; color: #842029; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class AdminTeachersComponent implements OnInit {
  teachers: any[] = [];
  showForm = false;
  creating = false;
  teacherForm: FormGroup;

  constructor(private api: ApiService, private fb: FormBuilder) {
    this.teacherForm = this.fb.group({
      name: ['', Validators.required],
      nameAr: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  ngOnInit(): void { this.loadTeachers(); }

  loadTeachers(): void {
    this.api.get<any>('users', { role: 'teacher', limit: 100 }).subscribe({ next: (res) => { this.teachers = res.data || []; } });
  }

  createTeacher(): void {
    if (this.teacherForm.invalid) return;
    this.creating = true;
    const data = { ...this.teacherForm.value, role: 'teacher' };
    this.api.post<any>('users', data).subscribe({
      next: () => { this.showForm = false; this.teacherForm.reset(); this.loadTeachers(); },
      complete: () => { this.creating = false; },
    });
  }

  toggleStatus(t: any): void {
    this.api.put<any>(`users/${t._id}`, { isActive: !t.isActive }).subscribe({ next: () => this.loadTeachers() });
  }

  confirmDelete(t: any): void {
    if (confirm(`حذف المعلم ${t.nameAr || t.name}؟`)) {
      this.api.delete<any>(`users/${t._id}`).subscribe({ next: () => this.loadTeachers() });
    }
  }
}
