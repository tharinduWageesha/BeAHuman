import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslationService } from '../../services/translation.service';
import { WorkspaceComponent } from '../../components/workspace/workspace.component';

@Component({
  selector: 'app-detector-page',
  standalone: true,
  imports: [CommonModule, WorkspaceComponent],
  template: `
    <div class="page-container container">
      <div class="page-header">
        <h1 class="page-title">{{ t('detector.title') }}</h1>
        <p class="page-subtitle">
          Examine writing patterns, structural burstiness, and sentence variation in English, Sinhala, and Tamil texts or uploaded documents.
        </p>
      </div>

      <app-workspace [showModeSwitcher]="false" currentMode="detector"></app-workspace>
    </div>
  `,
  styles: [`
    .page-container {
      padding: 40px 20px;
    }
    .page-header {
      text-align: center;
      max-width: 750px;
      margin: 0 auto 36px;
    }
    .page-title {
      font-size: 2.5rem;
      font-weight: 800;
      color: var(--text-primary);
      margin-bottom: 12px;
    }
    .page-subtitle {
      font-size: 1.05rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }
  `]
})
export class DetectorPageComponent {
  public translation = inject(TranslationService);

  public t(key: string): string {
    return this.translation.t(key);
  }
}
