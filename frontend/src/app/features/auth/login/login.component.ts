import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, TranslateModule],
  template: `
    <div class="login-form">
      <h2 class="form-title">تسجيل الدخول</h2>
      <p class="form-subtitle">أهلاً بك في زمر الجنة</p>

      <div class="alert alert-error" *ngIf="errorMessage">{{ errorMessage }}</div>

      <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label class="form-label">البريد الإلكتروني</label>
          <input
            type="email"
            class="form-control"
            formControlName="email"
            placeholder="example@email.com"
            [class.invalid]="isInvalid('email')"
          />
          <span class="error-msg" *ngIf="isInvalid('email')">بريد إلكتروني غير صالح</span>
        </div>

        <div class="form-group">
          <label class="form-label">كلمة المرور</label>
          <div class="input-group">
            <input
              [type]="showPassword ? 'text' : 'password'"
              class="form-control"
              formControlName="password"
              placeholder="كلمة المرور"
              [class.invalid]="isInvalid('password')"
            />
            <button type="button" class="input-addon" (click)="showPassword = !showPassword">
              {{ showPassword ? '🙈' : '👁️' }}
            </button>
          </div>
          <span class="error-msg" *ngIf="isInvalid('password')">كلمة المرور مطلوبة</span>
        </div>

        <button type="submit" class="btn-primary btn-full" [disabled]="loading">
          <span *ngIf="loading" class="spinner"></span>
          {{ loading ? 'جاري الدخول...' : 'دخول' }}
        </button>
      </form>

      <p class="form-footer">
        ليس لديك حساب؟
        <a routerLink="/auth/register" class="link">سجّل الآن</a>
      </p>
    </div>
  `,
  styles: [`
    .form-title { font-size: 1.6rem; font-weight: 700; color: var(--color-primary); margin: 0 0 6px; }
    .form-subtitle { color: #6c757d; margin: 0 0 28px; font-size: 0.9rem; }
    .form-group { margin-bottom: 20px; }
    .form-label { display: block; font-weight: 600; margin-bottom: 8px; font-size: 0.9rem; color: #333; }
    .form-control {
      width: 100%; padding: 11px 14px; border: 1.5px solid #dee2e6;
      border-radius: 10px; font-size: 0.95rem; outline: none;
      transition: border-color 0.2s; box-sizing: border-box;
    }
    .form-control:focus { border-color: var(--color-primary); }
    .form-control.invalid { border-color: #dc3545; }
    .input-group { display: flex; }
    .input-group .form-control { border-radius: 10px 0 0 10px; border-inline-end: none; }
    .input-addon {
      padding: 0 14px; border: 1.5px solid #dee2e6; border-inline-start: none;
      border-radius: 0 10px 10px 0; background: #f8f9fa; cursor: pointer;
    }
    .error-msg { font-size: 0.8rem; color: #dc3545; margin-top: 4px; display: block; }
    .btn-primary {
      background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
      color: white; border: none; padding: 13px 24px;
      border-radius: 10px; font-size: 1rem; font-weight: 700;
      cursor: pointer; transition: opacity 0.2s;
    }
    .btn-primary:disabled { opacity: 0.7; cursor: not-allowed; }
    .btn-full { width: 100%; }
    .alert-error {
      background: #f8d7da; color: #842029; border: 1px solid #f5c2c7;
      border-radius: 8px; padding: 12px 16px; margin-bottom: 20px; font-size: 0.9rem;
    }
    .form-footer { text-align: center; margin-top: 20px; color: #6c757d; font-size: 0.9rem; }
    .link { color: var(--color-primary); font-weight: 600; text-decoration: none; }
    .spinner {
      display: inline-block; width: 14px; height: 14px;
      border: 2px solid rgba(255,255,255,0.3); border-top-color: white;
      border-radius: 50%; animation: spin 0.7s linear infinite; margin-inline-end: 8px;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });
  }

  isInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const role = res.data.user.role;
          this.router.navigate([`/${role}/dashboard`]);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'خطأ في تسجيل الدخول';
      },
      complete: () => { this.loading = false; },
    });
  }
}
