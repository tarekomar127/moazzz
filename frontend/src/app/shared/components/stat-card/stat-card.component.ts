import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card" [ngClass]="color">
      <div class="stat-icon">{{ icon }}</div>
      <div class="stat-body">
        <div class="stat-value">{{ value }}</div>
        <div class="stat-label">{{ label }}</div>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--color-surface);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.07);
      transition: transform 0.2s;
      border-inline-start: 4px solid var(--color-primary);
    }
    .stat-card:hover { transform: translateY(-2px); }
    .stat-card.green { border-color: #198754; }
    .stat-card.blue { border-color: #0d6efd; }
    .stat-card.gold { border-color: var(--color-accent); }
    .stat-card.red { border-color: #dc3545; }
    .stat-icon { font-size: 2rem; }
    .stat-value { font-size: 2rem; font-weight: 700; color: var(--color-primary); }
    .stat-label { font-size: 0.9rem; color: #6c757d; }
  `],
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: string | number = 0;
  @Input() icon = '📊';
  @Input() color: 'green' | 'blue' | 'gold' | 'red' | '' = '';
}
