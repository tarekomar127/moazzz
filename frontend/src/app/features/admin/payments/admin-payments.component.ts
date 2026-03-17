import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-admin-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="payments-page">
      <div class="page-header">
        <h1>إدارة المدفوعات</h1>
        <button class="btn-new" (click)="showForm = !showForm">{{ showForm ? '✕ إلغاء' : '+ إضافة دفعة' }}</button>
      </div>

      <div class="summary-row">
        <div class="summary-chip paid">إجمالي المُحصَّل: {{ totalPaid }} EGP</div>
        <div class="summary-chip pending">معلق: {{ pendingCount }} دفعة</div>
      </div>

      <div class="create-form-card" *ngIf="showForm">
        <form [formGroup]="paymentForm" (ngSubmit)="createPayment()">
          <div class="form-grid">
            <div class="form-group"><label>معرّف الطالب</label><input type="text" class="form-control" formControlName="studentId" placeholder="Student ID" /></div>
            <div class="form-group"><label>المبلغ (EGP)</label><input type="number" class="form-control" formControlName="amount" /></div>
            <div class="form-group"><label>الشهر</label><input type="month" class="form-control" formControlName="month" /></div>
            <div class="form-group"><label>تاريخ الاستحقاق</label><input type="date" class="form-control" formControlName="dueDate" /></div>
            <div class="form-group"><label>الحالة</label>
              <select class="form-control" formControlName="status">
                <option value="pending">معلق</option>
                <option value="paid">مدفوع</option>
                <option value="overdue">متأخر</option>
              </select>
            </div>
          </div>
          <button type="submit" class="btn-submit" [disabled]="paymentForm.invalid || creating">{{ creating ? 'جاري الإضافة...' : 'إضافة' }}</button>
        </form>
      </div>

      <div class="filters">
        <select class="filter-select" [(ngModel)]="statusFilter" (change)="loadPayments()">
          <option value="">جميع الحالات</option>
          <option value="paid">مدفوع</option>
          <option value="pending">معلق</option>
          <option value="overdue">متأخر</option>
        </select>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>الطالب</th><th>المبلغ</th><th>الشهر</th><th>الاستحقاق</th><th>الحالة</th><th>الإجراءات</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of payments">
              <td>{{ p.studentId?.nameAr || p.studentId?.name || '—' }}</td>
              <td>{{ p.amount }} {{ p.currency }}</td>
              <td>{{ p.month || '—' }}</td>
              <td>{{ p.dueDate ? (p.dueDate | date:'dd/MM/yyyy') : '—' }}</td>
              <td><span class="status-badge" [ngClass]="p.status">{{ statusLabels[p.status] }}</span></td>
              <td>
                <button *ngIf="p.status !== 'paid'" class="action-btn" (click)="markPaid(p._id)">✅ تسجيل دفع</button>
              </td>
            </tr>
            <tr *ngIf="payments.length === 0"><td colspan="6" class="empty">لا توجد سجلات</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .payments-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0; }
    .btn-new { background: var(--color-primary); color: white; border: none; padding: 10px 20px; border-radius: 10px; cursor: pointer; font-weight: 600; }
    .summary-row { display: flex; gap: 12px; flex-wrap: wrap; }
    .summary-chip { padding: 10px 18px; border-radius: 12px; font-weight: 600; font-size: 0.875rem; }
    .summary-chip.paid { background: #d4edda; color: #155724; }
    .summary-chip.pending { background: #fff3cd; color: #856404; }
    .create-form-card { background: white; border-radius: 14px; padding: 24px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin-bottom: 16px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 0.875rem; font-weight: 600; }
    .form-control { padding: 9px 12px; border: 1.5px solid #dee2e6; border-radius: 8px; font-size: 0.9rem; }
    .btn-submit { background: var(--color-primary); color: white; border: none; padding: 11px 24px; border-radius: 9px; cursor: pointer; font-weight: 600; }
    .filters { display: flex; gap: 12px; }
    .filter-select { padding: 9px 14px; border: 1.5px solid #dee2e6; border-radius: 9px; font-size: 0.9rem; }
    .table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 16px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; }
    .status-badge.paid { background: #d4edda; color: #155724; }
    .status-badge.pending { background: #fff3cd; color: #856404; }
    .status-badge.overdue { background: #f8d7da; color: #842029; }
    .action-btn { padding: 5px 12px; border: none; border-radius: 7px; background: #d4edda; color: #155724; cursor: pointer; font-size: 0.8rem; font-weight: 600; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class AdminPaymentsComponent implements OnInit {
  payments: any[] = [];
  statusFilter = '';
  showForm = false;
  creating = false;
  paymentForm: FormGroup;
  statusLabels: Record<string, string> = { paid: 'مدفوع', pending: 'معلق', overdue: 'متأخر', cancelled: 'ملغي' };

  get totalPaid(): number { return this.payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0); }
  get pendingCount(): number { return this.payments.filter(p => p.status === 'pending').length; }

  constructor(private api: ApiService, private fb: FormBuilder) {
    this.paymentForm = this.fb.group({
      studentId: ['', Validators.required],
      amount: ['', Validators.required],
      month: [''],
      dueDate: [''],
      status: ['pending'],
    });
  }

  ngOnInit(): void { this.loadPayments(); }

  loadPayments(): void {
    const params: any = { limit: 100 };
    if (this.statusFilter) params.status = this.statusFilter;
    this.api.get<any>('payments', params).subscribe({ next: (res) => { this.payments = res.data || []; } });
  }

  createPayment(): void {
    this.creating = true;
    this.api.post<any>('payments', this.paymentForm.value).subscribe({
      next: () => { this.showForm = false; this.paymentForm.reset({ status: 'pending' }); this.loadPayments(); },
      complete: () => { this.creating = false; },
    });
  }

  markPaid(id: string): void {
    this.api.put<any>(`payments/${id}`, { status: 'paid', paymentDate: new Date() }).subscribe({ next: () => this.loadPayments() });
  }
}
