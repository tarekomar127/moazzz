import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-salaries',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="salaries-page">
      <div class="page-header">
        <h1>إدارة رواتب المعلمين</h1>
        <button class="btn-new" (click)="showForm = !showForm">{{ showForm ? '✕ إلغاء' : '+ إضافة راتب' }}</button>
      </div>
      <div class="create-form-card" *ngIf="showForm">
        <form [formGroup]="salaryForm" (ngSubmit)="createSalary()">
          <div class="form-grid">
            <div class="form-group"><label>معرّف المعلم</label><input type="text" class="form-control" formControlName="teacherId" /></div>
            <div class="form-group"><label>المبلغ (EGP)</label><input type="number" class="form-control" formControlName="amount" /></div>
            <div class="form-group"><label>الشهر</label><input type="month" class="form-control" formControlName="month" /></div>
            <div class="form-group"><label>ملاحظة</label><input type="text" class="form-control" formControlName="note" /></div>
          </div>
          <button type="submit" class="btn-submit" [disabled]="salaryForm.invalid || creating">{{ creating ? 'جاري الإضافة...' : 'إضافة' }}</button>
        </form>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>المعلم</th><th>المبلغ</th><th>الشهر</th><th>الحالة</th><th>تاريخ الدفع</th><th>الإجراءات</th></tr></thead>
          <tbody>
            <tr *ngFor="let s of salaries">
              <td>{{ s.teacherId?.nameAr || s.teacherId?.name || '—' }}</td>
              <td>{{ s.amount }} {{ s.currency }}</td>
              <td>{{ s.month }}</td>
              <td><span class="status-badge" [class.paid]="s.status === 'paid'">{{ s.status === 'paid' ? 'مدفوع' : 'معلق' }}</span></td>
              <td>{{ s.paidAt ? (s.paidAt | date:'dd/MM/yyyy') : '—' }}</td>
              <td><button *ngIf="s.status === 'pending'" class="action-btn" (click)="markPaid(s._id)">✅ تسجيل دفع</button></td>
            </tr>
            <tr *ngIf="salaries.length === 0"><td colspan="6" class="empty">لا توجد سجلات</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .salaries-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0; }
    .btn-new { background: var(--color-primary); color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: 600; }
    .create-form-card { background: white; border-radius: 14px; padding: 24px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 0.875rem; font-weight: 600; }
    .form-control { padding: 9px 12px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 0.9rem; }
    .btn-submit { background: var(--color-primary); color: white; border: none; padding: 11px 24px; border-radius: 9px; cursor: pointer; font-weight: 600; }
    .table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 16px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; background: #fff3cd; color: #856404; }
    .status-badge.paid { background: #d4edda; color: #155724; }
    .action-btn { padding: 5px 12px; border: none; border-radius: 7px; background: #d4edda; color: #155724; cursor: pointer; font-size: 0.8rem; font-weight: 600; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class AdminSalariesComponent implements OnInit {
  salaries: any[] = [];
  showForm = false;
  creating = false;
  salaryForm: FormGroup;

  constructor(private api: ApiService, private fb: FormBuilder) {
    this.salaryForm = this.fb.group({
      teacherId: ['', Validators.required],
      amount: ['', Validators.required],
      month: ['', Validators.required],
      note: [''],
    });
  }

  ngOnInit(): void { this.loadSalaries(); }

  loadSalaries(): void {
    this.api.get<any>('salaries', { limit: 100 }).subscribe({ next: (res) => { this.salaries = res.data || []; } });
  }

  createSalary(): void {
    this.creating = true;
    this.api.post<any>('salaries', this.salaryForm.value).subscribe({
      next: () => { this.showForm = false; this.salaryForm.reset(); this.loadSalaries(); },
      complete: () => { this.creating = false; },
    });
  }

  markPaid(id: string): void {
    this.api.put<any>(`salaries/${id}`, { status: 'paid' }).subscribe({ next: () => this.loadSalaries() });
  }
}
