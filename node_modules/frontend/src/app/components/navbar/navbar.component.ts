import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TranslationService, LanguageCode } from '../../services/translation.service';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="nav-container">
        <!-- Logo -->
        <a routerLink="/" class="nav-logo" (click)="closeMobileMenu()" title="BeAHuman — Free Multilingual AI Detector & Humanizer">
          <img src="assets/logo.png" alt="BeAHuman Logo" class="site-logo-img" />
        </a>

        <!-- Desktop Navigation Links -->
        <div class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="nav-link">
            {{ t('nav.home') }}
          </a>
          <a routerLink="/detector" routerLinkActive="active" class="nav-link">
            {{ t('nav.detector') }}
          </a>
          <a routerLink="/humanizer" routerLinkActive="active" class="nav-link">
            {{ t('nav.humanizer') }}
          </a>
          <a routerLink="/how-it-works" routerLinkActive="active" class="nav-link">
            {{ t('nav.howItWorks') }}
          </a>
          <a routerLink="/about" routerLinkActive="active" class="nav-link">
            {{ t('nav.about') }}
          </a>
          <a routerLink="/faq" routerLinkActive="active" class="nav-link">
            {{ t('nav.faq') }}
          </a>
        </div>

        <!-- Controls: Language Selector & Theme Toggle -->
        <div class="nav-actions">
          <!-- Language Selector Dropdown -->
          <div class="lang-selector">
            <button class="lang-btn" (click)="toggleLangDropdown()" [attr.aria-expanded]="isLangOpen">
              <span class="lang-icon">🌐</span>
              <span class="lang-current">{{ getActiveLangLabel() }}</span>
              <span class="arrow-icon">▾</span>
            </button>
            <div class="lang-menu" *ngIf="isLangOpen">
              <button
                *ngFor="let lang of translation.languages"
                class="lang-item"
                [class.active]="translation.currentLang() === lang.code"
                (click)="selectLanguage(lang.code)">
                <span class="lang-name">{{ lang.nativeLabel }}</span>
                <span class="lang-code-tag">({{ lang.code.toUpperCase() }})</span>
              </button>
            </div>
          </div>

          <!-- Theme Toggle -->
          <button class="theme-toggle-btn" (click)="theme.toggleTheme()" [title]="theme.isDarkMode() ? t('nav.themeLight') : t('nav.themeDark')">
            <span *ngIf="!theme.isDarkMode()">🌙</span>
            <span *ngIf="theme.isDarkMode()">☀️</span>
          </button>

          <!-- Mobile Hamburger -->
          <button class="mobile-toggle" (click)="toggleMobileMenu()" aria-label="Toggle navigation">
            <span class="bar" [class.open]="isMobileMenuOpen"></span>
            <span class="bar" [class.open]="isMobileMenuOpen"></span>
            <span class="bar" [class.open]="isMobileMenuOpen"></span>
          </button>
        </div>
      </div>

      <!-- Mobile Menu Dropdown -->
      <div class="mobile-menu" *ngIf="isMobileMenuOpen">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="mobile-link" (click)="closeMobileMenu()">
          {{ t('nav.home') }}
        </a>
        <a routerLink="/detector" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
          {{ t('nav.detector') }}
        </a>
        <a routerLink="/humanizer" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
          {{ t('nav.humanizer') }}
        </a>
        <a routerLink="/how-it-works" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
          {{ t('nav.howItWorks') }}
        </a>
        <a routerLink="/about" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
          {{ t('nav.about') }}
        </a>
        <a routerLink="/privacy" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
          {{ t('nav.privacy') }}
        </a>
        <a routerLink="/faq" routerLinkActive="active" class="mobile-link" (click)="closeMobileMenu()">
          {{ t('nav.faq') }}
        </a>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-color);
      backdrop-filter: blur(12px);
      transition: all var(--transition-normal);
    }
    .nav-container {
      max-width: 1200px;
      margin: 0 auto;
      height: 70px;
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .nav-logo {
      display: flex;
      align-items: center;
      text-decoration: none;
      transition: transform var(--transition-fast);
    }
    .nav-logo:hover {
      transform: scale(1.02);
    }
    .site-logo-img {
      height: 42px;
      max-height: 46px;
      width: auto;
      object-fit: contain;
      display: block;
      transition: filter var(--transition-normal);
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 22px;
    }
    .nav-link {
      text-decoration: none;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--text-secondary);
      transition: color var(--transition-fast);
      position: relative;
    }
    .nav-link:hover, .nav-link.active {
      color: var(--primary-600);
    }
    .nav-link.active::after {
      content: '';
      position: absolute;
      bottom: -6px;
      left: 0;
      width: 100%;
      height: 2px;
      background: var(--gradient-accent);
      border-radius: 2px;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .lang-selector {
      position: relative;
    }
    .lang-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-pill);
      padding: 6px 14px;
      color: var(--text-primary);
      font-size: 0.88rem;
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .lang-btn:hover {
      border-color: var(--primary-500);
    }
    .lang-menu {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      padding: 6px;
      min-width: 160px;
      display: flex;
      flex-direction: column;
      gap: 4px;
      z-index: 1010;
    }
    .lang-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 8px 12px;
      background: transparent;
      border: none;
      border-radius: var(--radius-sm);
      color: var(--text-primary);
      font-size: 0.88rem;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
      transition: background var(--transition-fast);
    }
    .lang-item:hover, .lang-item.active {
      background: var(--bg-surface-subtle);
      color: var(--primary-600);
    }
    .lang-code-tag {
      font-size: 0.75rem;
      color: var(--text-muted);
    }
    .theme-toggle-btn {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-pill);
      width: 38px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 1.1rem;
      transition: all var(--transition-fast);
    }
    .theme-toggle-btn:hover {
      border-color: var(--primary-500);
      transform: scale(1.05);
    }
    .mobile-toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 6px;
    }
    .bar {
      width: 22px;
      height: 2px;
      background: var(--text-primary);
      transition: all var(--transition-fast);
    }
    .mobile-menu {
      display: none;
      background: var(--bg-surface);
      border-top: 1px solid var(--border-color);
      padding: 16px 24px;
      flex-direction: column;
      gap: 12px;
    }
    .mobile-link {
      text-decoration: none;
      font-size: 1rem;
      font-weight: 500;
      color: var(--text-primary);
      padding: 8px 0;
    }
    .mobile-link.active {
      color: var(--primary-600);
      font-weight: 600;
    }

    @media (max-width: 860px) {
      .nav-links {
        display: none;
      }
      .mobile-toggle {
        display: flex;
      }
      .mobile-menu {
        display: flex;
      }
    }
  `]
})
export class NavbarComponent {
  public translation = inject(TranslationService);
  public theme = inject(ThemeService);

  public isLangOpen = false;
  public isMobileMenuOpen = false;

  public t(key: string): string {
    return this.translation.t(key);
  }

  public toggleLangDropdown(): void {
    this.isLangOpen = !this.isLangOpen;
  }

  public selectLanguage(code: LanguageCode): void {
    this.translation.setLanguage(code);
    this.isLangOpen = false;
  }

  public getActiveLangLabel(): string {
    const current = this.translation.currentLang();
    const opt = this.translation.languages.find(l => l.code === current);
    return opt ? opt.nativeLabel : 'Language';
  }

  public toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  public closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
    this.isLangOpen = false;
  }
}
