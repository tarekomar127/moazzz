import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LanguageSwitcherComponent } from '../../shared/components/language-switcher/language-switcher.component';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, LanguageSwitcherComponent],
  template: `
    <div class="auth-shell">
      <div class="auth-lang-switcher">
        <app-language-switcher />
      </div>
      <div class="auth-card-wrapper">
        <div class="auth-header">
          <div class="auth-logo">☪️</div>
          <h1 class="auth-title">زمر الجنة</h1>
          <p class="auth-subtitle">أكاديمية تحفيظ القرآن الكريم</p>
        </div>
        <div class="auth-card">
          <router-outlet />
        </div>
      </div>
      <div class="auth-bg-pattern"></div>
    </div>
  `,
  styles: [`
    .auth-shell {
      min-height: 100vh;
      background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 50%, #40916c 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      position: relative;
      overflow: hidden;
    }
    .auth-lang-switcher {
      position: fixed;
      top: 20px;
      inset-inline-end: 20px;
      z-index: 10;
    }
    .auth-card-wrapper {
      width: 100%;
      max-width: 440px;
      z-index: 1;
    }
    .auth-header {
      text-align: center;
      color: white;
      margin-bottom: 32px;
    }
    .auth-logo { font-size: 3.5rem; margin-bottom: 12px; }
    .auth-title { font-size: 2rem; font-weight: 700; margin: 0 0 8px; }
    .auth-subtitle { font-size: 0.95rem; opacity: 0.85; margin: 0; }
    .auth-card {
      background: white;
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.2);
    }
    .auth-bg-pattern {
      position: absolute;
      inset: 0;
      background-image: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
    }
    @media (max-width: 480px) {
      .auth-card { padding: 24px; }
    }
  `],
})
export class AuthLayoutComponent {}
