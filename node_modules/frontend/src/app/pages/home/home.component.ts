import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslationService } from '../../services/translation.service';
import { WorkspaceComponent } from '../../components/workspace/workspace.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, WorkspaceComponent],
  template: `
    <div class="home-page">
      <!-- Ambient Glow Behind Hero -->
      <div class="ambient-glow glow-top"></div>

      <!-- Hero Section -->
      <section class="hero-section">
        <div class="container hero-container">
          <div class="hero-badge">
            <span class="pulsing-dot"></span>
            <span>{{ t('hero.badge') }}</span>
          </div>

          <h1 class="hero-title">
            Make Your Words <span class="text-gradient">Feel Human</span>
          </h1>

          <p class="hero-subtitle">
            {{ t('hero.subtitle') }}
          </p>

          <!-- Live Stats Strip -->
          <div class="hero-stats-strip">
            <div class="hero-stat-item">
              <span class="hero-stat-number">3</span>
              <span class="hero-stat-label">Languages (EN, SI, TA)</span>
            </div>
            <div class="hero-stat-sep"></div>
            <div class="hero-stat-item">
              <span class="hero-stat-number">100%</span>
              <span class="hero-stat-label">Free & Unrestricted</span>
            </div>
            <div class="hero-stat-sep"></div>
            <div class="hero-stat-item">
              <span class="hero-stat-number">0</span>
              <span class="hero-stat-label">Data Retention (Privacy)</span>
            </div>
            <div class="hero-stat-sep"></div>
            <div class="hero-stat-item">
              <span class="hero-stat-number">PDF & DOCX</span>
              <span class="hero-stat-label">Native File Extraction</span>
            </div>
          </div>

          <p class="hero-privacy-note">
            🛡️ {{ t('hero.privacyNotice') }}
          </p>
        </div>
      </section>

      <!-- Main Interactive Workspace -->
      <section class="workspace-section">
        <div class="container">
          <app-workspace [showModeSwitcher]="true" currentMode="humanizer"></app-workspace>
        </div>
      </section>

      <!-- How It Works 4-Step Interactive Stepper -->
      <section class="how-it-works-section">
        <div class="container">
          <div class="section-header text-center">
            <span class="section-tag">{{ t('howItWorks.title') }}</span>
            <h2 class="section-title">Transparent & Respectful Text Transformation</h2>
            <p class="section-subtitle">{{ t('howItWorks.subtitle') }}</p>
          </div>

          <div class="stepper-grid">
            <div class="step-card card">
              <span class="step-num">01</span>
              <div class="step-icon">📑</div>
              <h3 class="step-heading">{{ t('howItWorks.step1Title') }}</h3>
              <p class="step-body">{{ t('howItWorks.step1Desc') }}</p>
            </div>

            <div class="step-card card">
              <span class="step-num">02</span>
              <div class="step-icon">🔍</div>
              <h3 class="step-heading">{{ t('howItWorks.step2Title') }}</h3>
              <p class="step-body">{{ t('howItWorks.step2Desc') }}</p>
            </div>

            <div class="step-card card">
              <span class="step-num">03</span>
              <div class="step-icon">✨</div>
              <h3 class="step-heading">{{ t('howItWorks.step3Title') }}</h3>
              <p class="step-body">{{ t('howItWorks.step3Desc') }}</p>
            </div>

            <div class="step-card card">
              <span class="step-num">04</span>
              <div class="step-icon">📥</div>
              <h3 class="step-heading">{{ t('howItWorks.step4Title') }}</h3>
              <p class="step-body">{{ t('howItWorks.step4Desc') }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 6 Core Value Pillars Section -->
      <section class="pillars-section">
        <div class="container">
          <div class="section-header text-center">
            <span class="section-tag">Core Capabilities</span>
            <h2 class="section-title">Built for Real-World Multilingual Writing</h2>
          </div>

          <div class="pillars-grid">
            <div class="pillar-card card card-interactive">
              <div class="pillar-icon">🌐</div>
              <h3 class="pillar-title">Trilingual Native Equality</h3>
              <p class="pillar-desc">
                First-class support for English, Sinhala (සිංහල), and Tamil (தமிழ்). Complex Indic typography renders cleanly across UI, PDFs, and Word documents.
              </p>
            </div>

            <div class="pillar-card card card-interactive">
              <div class="pillar-icon">⚡</div>
              <h3 class="pillar-title">Smart Burstiness Engine</h3>
              <p class="pillar-desc">
                Restructures mechanical sentence uniformity, eliminates AI clichés, and injects human rhythmic variation without altering your core facts or citations.
              </p>
            </div>

            <div class="pillar-card card card-interactive">
              <div class="pillar-icon">🧠</div>
              <h3 class="pillar-title">Neural AI Integration</h3>
              <p class="pillar-desc">
                Connect directly to Google Gemini, Groq (Llama 3.3), OpenAI, or local Ollama. Bring your own free API key stored securely in your browser.
              </p>
            </div>

            <div class="pillar-card card card-interactive">
              <div class="pillar-icon">📑</div>
              <h3 class="pillar-title">PDFBox & POI Processing</h3>
              <p class="pillar-desc">
                Upload real PDF, Microsoft Word (.docx), and TXT documents up to 10 MB. Extract text in-memory and download formatted documents with embedded Unicode fonts.
              </p>
            </div>

            <div class="pillar-card card card-interactive">
              <div class="pillar-icon">🛡️</div>
              <h3 class="pillar-title">Zero-Account Privacy</h3>
              <p class="pillar-desc">
                No sign-up, no passwords, no trackers, and no document storage. Text is processed in temporary memory and never used to train machine learning models.
              </p>
            </div>

            <div class="pillar-card card card-interactive">
              <div class="pillar-icon">🔍</div>
              <h3 class="pillar-title">Transparent Heuristic AI Check</h3>
              <p class="pillar-desc">
                Clear writing-pattern analysis that measures burstiness, sentence length coefficient of variation, and vocabulary diversity with an explicit 'Uncertain' range.
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Interactive FAQ Accordion Section -->
      <section class="faq-section">
        <div class="container">
          <div class="section-header text-center">
            <span class="section-tag">{{ t('faq.title') }}</span>
            <h2 class="section-title">Answers to Common Questions</h2>
            <p class="section-subtitle">{{ t('faq.subtitle') }}</p>
          </div>

          <div class="faq-accordion-container">
            <div
              *ngFor="let item of faqList; let i = index"
              class="faq-item card"
              [class.open]="openFaqIndex === i"
              (click)="toggleFaq(i)">
              <div class="faq-question">
                <span class="faq-q-text">{{ t(item.q) }}</span>
                <span class="faq-toggle-icon">{{ openFaqIndex === i ? '−' : '+' }}</span>
              </div>
              <div class="faq-answer" *ngIf="openFaqIndex === i">
                <p>{{ t(item.a) }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-page {
      display: flex;
      flex-direction: column;
      gap: 50px;
      position: relative;
      overflow-x: hidden;
    }
    .ambient-glow {
      position: absolute;
      width: 600px;
      height: 600px;
      border-radius: 50%;
      background: var(--gradient-glow);
      filter: blur(80px);
      pointer-events: none;
      z-index: 0;
    }
    .glow-top {
      top: -100px;
      left: 50%;
      transform: translateX(-50%);
    }

    /* Hero Section */
    .hero-section {
      padding: 60px 0 20px;
      text-align: center;
      position: relative;
      z-index: 1;
    }
    .hero-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      max-width: 860px;
    }
    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: var(--bg-surface-elevated);
      border: 1px solid var(--border-color);
      padding: 6px 18px;
      border-radius: var(--radius-pill);
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--primary-600);
      box-shadow: var(--shadow-sm);
    }
    .pulsing-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #22c55e;
      box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
      animation: pulseGreen 2s infinite;
    }
    @keyframes pulseGreen {
      0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
      70% { transform: scale(1); box-shadow: 0 0 0 8px rgba(34, 197, 94, 0); }
      100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
    }
    .hero-title {
      font-size: 3.4rem;
      font-weight: 800;
      letter-spacing: -0.035em;
      line-height: 1.15;
      color: var(--text-primary);
    }
    .hero-subtitle {
      font-size: 1.18rem;
      color: var(--text-secondary);
      line-height: 1.6;
      max-width: 680px;
    }

    /* Hero Stats Strip */
    .hero-stats-strip {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 24px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-pill);
      padding: 10px 28px;
      box-shadow: var(--shadow-sm);
      margin-top: 6px;
      flex-wrap: wrap;
    }
    .hero-stat-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .hero-stat-number {
      font-size: 1.15rem;
      font-weight: 800;
      color: var(--primary-600);
      line-height: 1;
    }
    .hero-stat-label {
      font-size: 0.75rem;
      color: var(--text-muted);
      font-weight: 600;
    }
    .hero-stat-sep {
      width: 1px;
      height: 24px;
      background: var(--border-color);
    }
    .hero-privacy-note {
      font-size: 0.86rem;
      color: var(--text-muted);
      font-weight: 500;
    }

    /* Workspace Section */
    .workspace-section {
      padding: 10px 0;
      position: relative;
      z-index: 1;
    }

    /* Section Headers */
    .section-header {
      margin-bottom: 36px;
    }
    .section-tag {
      display: inline-block;
      font-size: 0.82rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--primary-600);
      background: var(--primary-50);
      padding: 4px 12px;
      border-radius: var(--radius-pill);
      margin-bottom: 10px;
    }
    .section-title {
      font-size: 2.2rem;
      font-weight: 800;
      color: var(--text-primary);
      letter-spacing: -0.02em;
      line-height: 1.25;
      margin-bottom: 8px;
    }
    .section-subtitle {
      font-size: 1.05rem;
      color: var(--text-secondary);
      max-width: 620px;
      margin: 0 auto;
    }

    /* Stepper Grid */
    .how-it-works-section {
      padding: 40px 0;
    }
    .stepper-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }
    .step-card {
      padding: 24px;
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .step-num {
      position: absolute;
      top: 14px;
      right: 18px;
      font-size: 1.6rem;
      font-weight: 800;
      color: var(--border-color);
      font-family: var(--font-mono);
    }
    .step-icon {
      font-size: 2rem;
    }
    .step-heading {
      font-size: 1.05rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-top: 4px;
    }
    .step-body {
      font-size: 0.88rem;
      color: var(--text-secondary);
      line-height: 1.55;
    }

    /* Value Pillars Grid */
    .pillars-section {
      padding: 40px 0;
    }
    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 24px;
    }
    .pillar-card {
      padding: 28px;
      text-align: left;
    }
    .pillar-icon {
      font-size: 2.2rem;
      margin-bottom: 14px;
    }
    .pillar-title {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 10px;
    }
    .pillar-desc {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    /* FAQ Section */
    .faq-section {
      padding: 40px 0 60px;
    }
    .faq-accordion-container {
      max-width: 820px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .faq-item {
      padding: 18px 22px;
      cursor: pointer;
      user-select: none;
      transition: all var(--transition-fast);
    }
    .faq-item:hover {
      border-color: var(--primary-500);
    }
    .faq-question {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .faq-q-text {
      font-size: 1.02rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .faq-toggle-icon {
      font-size: 1.4rem;
      font-weight: 700;
      color: var(--primary-600);
      line-height: 1;
    }
    .faq-answer {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--border-color);
      font-size: 0.92rem;
      color: var(--text-secondary);
      line-height: 1.65;
    }

    @media (max-width: 992px) {
      .stepper-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .pillars-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .hero-title {
        font-size: 2.6rem;
      }
    }

    @media (max-width: 640px) {
      .stepper-grid, .pillars-grid {
        grid-template-columns: 1fr;
      }
      .hero-title {
        font-size: 2.1rem;
      }
      .hero-stats-strip {
        border-radius: var(--radius-lg);
        gap: 14px;
      }
      .hero-stat-sep {
        display: none;
      }
    }
  `]
})
export class HomeComponent {
  public translation = inject(TranslationService);

  public openFaqIndex: number | null = 0;

  public faqList = [
    { q: 'faq.q1', a: 'faq.a1' },
    { q: 'faq.q2', a: 'faq.a2' },
    { q: 'faq.q3', a: 'faq.a3' },
    { q: 'faq.q4', a: 'faq.a4' },
    { q: 'faq.q5', a: 'faq.a5' },
    { q: 'faq.q6', a: 'faq.a6' },
    { q: 'faq.q8', a: 'faq.a8' }
  ];

  public t(key: string): string {
    return this.translation.t(key);
  }

  public toggleFaq(index: number): void {
    this.openFaqIndex = this.openFaqIndex === index ? null : index;
  }
}
