import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="register-form">
      <h2 class="form-title">إنشاء حساب</h2>
      <p class="form-subtitle">انضم إلى زمر الجنة</p>

      <div class="alert alert-error" *ngIf="errorMessage">{{ errorMessage }}</div>

      <form [formGroup]="form" (ngSubmit)="onSubmit()">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">الاسم بالإنجليزية</label>
            <input type="text" class="form-control" formControlName="name" placeholder="Full Name" [class.invalid]="isInvalid('name')" />
          </div>
          <div class="form-group">
            <label class="form-label">الاسم بالعربية</label>
            <input type="text" class="form-control" formControlName="nameAr" placeholder="الاسم الكامل" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">البريد الإلكتروني</label>
          <input type="email" class="form-control" formControlName="email" placeholder="email@example.com" [class.invalid]="isInvalid('email')" />
        </div>
        <div class="form-group">
          <label class="form-label">رقم الهاتف</label>
          <input type="tel" class="form-control" formControlName="phone" placeholder="+20 xxxxxxxxxx" />
        </div>
        <div class="form-group">
          <label class="form-label">كلمة المرور</label>
          <input type="password" class="form-control" formControlName="password" placeholder="6 أحرف على الأقل" [class.invalid]="isInvalid('password')" />
        </div>

        <button type="submit" class="btn-primary btn-full" [disabled]="loading">
          {{ loading ? 'جاري إنشاء الحساب...' : 'إنشاء الحساب' }}
        </button>
      </form>

      <p class="form-footer">
        لديك حساب؟ <a routerLink="/auth/login" class="link">سجّل دخولك</a>
      </p>
    </div>
  `,
  styles: [`
    .form-title { font-size: 1.5rem; font-weight: 700; color: var(--color-primary); margin: 0 0 6px; }
    .form-subtitle { color: #6c757d; margin: 0 0 24px; font-size: 0.9rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .form-group { margin-bottom: 18px; }
    .form-label { display: block; font-weight: 600; margin-bottom: 6px; font-size: 0.875rem; }
    .form-control {
      width: 100%; padding: 10px 13px; border: 1.5px solid #dee2e6;
      border-radius: 9px; font-size: 0.9rem; outline: none;
      transition: border-color 0.2s; box-sizing: border-box;
    }
    .form-control:focus { border-color: var(--color-primary); }
    .form-control.invalid { border-color: #dc3545; }
    .btn-primary {
      background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
      color: white; border: none; padding: 12px; border-radius: 10px;
      font-size: 1rem; font-weight: 700; cursor: pointer; width: 100%;
    }
    .alert-error { background: #f8d7da; color: #842029; border: 1px solid #f5c2c7; border-radius: 8px; padding: 12px; margin-bottom: 18px; font-size: 0.9rem; }
    .form-footer { text-align: center; margin-top: 18px; color: #6c757d; font-size: 0.9rem; }
    .link { color: var(--color-primary); font-weight: 600; text-decoration: none; }
    @media (max-width: 400px) { .form-row { grid-template-columns: 1fr; } }
  `],
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(private fb: FormBuilder, private authService: AuthService, private router: Router) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      nameAr: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMessage = '';
    this.authService.register(this.form.value).subscribe({
      next: (res) => {
        if (res.success && res.data) this.router.navigate([`/${res.data.user.role}/dashboard`]);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'حدث خطأ أثناء التسجيل';
      },
      complete: () => { this.loading = false; },
    });
  }
}
