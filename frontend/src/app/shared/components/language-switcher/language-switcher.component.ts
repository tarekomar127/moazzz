import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button class="lang-btn" (click)="toggle()">
      <span class="lang-icon">🌐</span>
      <span>{{ (languageService.currentLang === 'ar') ? 'English' : 'عربي' }}</span>
    </button>
  `,
  styles: [`
    .lang-btn {
      background: transparent;
      border: 1.5px solid var(--color-accent);
      color: var(--color-accent);
      border-radius: 20px;
      padding: 6px 14px;
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: background 0.2s;
    }
    .lang-btn:hover {
      background: var(--color-accent);
      color: #fff;
    }
  `],
})
export class LanguageSwitcherComponent {
  constructor(public languageService: LanguageService) {}

  toggle(): void {
    this.languageService.switchLang(this.languageService.currentLang === 'ar' ? 'en' : 'ar');
  }
}
