import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../../../core/services/api.service';
import { AuthService } from '../../../../core/services/auth.service';
import { AudioRecorderComponent } from '../../../../shared/components/audio-recorder/audio-recorder.component';
import { SURAHS } from '../surah-data';

@Component({
  selector: 'app-recitation-upload',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AudioRecorderComponent],
  template: `
    <div class="upload-page">
      <div class="page-header">
        <h1>رفع تسميع جديد</h1>
        <p>سجّل أو ارفع تلاوتك ليتم مراجعتها من قبل المعلم</p>
      </div>

      <div class="upload-card">
        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <!-- Surah & Ayah Selection -->
          <div class="form-section">
            <h3>📖 تحديد الجزء المحفوظ</h3>
            <div class="form-grid">
              <div class="form-group">
                <label>السورة</label>
                <select class="form-control" formControlName="surah" (change)="onSurahChange()">
                  <option value="">اختر السورة</option>
                  <option *ngFor="let s of surahs" [value]="s[0]">{{ s[0] }}. {{ s[1] }}</option>
                </select>
              </div>
              <div class="form-group">
                <label>من الآية</label>
                <input type="number" class="form-control" formControlName="fromAyah" min="1" [max]="maxAyah" />
              </div>
              <div class="form-group">
                <label>إلى الآية</label>
                <input type="number" class="form-control" formControlName="toAyah" min="1" [max]="maxAyah" />
              </div>
            </div>
          </div>

          <!-- Audio Input Method -->
          <div class="form-section">
            <h3>🎵 الملف الصوتي</h3>
            <div class="tabs">
              <button type="button" class="tab-btn" [class.active]="activeTab === 'upload'" (click)="activeTab = 'upload'">
                📤 رفع ملف
              </button>
              <button type="button" class="tab-btn" [class.active]="activeTab === 'record'" (click)="activeTab = 'record'">
                🎙️ تسجيل مباشر
              </button>
            </div>

            <div *ngIf="activeTab === 'upload'" class="tab-panel">
              <div class="file-drop" (click)="fileInput.click()" [class.has-file]="selectedFile">
                <input #fileInput type="file" accept="audio/*" (change)="onFileSelected($event)" hidden />
                <div *ngIf="!selectedFile">
                  <div class="drop-icon">📁</div>
                  <div>اضغط لاختيار ملف صوتي</div>
                  <div class="drop-hint">MP3, WAV, OGG, WebM — حتى 50 ميجابايت</div>
                </div>
                <div *ngIf="selectedFile">
                  <div class="drop-icon">✅</div>
                  <div>{{ selectedFile.name }}</div>
                  <div class="drop-hint">{{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB</div>
                </div>
              </div>
            </div>

            <div *ngIf="activeTab === 'record'" class="tab-panel">
              <app-audio-recorder (recordingReady)="onRecordingReady($event)" />
            </div>
          </div>

          <div class="alert alert-error" *ngIf="errorMessage">{{ errorMessage }}</div>
          <div class="alert alert-success" *ngIf="successMessage">{{ successMessage }}</div>

          <button type="submit" class="btn-primary" [disabled]="loading || form.invalid || (!selectedFile && !recordedBlob)">
            {{ loading ? 'جاري الرفع...' : '✅ رفع التسميع' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .upload-page { max-width: 700px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { font-size: 1.6rem; font-weight: 700; color: var(--color-primary); margin: 0 0 6px; }
    .page-header p { color: #6c757d; margin: 0; }
    .upload-card { background: white; border-radius: 16px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .form-section { margin-bottom: 28px; }
    .form-section h3 { font-size: 1rem; font-weight: 700; color: #333; margin: 0 0 16px; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-weight: 600; font-size: 0.875rem; }
    .form-control {
      padding: 10px 13px; border: 1.5px solid #dee2e6;
      border-radius: 9px; font-size: 0.9rem; outline: none;
    }
    .form-control:focus { border-color: var(--color-primary); }
    .tabs { display: flex; gap: 8px; margin-bottom: 16px; }
    .tab-btn {
      padding: 9px 20px; border: 2px solid #dee2e6; border-radius: 8px;
      background: transparent; cursor: pointer; font-size: 0.9rem; font-weight: 600;
    }
    .tab-btn.active { border-color: var(--color-primary); background: var(--color-primary); color: white; }
    .file-drop {
      border: 2px dashed #dee2e6; border-radius: 12px; padding: 40px;
      text-align: center; cursor: pointer; transition: border-color 0.2s;
      color: #6c757d;
    }
    .file-drop:hover, .file-drop.has-file { border-color: var(--color-primary); }
    .drop-icon { font-size: 2.5rem; margin-bottom: 10px; }
    .drop-hint { font-size: 0.8rem; margin-top: 6px; opacity: 0.7; }
    .btn-primary {
      background: linear-gradient(135deg, var(--color-primary), var(--color-secondary));
      color: white; border: none; padding: 13px 28px;
      border-radius: 10px; font-size: 1rem; font-weight: 700; cursor: pointer;
      width: 100%; transition: opacity 0.2s;
    }
    .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
    .alert-error { background: #f8d7da; color: #842029; border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 0.9rem; }
    .alert-success { background: #d4edda; color: #155724; border-radius: 8px; padding: 12px; margin-bottom: 16px; font-size: 0.9rem; }
  `],
})
export class RecitationUploadComponent implements OnInit {
  form: FormGroup;
  surahs = SURAHS;
  maxAyah = 286;
  selectedFile: File | null = null;
  recordedBlob: Blob | null = null;
  activeTab: 'upload' | 'record' = 'upload';
  loading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private api: ApiService,
    private authService: AuthService,
    private router: Router,
  ) {
    this.form = this.fb.group({
      surah: ['', Validators.required],
      fromAyah: [1, [Validators.required, Validators.min(1)]],
      toAyah: [1, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {}

  onSurahChange(): void {
    const surahNum = parseInt(this.form.get('surah')?.value);
    const surah = this.surahs.find(s => s[0] === surahNum);
    this.maxAyah = surah ? surah[3] : 286;
  }

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0] || null;
  }

  onRecordingReady(blob: Blob): void {
    this.recordedBlob = blob;
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    const audioSource = this.activeTab === 'upload' ? this.selectedFile : this.recordedBlob;
    if (!audioSource) { this.errorMessage = 'يرجى اختيار أو تسجيل ملف صوتي'; return; }

    this.loading = true;
    this.errorMessage = '';

    const formData = new FormData();
    formData.append('surah', this.form.value.surah);
    formData.append('fromAyah', this.form.value.fromAyah);
    formData.append('toAyah', this.form.value.toAyah);
    if (this.activeTab === 'upload' && this.selectedFile) {
      formData.append('audio', this.selectedFile);
    } else if (this.recordedBlob) {
      formData.append('audio', this.recordedBlob, 'recording.webm');
    }

    this.api.postFormData<any>('recitations', formData).subscribe({
      next: (res) => {
        if (res.success) {
          this.successMessage = 'تم رفع التسميع بنجاح! سيتم مراجعته من المعلم قريباً.';
          setTimeout(() => this.router.navigate(['/student/recitations']), 2000);
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'حدث خطأ أثناء الرفع';
      },
      complete: () => { this.loading = false; },
    });
  }
}
