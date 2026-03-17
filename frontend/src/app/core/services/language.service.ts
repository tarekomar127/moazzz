import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';

export type Lang = 'ar' | 'en';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private langSubject = new BehaviorSubject<Lang>(this.getStoredLang());
  currentLang$ = this.langSubject.asObservable();

  constructor(private translate: TranslateService) {
    this.translate.addLangs(['ar', 'en']);
    this.translate.setDefaultLang('ar');
    this.applyLang(this.langSubject.value);
  }

  get currentLang(): Lang {
    return this.langSubject.value;
  }

  switchLang(lang: Lang): void {
    localStorage.setItem('lang', lang);
    this.langSubject.next(lang);
    this.applyLang(lang);
  }

  private applyLang(lang: Lang): void {
    this.translate.use(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.classList.toggle('rtl', lang === 'ar');
    document.body.classList.toggle('ltr', lang === 'en');
  }

  private getStoredLang(): Lang {
    const stored = localStorage.getItem('lang') as Lang;
    return stored && ['ar', 'en'].includes(stored) ? stored : 'ar';
  }
}
