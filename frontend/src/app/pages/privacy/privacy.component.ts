import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-privacy-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container container">
      <div class="page-header">
        <h1 class="page-title">{{ t('privacy.title') }}</h1>
        <p class="page-subtitle">{{ t('privacy.subtitle') }}</p>
      </div>

      <div class="privacy-grid">
        <div class="privacy-card card">
          <div class="privacy-icon">👤</div>
          <h3 class="card-title">{{ t('privacy.section1Title') }}</h3>
          <p class="card-desc">{{ t('privacy.section1Desc') }}</p>
        </div>

        <div class="privacy-card card">
          <div class="privacy-icon">⚡</div>
          <h3 class="card-title">{{ t('privacy.section2Title') }}</h3>
          <p class="card-desc">{{ t('privacy.section2Desc') }}</p>
        </div>

        <div class="privacy-card card">
          <div class="privacy-icon">🚫</div>
          <h3 class="card-title">{{ t('privacy.section3Title') }}</h3>
          <p class="card-desc">{{ t('privacy.section3Desc') }}</p>
        </div>

        <div class="privacy-card card">
          <div class="privacy-icon">🔐</div>
          <h3 class="card-title">{{ t('privacy.section4Title') }}</h3>
          <p class="card-desc">{{ t('privacy.section4Desc') }}</p>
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
    .privacy-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 28px;
      max-width: 900px;
      margin: 0 auto;
    }
    .privacy-card {
      padding: 32px;
    }
    .privacy-icon {
      font-size: 2.2rem;
      margin-bottom: 14px;
    }
    .card-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 10px;
    }
    .card-desc {
      font-size: 0.95rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    @media (max-width: 768px) {
      .privacy-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PrivacyPageComponent {
  public translation = inject(TranslationService);

  public t(key: string): string {
    return this.translation.t(key);
  }
}
