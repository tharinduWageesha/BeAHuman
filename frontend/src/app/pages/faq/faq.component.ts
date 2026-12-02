import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../services/translation.service';

interface FaqItem {
  qKey: string;
  aKey: string;
  isOpen: boolean;
}

@Component({
  selector: 'app-faq-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-container container">
      <div class="page-header">
        <h1 class="page-title">{{ t('faq.title') }}</h1>
        <p class="page-subtitle">{{ t('faq.subtitle') }}</p>
      </div>

      <div class="faq-list">
        <div
          *ngFor="let item of faqItems; let i = index"
          class="faq-card card"
          [class.open]="item.isOpen"
          (click)="toggleFaq(i)">
          <div class="faq-question-row">
            <h3 class="faq-question">{{ t(item.qKey) }}</h3>
            <span class="faq-toggle-icon">{{ item.isOpen ? '−' : '+' }}</span>
          </div>
          <p class="faq-answer" *ngIf="item.isOpen">
            {{ t(item.aKey) }}
          </p>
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
    .faq-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 860px;
      margin: 0 auto;
    }
    .faq-card {
      padding: 22px 28px;
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .faq-card:hover {
      border-color: var(--primary-500);
    }
    .faq-question-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .faq-question {
      font-size: 1.08rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .faq-toggle-icon {
      font-size: 1.4rem;
      font-weight: 600;
      color: var(--primary-600);
    }
    .faq-answer {
      margin-top: 14px;
      padding-top: 14px;
      border-top: 1px solid var(--border-color);
      font-size: 0.95rem;
      color: var(--text-secondary);
      line-height: 1.7;
      animation: fadeIn 200ms ease;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(-4px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class FaqPageComponent {
  public translation = inject(TranslationService);

  public faqItems: FaqItem[] = [
    { qKey: 'faq.q1', aKey: 'faq.a1', isOpen: true },
    { qKey: 'faq.q2', aKey: 'faq.a2', isOpen: false },
    { qKey: 'faq.q3', aKey: 'faq.a3', isOpen: false },
    { qKey: 'faq.q4', aKey: 'faq.a4', isOpen: false },
    { qKey: 'faq.q5', aKey: 'faq.a5', isOpen: false },
    { qKey: 'faq.q6', aKey: 'faq.a6', isOpen: false },
    { qKey: 'faq.q7', aKey: 'faq.a7', isOpen: false },
    { qKey: 'faq.q8', aKey: 'faq.a8', isOpen: false },
    { qKey: 'faq.q9', aKey: 'faq.a9', isOpen: false }
  ];

  public t(key: string): string {
    return this.translation.t(key);
  }

  public toggleFaq(index: number): void {
    this.faqItems[index].isOpen = !this.faqItems[index].isOpen;
  }
}
