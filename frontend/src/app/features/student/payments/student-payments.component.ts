import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-student-payments',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="payments-page">
      <h1 class="page-title">المدفوعات</h1>
      <div class="summary-row">
        <div class="summary-card paid">
          <div class="summary-icon">✅</div>
          <div class="summary-value">{{ totalPaid }} {{ currency }}</div>
          <div class="summary-label">إجمالي المدفوع</div>
        </div>
        <div class="summary-card pending">
          <div class="summary-icon">⏳</div>
          <div class="summary-value">{{ totalPending }} {{ currency }}</div>
          <div class="summary-label">مستحق الدفع</div>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>الشهر</th><th>المبلغ</th><th>تاريخ الاستحقاق</th><th>تاريخ الدفع</th><th>الحالة</th><th>رقم الإيصال</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of payments">
              <td>{{ p.month || '—' }}</td>
              <td>{{ p.amount }} {{ p.currency }}</td>
              <td>{{ p.dueDate ? (p.dueDate | date:'dd/MM/yyyy') : '—' }}</td>
              <td>{{ p.paymentDate ? (p.paymentDate | date:'dd/MM/yyyy') : '—' }}</td>
              <td><span class="status-badge" [ngClass]="p.status">{{ statusLabels[p.status] }}</span></td>
              <td>{{ p.receiptNumber || '—' }}</td>
            </tr>
            <tr *ngIf="payments.length === 0"><td colspan="6" class="empty">لا توجد سجلات دفع</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 24px; }
    .summary-row { display: flex; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .summary-card { background: white; border-radius: 14px; padding: 20px 28px; box-shadow: 0 2px 10px rgba(0,0,0,0.07); display: flex; align-items: center; gap: 16px; flex: 1; min-width: 200px; }
    .summary-card.paid { border-inline-start: 4px solid #198754; }
    .summary-card.pending { border-inline-start: 4px solid #ffc107; }
    .summary-icon { font-size: 1.5rem; }
    .summary-value { font-size: 1.4rem; font-weight: 700; color: var(--color-primary); }
    .summary-label { font-size: 0.875rem; color: #6c757d; }
    .table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 18px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; color: #495057; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; }
    .status-badge.paid { background: #d4edda; color: #155724; }
    .status-badge.pending { background: #fff3cd; color: #856404; }
    .status-badge.overdue { background: #f8d7da; color: #842029; }
    .status-badge.cancelled { background: #e2e3e5; color: #383d41; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class StudentPaymentsComponent implements OnInit {
  payments: any[] = [];
  currency = 'EGP';
  statusLabels: Record<string, string> = { paid: 'مدفوع', pending: 'معلق', overdue: 'متأخر', cancelled: 'ملغي' };

  get totalPaid(): number { return this.payments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0); }
  get totalPending(): number { return this.payments.filter(p => p.status === 'pending' || p.status === 'overdue').reduce((s, p) => s + p.amount, 0); }

  constructor(private api: ApiService, private authService: AuthService) {}

  ngOnInit(): void {
    const id = this.authService.currentUser?.id;
    if (id) {
      this.api.get<any>(`payments/student/${id}`).subscribe({ next: (res) => { this.payments = res.data || []; } });
    }
  }
}
