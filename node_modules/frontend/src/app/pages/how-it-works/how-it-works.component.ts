import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-how-it-works-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container container">
      <div class="page-header">
        <h1 class="page-title">{{ t('howItWorks.title') }}</h1>
        <p class="page-subtitle">{{ t('howItWorks.subtitle') }}</p>
      </div>

      <div class="steps-grid">
        <div class="step-card card">
          <div class="step-badge">Step 1</div>
          <h3 class="step-title">{{ t('howItWorks.step1Title') }}</h3>
          <p class="step-desc">{{ t('howItWorks.step1Desc') }}</p>
        </div>

        <div class="step-card card">
          <div class="step-badge">Step 2</div>
          <h3 class="step-title">{{ t('howItWorks.step2Title') }}</h3>
          <p class="step-desc">{{ t('howItWorks.step2Desc') }}</p>
        </div>

        <div class="step-card card">
          <div class="step-badge">Step 3</div>
          <h3 class="step-title">{{ t('howItWorks.step3Title') }}</h3>
          <p class="step-desc">{{ t('howItWorks.step3Desc') }}</p>
        </div>

        <div class="step-card card">
          <div class="step-badge">Step 4</div>
          <h3 class="step-title">{{ t('howItWorks.step4Title') }}</h3>
          <p class="step-desc">{{ t('howItWorks.step4Desc') }}</p>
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
    .steps-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 28px;
    }
    .step-card {
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .step-badge {
      display: inline-block;
      width: fit-content;
      background: var(--primary-50);
      color: var(--primary-600);
      padding: 4px 12px;
      border-radius: var(--radius-pill);
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
    }
    .step-title {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .step-desc {
      font-size: 0.95rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    @media (max-width: 768px) {
      .steps-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class HowItWorksPageComponent {
  public translation = inject(TranslationService);

  public t(key: string): string {
    return this.translation.t(key);
  }
}
