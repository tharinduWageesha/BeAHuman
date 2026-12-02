import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container container">
      <div class="page-header">
        <h1 class="page-title">{{ t('about.title') }}</h1>
        <p class="page-subtitle">{{ t('about.subtitle') }}</p>
      </div>

      <div class="about-sections">
        <div class="about-card card">
          <h2 class="card-title">🎯 {{ t('about.missionTitle') }}</h2>
          <p class="card-desc">{{ t('about.missionDesc') }}</p>
        </div>

        <div class="about-card card">
          <h2 class="card-title">🔒 {{ t('about.privacyPledgeTitle') }}</h2>
          <p class="card-desc">{{ t('about.privacyPledgeDesc') }}</p>
        </div>

        <div class="about-card card">
          <h2 class="card-title">💡 {{ t('about.ethicalTitle') }}</h2>
          <p class="card-desc">{{ t('about.ethicalDesc') }}</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container {
      padding: 50px 20px;
    }
    .page-header {
      text-align: center;
      max-width: 750px;
      margin: 0 auto 50px;
    }
    .page-title {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    .page-subtitle {
      font-size: 1.1rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }
    .about-sections {
      display: flex;
      flex-direction: column;
      gap: 24px;
      max-width: 860px;
      margin: 0 auto;
    }
    .about-card {
      padding: 36px;
    }
    .card-title {
      font-size: 1.35rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 14px;
    }
    .card-desc {
      font-size: 1rem;
      color: var(--text-secondary);
      line-height: 1.7;
    }
  `]
})
export class AboutPageComponent {
  public translation = inject(TranslationService);

  public t(key: string): string {
    return this.translation.t(key);
  }
}
