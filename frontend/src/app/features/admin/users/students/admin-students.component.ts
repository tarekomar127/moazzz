import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../../../core/services/api.service';
import { BadgeDisplayComponent } from '../../../../shared/components/badge-display/badge-display.component';

@Component({
  selector: 'app-admin-students',
  standalone: true,
  imports: [CommonModule, FormsModule, BadgeDisplayComponent],
  template: `
    <div class="users-page">
      <div class="page-header">
        <h1>إدارة الطلاب</h1>
        <div class="search-wrap">
          <input class="search-input" [(ngModel)]="searchTerm" (input)="onSearch()" placeholder="ابحث بالاسم أو البريد..." />
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>الاسم</th><th>البريد الإلكتروني</th><th>الهاتف</th><th>النقاط</th><th>الشارة</th><th>الحالة</th><th>الإجراءات</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let user of users">
              <td><strong>{{ user.nameAr || user.name }}</strong></td>
              <td>{{ user.email }}</td>
              <td>{{ user.phone || '—' }}</td>
              <td>🏆 {{ user.points }}</td>
              <td><app-badge-display [badge]="user.badge" /></td>
              <td><span class="status-badge" [class.active]="user.isActive" [class.inactive]="!user.isActive">{{ user.isActive ? 'نشط' : 'معطل' }}</span></td>
              <td>
                <button class="action-btn" (click)="toggleStatus(user)">{{ user.isActive ? 'تعطيل' : 'تفعيل' }}</button>
                <button class="action-btn danger" (click)="confirmDelete(user)">حذف</button>
              </td>
            </tr>
            <tr *ngIf="users.length === 0"><td colspan="7" class="empty">لا يوجد طلاب</td></tr>
          </tbody>
        </table>
        <div class="pagination" *ngIf="total > limit">
          <button [disabled]="page <= 1" (click)="changePage(-1)">السابق</button>
          <span>{{ page }} / {{ Math.ceil(total / limit) }}</span>
          <button [disabled]="page >= Math.ceil(total / limit)" (click)="changePage(1)">التالي</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .users-page { display: flex; flex-direction: column; gap: 24px; }
    .page-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
    .page-header h1 { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0; }
    .search-input { padding: 9px 16px; border: 1.5px solid #dee2e6; border-radius: 10px; font-size: 0.9rem; width: 260px; outline: none; }
    .table-wrap { background: white; border-radius: 14px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.07); }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th, .data-table td { padding: 13px 16px; text-align: start; font-size: 0.875rem; border-bottom: 1px solid #f0f0f0; }
    .data-table th { background: #f8f9fa; font-weight: 700; color: #495057; }
    .status-badge { padding: 3px 10px; border-radius: 12px; font-size: 0.78rem; font-weight: 600; }
    .status-badge.active { background: #d4edda; color: #155724; }
    .status-badge.inactive { background: #f8d7da; color: #842029; }
    .action-btn { padding: 5px 12px; border: none; border-radius: 7px; background: #e9ecef; cursor: pointer; font-size: 0.8rem; font-weight: 600; margin-inline-end: 6px; }
    .action-btn.danger { background: #f8d7da; color: #842029; }
    .pagination { display: flex; align-items: center; gap: 12px; justify-content: center; padding: 16px; }
    .pagination button { padding: 7px 14px; border: 1px solid #dee2e6; border-radius: 8px; background: white; cursor: pointer; }
    .pagination button:disabled { opacity: 0.4; cursor: not-allowed; }
    .empty { text-align: center; color: #6c757d; padding: 32px; }
  `],
})
export class AdminStudentsComponent implements OnInit {
  users: any[] = [];
  total = 0;
  page = 1;
  limit = 20;
  searchTerm = '';
  Math = Math;

  private searchTimer: any;

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
    const params: any = { role: 'student', page: this.page, limit: this.limit };
    if (this.searchTerm) params.search = this.searchTerm;
    this.api.get<any>('users', params).subscribe({
      next: (res) => { this.users = res.data || []; this.total = res.pagination?.total || 0; },
    });
  }

  onSearch(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => { this.page = 1; this.loadUsers(); }, 400);
  }

  changePage(dir: number): void { this.page += dir; this.loadUsers(); }

  toggleStatus(user: any): void {
    this.api.put<any>(`users/${user._id}`, { isActive: !user.isActive }).subscribe({ next: () => this.loadUsers() });
  }

  confirmDelete(user: any): void {
    if (confirm(`هل أنت متأكد من حذف ${user.nameAr || user.name}؟`)) {
      this.api.delete<any>(`users/${user._id}`).subscribe({ next: () => this.loadUsers() });
    }
  }
}
