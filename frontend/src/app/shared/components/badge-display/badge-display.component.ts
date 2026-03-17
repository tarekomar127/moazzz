import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-badge-display',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge-chip" [ngClass]="badge">
      {{ icon }} {{ label }}
    </span>
  `,
  styles: [`
    .badge-chip {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 0.78rem;
      font-weight: 700;
    }
    .bronze { background: #cd7f3222; color: #cd7f32; }
    .silver { background: #c0c0c022; color: #808080; }
    .gold { background: #d4af3722; color: #b8860b; }
    .platinum { background: #e5e4e222; color: #6c757d; }
  `],
})
export class BadgeDisplayComponent {
  @Input() badge: 'bronze' | 'silver' | 'gold' | 'platinum' = 'bronze';
  @Input() points = 0;

  get icon(): string {
    const icons: Record<string, string> = { bronze: '🥉', silver: '🥈', gold: '🥇', platinum: '💎' };
    return icons[this.badge] || '🏅';
  }

  get label(): string {
    const labels: Record<string, string> = {
      bronze: 'برونزي', silver: 'فضي', gold: 'ذهبي', platinum: 'بلاتيني'
    };
    return labels[this.badge] || this.badge;
  }
}
