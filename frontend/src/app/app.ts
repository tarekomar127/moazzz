import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from './core/services/language.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TranslateModule],
  template: `<router-outlet />`,
  styleUrl: './app.scss',
})
export class App implements OnInit {
  constructor(private languageService: LanguageService) {}

  ngOnInit(): void {
    // Language service initializes on construction (applies stored lang)
  }
}
