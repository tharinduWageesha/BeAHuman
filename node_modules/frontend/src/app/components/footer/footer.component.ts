import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslationService } from '../../services/translation.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <footer class="footer">
      <div class="footer-container">
        <!-- Brand Info -->
        <div class="footer-brand">
          <div class="brand-logo">
            <img src="assets/logo.png" alt="BeAHuman Logo" class="footer-logo-img" />
          </div>
          <p class="brand-tagline">{{ t('brand.tagline') }}</p>
          <p class="brand-desc">{{ t('brand.description') }}</p>
          <div class="footer-badge">
            <span>🛡️</span>
            <span>{{ t('hero.badge') }}</span>
          </div>
        </div>

        <!-- Links Navigation -->
        <div class="footer-links-group">
          <h4 class="group-title">{{ t('nav.home') }} & Features</h4>
          <a routerLink="/" class="footer-link">{{ t('nav.home') }}</a>
          <a routerLink="/detector" class="footer-link">{{ t('nav.detector') }}</a>
          <a routerLink="/humanizer" class="footer-link">{{ t('nav.humanizer') }}</a>
          <a routerLink="/how-it-works" class="footer-link">{{ t('nav.howItWorks') }}</a>
        </div>

        <div class="footer-links-group">
          <h4 class="group-title">Information & Privacy</h4>
          <a routerLink="/about" class="footer-link">{{ t('nav.about') }}</a>
          <a routerLink="/privacy" class="footer-link">{{ t('nav.privacy') }}</a>
          <a routerLink="/faq" class="footer-link">{{ t('nav.faq') }}</a>
        </div>

        <!-- Languages Supported -->
        <div class="footer-links-group">
          <h4 class="group-title">{{ t('nav.language') }}</h4>
          <button (click)="translation.setLanguage('en')" class="footer-lang-btn" [class.active]="translation.currentLang() === 'en'">
            English (English)
          </button>
          <button (click)="translation.setLanguage('si')" class="footer-lang-btn" [class.active]="translation.currentLang() === 'si'">
            සිංහල (Sinhala)
          </button>
          <button (click)="translation.setLanguage('ta')" class="footer-lang-btn" [class.active]="translation.currentLang() === 'ta'">
            தமிழ் (Tamil)
          </button>
        </div>
      </div>

      <div class="footer-bottom">
        <p>&copy; {{ currentYear }} BeAHuman. {{ t('footer.rights') }} {{ t('footer.tagline') }}</p>
      </div>
    </footer>
  `,
  styles: [`
    .footer {
      background: var(--bg-surface);
      border-top: 1px solid var(--border-color);
      margin-top: 80px;
      padding: 60px 0 30px;
      transition: all var(--transition-normal);
    }
    .footer-container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr;
      gap: 40px;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      margin-bottom: 12px;
    }
    .footer-logo-img {
      height: 38px;
      max-height: 42px;
      width: auto;
      object-fit: contain;
      display: block;
    }
    .brand-tagline {
      font-weight: 600;
      color: var(--primary-600);
      margin-bottom: 8px;
    }
    .brand-desc {
      font-size: 0.88rem;
      color: var(--text-secondary);
      line-height: 1.6;
      max-width: 360px;
      margin-bottom: 18px;
    }
    .footer-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      padding: 6px 14px;
      border-radius: var(--radius-pill);
      font-size: 0.78rem;
      color: var(--text-secondary);
    }
    .group-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-primary);
      margin-bottom: 16px;
    }
    .footer-links-group {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .footer-link {
      text-decoration: none;
      font-size: 0.88rem;
      color: var(--text-secondary);
      transition: color var(--transition-fast);
    }
    .footer-link:hover {
      color: var(--primary-600);
    }
    .footer-lang-btn {
      background: transparent;
      border: none;
      text-align: left;
      font-family: inherit;
      font-size: 0.88rem;
      color: var(--text-secondary);
      cursor: pointer;
      padding: 4px 0;
      transition: color var(--transition-fast);
    }
    .footer-lang-btn:hover, .footer-lang-btn.active {
      color: var(--primary-600);
      font-weight: 600;
    }
    .footer-bottom {
      max-width: 1200px;
      margin: 40px auto 0;
      padding: 24px 24px 0;
      border-top: 1px solid var(--border-color);
      text-align: center;
      font-size: 0.82rem;
      color: var(--text-muted);
    }

    @media (max-width: 900px) {
      .footer-container {
        grid-template-columns: 1fr 1fr;
      }
    }
    @media (max-width: 600px) {
      .footer-container {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class FooterComponent {
  public translation = inject(TranslationService);
  public currentYear = new Date().getFullYear();

  public t(key: string): string {
    return this.translation.t(key);
  }
}
