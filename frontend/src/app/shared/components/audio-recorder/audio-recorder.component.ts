import { Component, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-audio-recorder',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="recorder">
      <div class="recorder-status">
        <span class="rec-dot" [class.active]="isRecording"></span>
        <span>{{ isRecording ? 'جاري التسجيل...' : (audioBlob ? 'تم التسجيل' : 'جاهز للتسجيل') }}</span>
        <span class="timer" *ngIf="isRecording">{{ formatTime(elapsed) }}</span>
      </div>

      <div class="recorder-controls">
        <button class="btn-record" *ngIf="!isRecording && !audioBlob" (click)="startRecording()">
          🎙️ بدء التسجيل
        </button>
        <button class="btn-stop" *ngIf="isRecording" (click)="stopRecording()">
          ⏹️ إيقاف
        </button>
        <button class="btn-reset" *ngIf="audioBlob && !isRecording" (click)="reset()">
          🔄 إعادة التسجيل
        </button>
      </div>

      <audio *ngIf="audioUrl && !isRecording" [src]="audioUrl" controls class="audio-preview"></audio>
    </div>
  `,
  styles: [`
    .recorder { padding: 20px; border: 2px dashed #dee2e6; border-radius: 12px; text-align: center; }
    .recorder-status { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 16px; }
    .rec-dot { width: 12px; height: 12px; border-radius: 50%; background: #dee2e6; }
    .rec-dot.active { background: #dc3545; animation: pulse 1s infinite; }
    @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }
    .timer { font-weight: 700; color: #dc3545; }
    .recorder-controls { display: flex; gap: 12px; justify-content: center; }
    button { padding: 10px 20px; border: none; border-radius: 8px; cursor: pointer; font-size: 0.9rem; font-weight: 600; }
    .btn-record { background: var(--color-primary); color: white; }
    .btn-stop { background: #dc3545; color: white; }
    .btn-reset { background: #6c757d; color: white; }
    .audio-preview { width: 100%; margin-top: 12px; border-radius: 8px; }
  `],
})
export class AudioRecorderComponent implements OnDestroy {
  @Output() recordingReady = new EventEmitter<Blob>();

  isRecording = false;
  audioBlob: Blob | null = null;
  audioUrl: string | null = null;
  elapsed = 0;

  private mediaRecorder: MediaRecorder | null = null;
  private chunks: BlobPart[] = [];
  private timerInterval: any;

  async startRecording(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      this.mediaRecorder.ondataavailable = (e) => this.chunks.push(e.data);
      this.mediaRecorder.onstop = () => {
        this.audioBlob = new Blob(this.chunks, { type: 'audio/webm' });
        this.audioUrl = URL.createObjectURL(this.audioBlob);
        this.recordingReady.emit(this.audioBlob);
        stream.getTracks().forEach(t => t.stop());
      };
      this.mediaRecorder.start();
      this.isRecording = true;
      this.elapsed = 0;
      this.timerInterval = setInterval(() => this.elapsed++, 1000);
    } catch (err) {
      alert('لا يمكن الوصول إلى الميكروفون. تأكد من منح الصلاحية.');
    }
  }

  stopRecording(): void {
    this.mediaRecorder?.stop();
    this.isRecording = false;
    clearInterval(this.timerInterval);
  }

  reset(): void {
    this.audioBlob = null;
    this.audioUrl = null;
    this.elapsed = 0;
  }

  formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  ngOnDestroy(): void {
    clearInterval(this.timerInterval);
    if (this.mediaRecorder?.state === 'recording') this.mediaRecorder.stop();
  }
}
