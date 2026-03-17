import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-audio-player',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="audio-player-card" *ngIf="src">
      <div class="player-header">
        <span class="player-icon">🎵</span>
        <span class="player-label">{{ label }}</span>
      </div>
      <audio [src]="getAudioUrl()" controls preload="metadata" class="audio-element"></audio>
    </div>
  `,
  styles: [`
    .audio-player-card {
      background: #f8f9fa;
      border-radius: 12px;
      padding: 16px;
      border: 1px solid #e9ecef;
    }
    .player-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      font-weight: 600;
    }
    .audio-element { width: 100%; border-radius: 6px; }
  `],
})
export class AudioPlayerComponent {
  @Input() src: string | null = null;
  @Input() label = 'تسجيل التسميع';
  @Input() useApiUrl = true;

  getAudioUrl(): string {
    if (!this.src) return '';
    if (this.src.startsWith('http') || this.src.startsWith('blob:')) return this.src;
    if (this.useApiUrl) return `${environment.uploadsUrl}/${this.src.replace(/^uploads[\\/]/, '')}`;
    return this.src;
  }
}
