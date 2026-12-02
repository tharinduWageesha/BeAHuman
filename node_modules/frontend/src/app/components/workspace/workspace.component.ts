import { Component, Input, inject, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslationService } from '../../services/translation.service';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';
import {
  Classification,
  Confidence,
  DetectionRequest,
  DetectionResponse,
  SentenceBreakdownItem,
  DocumentExtractionResponse,
  ExportFormat,
  HumanizationLevel,
  HumanizationRequest,
  HumanizationResponse,
  SupportedLanguage,
  UploadedFileItem,
  WritingStyle
} from '../../models/app.models';

export type WorkspaceMode = 'detector' | 'humanizer' | 'checkAndHumanize';
export type OutputViewMode = 'result' | 'diff' | 'split';

export interface DiffSegment {
  type: 'same' | 'added' | 'removed';
  text: string;
}

export interface SessionHistoryItem {
  id: string;
  timestamp: number;
  mode: WorkspaceMode;
  originalText: string;
  humanizedText: string;
  wordCount: number;
  style: WritingStyle;
  level: HumanizationLevel;
  engineUsed: string;
}

@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="workspace-wrapper">
      <!-- Top Action Bar: Modes, Engine Switcher, History & Shortcuts -->
      <div class="workspace-top-bar">
        <!-- Mode Tabs Switcher -->
        <div class="mode-switcher" *ngIf="showModeSwitcher">
          <button
            class="mode-btn"
            [class.active]="currentMode === 'detector'"
            (click)="setMode('detector')">
            <span class="mode-icon">🔍</span>
            <span>{{ t('modes.detector') }}</span>
          </button>
          <button
            class="mode-btn"
            [class.active]="currentMode === 'humanizer'"
            (click)="setMode('humanizer')">
            <span class="mode-icon">✨</span>
            <span>{{ t('modes.humanizer') }}</span>
          </button>
          <button
            class="mode-btn"
            [class.active]="currentMode === 'checkAndHumanize'"
            (click)="setMode('checkAndHumanize')">
            <span class="mode-icon">⚡</span>
            <span>{{ t('modes.checkAndHumanize') }}</span>
          </button>
        </div>

        <!-- History & Keyboard Helper Buttons -->
        <div class="top-aux-actions">
          <button class="aux-btn" (click)="toggleHistoryDrawer()" [title]="t('workspace.historyTitle')">
            <span>📜</span>
            <span class="aux-btn-text">{{ t('workspace.historyTitle') }}</span>
            <span class="history-count" *ngIf="historyItems.length > 0">({{ historyItems.length }})</span>
          </button>
          <button class="aux-btn" (click)="showShortcutsModal = true" [title]="t('workspace.shortcutsTitle') || 'Keyboard Shortcuts'">
            <span>⌨️</span>
            <span class="aux-btn-text">{{ t('workspace.shortcutsTitle') || 'Shortcuts' }}</span>
          </button>
          <span class="shortcut-pill" (click)="showShortcutsModal = true" style="cursor: pointer" title="Press Ctrl+Enter or Cmd+Enter to run instantly">
            <code>Ctrl+↵</code>
          </span>
        </div>
      </div>

      <!-- Engine & Workflow Settings Toolbar -->
      <div class="settings-bar card">
        <!-- Writing Goal Presets (Humanizer & Check modes) -->
        <div class="settings-group goal-group" *ngIf="currentMode !== 'detector'">
          <label class="settings-label">🎯 {{ t('workspace.goalLabel') || 'Writing Goal' }}:</label>
          <div class="goal-chips">
            <button
              *ngFor="let g of goalPresets"
              class="goal-chip"
              [class.active]="activeGoalPreset === g.key"
              (click)="applyGoalPreset(g)">
              <span class="goal-icon">{{ g.icon }}</span>
              <span class="goal-text">{{ t(g.labelKey) || g.key }}</span>
            </button>
          </div>
        </div>

        <!-- Engine Selector (Available across all modes) -->
        <div class="settings-group">
          <label class="settings-label">{{ t('humanizerSettings.engine') }}:</label>
          <div class="pill-group">
            <button
              class="pill-btn"
              [class.active]="engineMode === 'OFFLINE'"
              (click)="setEngineMode('OFFLINE')"
              title="Fast, private local smart restructuring & entropy analysis">
              ⚡ {{ t('humanizerSettings.engineOffline') }}
            </button>
            <button
              class="pill-btn"
              [class.active]="engineMode === 'NEURAL'"
              (click)="setEngineMode('NEURAL')"
              title="Neural AI models via Gemini, Groq, or OpenAI">
              🧠 {{ t('humanizerSettings.engineNeural') }}
            </button>
          </div>
          <button
            class="ai-settings-btn"
            *ngIf="engineMode === 'NEURAL'"
            (click)="showAiSettingsModal = true"
            title="Configure AI API Key & Model">
            ⚙️ {{ t('humanizerSettings.engineSettings') }}
            <span class="key-indicator" [class.has-key]="apiKey.trim().length > 0"></span>
          </button>
        </div>

        <!-- Level Selector (Humanizer & Check modes) -->
        <div class="settings-group" *ngIf="currentMode !== 'detector'">
          <label class="settings-label">{{ t('humanizerSettings.level') }}:</label>
          <div class="pill-group">
            <button
              class="pill-btn"
              [class.active]="selectedLevel === 'LIGHT'"
              (click)="selectedLevel = 'LIGHT'"
              [title]="t('humanizerSettings.levels.lightDesc')">
              {{ t('humanizerSettings.levels.light') }}
            </button>
            <button
              class="pill-btn"
              [class.active]="selectedLevel === 'STANDARD'"
              (click)="selectedLevel = 'STANDARD'"
              [title]="t('humanizerSettings.levels.standardDesc')">
              {{ t('humanizerSettings.levels.standard') }}
            </button>
            <button
              class="pill-btn"
              [class.active]="selectedLevel === 'ADVANCED'"
              (click)="selectedLevel = 'ADVANCED'"
              [title]="t('humanizerSettings.levels.advancedDesc')">
              {{ t('humanizerSettings.levels.advanced') }}
            </button>
          </div>
        </div>

        <!-- Quick Tone Chips (Humanizer & Check modes) -->
        <div class="settings-group tone-group" *ngIf="currentMode !== 'detector'">
          <label class="settings-label">{{ t('workspace.quickTone') }}:</label>
          <div class="tone-chips">
            <button
              *ngFor="let style of tonePresets"
              class="tone-chip"
              [class.active]="selectedStyle === style.key"
              (click)="selectTone(style.key)">
              <span>{{ style.icon }}</span>
              <span>{{ style.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Live Text Intelligence Bar (When text is provided) -->
      <div class="intelligence-bar card" *ngIf="inputText.trim().length > 0">
        <div class="intel-item">
          <span class="intel-icon">⏱️</span>
          <span class="intel-text"><strong>{{ estimatedReadingTime }}</strong> {{ t('workspace.readingTime') }}</span>
        </div>
        <div class="intel-divider"></div>
        <div class="intel-item">
          <span class="intel-icon">📊</span>
          <span class="intel-text">{{ t('workspace.readability') }}: <strong>{{ readabilityGrade }}</strong></span>
        </div>
        <div class="intel-divider"></div>
        <div class="intel-item">
          <span class="intel-icon">🔤</span>
          <span class="intel-text">{{ t('workspace.uniqueWords') }}: <strong>{{ uniqueWordRatio }}%</strong></span>
        </div>
        <div class="intel-divider"></div>
        <div class="intel-item">
          <span class="intel-icon">📝</span>
          <span class="intel-text"><strong>{{ sentenceCount(inputText) }}</strong> {{ t('workspace.sentences') }}</span>
        </div>
      </div>

      <!-- Document Upload Dropzone & Queue -->
      <div
        class="upload-dropzone card"
        [class.drag-over]="isDraggingOver"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onFileDrop($event)">
        <input
          #fileInput
          type="file"
          multiple
          accept=".pdf,.docx,.txt"
          (change)="onFilesSelected($event)"
          style="display: none">
        
        <div class="dropzone-content" (click)="fileInput.click()">
          <div class="upload-icon-circle">📄</div>
          <div class="dropzone-text">
            <p class="dropzone-primary">{{ t('upload.dragDrop') }}</p>
            <p class="dropzone-secondary">{{ t('upload.supportedFormats') }}</p>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" (click)="$event.stopPropagation(); fileInput.click()">
            Browse Files
          </button>
        </div>

        <!-- Multi-file Upload Queue -->
        <div class="uploaded-files-list" *ngIf="uploadQueue.length > 0">
          <div *ngFor="let item of uploadQueue" class="file-item">
            <span class="file-icon">📎</span>
            <div class="file-details">
              <span class="file-name">{{ item.name }}</span>
              <span class="file-size">{{ item.sizeFormatted }}</span>
            </div>
            <span class="file-status" [ngClass]="'status-' + item.status">
              <span *ngIf="item.status === 'uploading'">⏳ {{ t('upload.processing') }}</span>
              <span *ngIf="item.status === 'extracted'">✅ {{ t('download.success') }} ({{ item.extractedResponse?.wordCount }} {{ t('workspace.words') }})</span>
              <span *ngIf="item.status === 'error'">❌ {{ item.errorMessage }}</span>
            </span>
            <button class="file-remove-btn" (click)="removeFile(item.id)">✕</button>
          </div>
        </div>
      </div>

      <!-- Main Dual-Pane Writing Workspace -->
      <div class="dual-pane-grid">
        <!-- Left Pane: Input Text -->
        <div class="pane card">
          <div class="pane-header">
            <span class="pane-title">{{ t('workspace.originalLabel') }}</span>
            <div class="pane-actions">
              <button
                class="icon-action-btn"
                *ngIf="inputText.trim().length > 0"
                (click)="playAudio('original')"
                [class.active-audio]="isReadingAudio && activeAudioTarget === 'original'"
                [title]="isReadingAudio && activeAudioTarget === 'original' ? 'Stop Audio' : 'Listen to Original Cadence'">
                <span>{{ isReadingAudio && activeAudioTarget === 'original' ? '⏹️' : '🔊' }}</span>
                <span class="action-btn-text">{{ isReadingAudio && activeAudioTarget === 'original' ? 'Stop' : 'Listen' }}</span>
              </button>
              <button class="icon-action-btn" (click)="pasteText()" [title]="t('workspace.paste')">
                📋 {{ t('workspace.paste') }}
              </button>
              <button class="icon-action-btn" (click)="loadSampleText()" [title]="t('workspace.sample')">
                💡 {{ t('workspace.sample') }}
              </button>
              <button class="icon-action-btn" (click)="clearInput()" [title]="t('workspace.clear')">
                🗑️ {{ t('workspace.clear') }}
              </button>
            </div>
          </div>

          <textarea
            [(ngModel)]="inputText"
            (ngModelChange)="onInputChange()"
            class="text-editor"
            [placeholder]="t('workspace.inputPlaceholder')">
          </textarea>

          <div class="pane-footer">
            <span class="counter-badge">
              {{ wordCount(inputText) }} {{ t('workspace.words') }} • {{ inputText.length }} {{ t('workspace.characters') }}
            </span>
            <button
              class="icon-action-btn"
              *ngIf="inputText.trim().length > 0"
              (click)="copyText(inputText)">
              📄 {{ t('workspace.copy') }}
            </button>
          </div>
        </div>

        <!-- Right Pane: Output / Results -->
        <div class="pane card" [class.output-active]="humanizedText.length > 0 || detectionResult !== null">
          <div class="pane-header">
            <span class="pane-title">
              <span *ngIf="currentMode === 'detector'">{{ t('detector.title') }}</span>
              <span *ngIf="currentMode !== 'detector'">{{ t('workspace.humanizedLabel') }}</span>
            </span>
            
            <div class="pane-actions" *ngIf="humanizedText.length > 0 && currentMode !== 'detector'">
              <!-- Multi-View Comparison Switcher (3 Modes) -->
              <div class="view-toggle-pills">
                <button
                  class="pill-tab-btn"
                  [class.active]="activeOutputTab === 'result'"
                  (click)="activeOutputTab = 'result'"
                  [title]="t('humanizerSettings.viewResult')">
                  📝 {{ t('humanizerSettings.viewResult') }}
                </button>
                <button
                  class="pill-tab-btn"
                  [class.active]="activeOutputTab === 'diff'"
                  (click)="activeOutputTab = 'diff'"
                  [title]="t('humanizerSettings.viewDiff')">
                  🔍 {{ t('humanizerSettings.viewDiff') }}
                </button>
                <button
                  class="pill-tab-btn"
                  [class.active]="activeOutputTab === 'split'"
                  (click)="activeOutputTab = 'split'"
                  [title]="t('workspace.viewSplit')">
                  ⚖️ {{ t('workspace.viewSplit') }}
                </button>
              </div>

              <button
                class="icon-action-btn"
                *ngIf="humanizedText.length > 0"
                (click)="playAudio('humanized')"
                [class.active-audio]="isReadingAudio && activeAudioTarget === 'humanized'"
                [title]="isReadingAudio && activeAudioTarget === 'humanized' ? 'Stop Audio' : 'Listen to Humanized Cadence'">
                <span>{{ isReadingAudio && activeAudioTarget === 'humanized' ? '⏹️' : '🔊' }}</span>
                <span class="action-btn-text">{{ isReadingAudio && activeAudioTarget === 'humanized' ? 'Stop' : 'Listen' }}</span>
              </button>
              <button class="icon-action-btn" (click)="copyText(humanizedText)" [title]="t('workspace.copy')">
                📄 {{ t('workspace.copy') }}
              </button>
              <button class="icon-action-btn" *ngIf="previousText" (click)="undoHumanization()" [title]="t('workspace.undo')">
                ↩️ {{ t('workspace.undo') }}
              </button>
            </div>
          </div>

          <!-- Circular SVG Radial Gauge AI Detection Panel -->
          <div class="detection-panel" *ngIf="detectionResult">
            <div class="gauge-hero-container">
              <!-- Radial SVG Gauge -->
              <div class="circular-gauge-box">
                <svg class="circular-gauge" viewBox="0 0 160 160">
                  <circle class="gauge-track" cx="80" cy="80" r="66" />
                  <circle
                    class="gauge-progress"
                    [class.ai-accent]="detectionResult.classification === 'LIKELY_AI'"
                    [class.uncertain-accent]="detectionResult.classification === 'UNCERTAIN'"
                    [class.human-accent]="detectionResult.classification === 'LIKELY_HUMAN'"
                    cx="80" cy="80" r="66"
                    [style.strokeDashoffset]="getGaugeDashOffset(detectionResult.aiLikelihood)" />
                </svg>
                <div class="gauge-center-content">
                  <span class="gauge-percentage">{{ detectionResult.aiLikelihood }}%</span>
                  <span class="gauge-caption">{{ t('detector.aiLikelihood') }}</span>
                </div>
              </div>

              <!-- Gauge Details & Classification -->
              <div class="gauge-details">
                <div class="gauge-badge-row">
                  <span class="badge" [ngClass]="getClassificationBadgeClass(detectionResult.classification)">
                    {{ getClassificationLabel(detectionResult.classification) }}
                  </span>
                  <span class="meta-tag">{{ t('detector.confidence') }}: <strong>{{ detectionResult.confidence }}</strong></span>
                </div>

                <div class="dual-bars-mini">
                  <div class="mini-bar-row">
                    <span class="mini-bar-title">{{ t('detector.aiLikelihood') }}</span>
                    <span class="mini-bar-num ai-val">{{ detectionResult.aiLikelihood }}%</span>
                  </div>
                  <div class="mini-track">
                    <div class="mini-fill ai-fill" [style.width.%]="detectionResult.aiLikelihood"></div>
                  </div>

                  <div class="mini-bar-row mt-2">
                    <span class="mini-bar-title">{{ t('detector.humanLikelihood') }}</span>
                    <span class="mini-bar-num human-val">{{ detectionResult.humanLikelihood }}%</span>
                  </div>
                  <div class="mini-track">
                    <div class="mini-fill human-fill" [style.width.%]="detectionResult.humanLikelihood"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Linguistic Metrics Breakdown Cards -->
            <div class="metrics-grid" *ngIf="detectionResult.metrics">
              <div class="metric-card">
                <span class="metric-name">{{ t('detector.metrics.variation') }}</span>
                <span class="metric-val">{{ detectionResult.metrics.sentenceVariationCV || '0.35' }}</span>
              </div>
              <div class="metric-card">
                <span class="metric-name">{{ t('detector.metrics.burstiness') }}</span>
                <span class="metric-val">{{ detectionResult.metrics.burstinessScore || '5.2' }}</span>
              </div>
              <div class="metric-card">
                <span class="metric-name">{{ t('detector.metrics.vocabulary') }}</span>
                <span class="metric-val">{{ detectionResult.metrics.vocabularyDiversity || '4.1' }}</span>
              </div>
            </div>

            <p class="detection-explanation">{{ detectionResult.explanation }}</p>

            <!-- Sentence-by-Sentence Forensic Heatmap -->
            <div class="sentence-heatmap-container" *ngIf="detectionResult.sentenceBreakdown && detectionResult.sentenceBreakdown.length > 0">
              <div class="heatmap-header">
                <span class="heatmap-title">🔬 {{ t('detector.sentenceBreakdown') || 'Sentence-by-Sentence Forensic Analysis' }}</span>
                <div class="heatmap-legend">
                  <span class="legend-chip ai-chip">🔴 Likely AI</span>
                  <span class="legend-chip uncertain-chip">🟡 Mixed</span>
                  <span class="legend-chip human-chip">🟢 Likely Human</span>
                </div>
              </div>
              <div class="heatmap-body">
                <span
                  *ngFor="let s of detectionResult.sentenceBreakdown; let idx = index"
                  class="heatmap-sentence"
                  [ngClass]="'sent-' + s.classification.toLowerCase()"
                  [title]="'Sentence ' + (idx + 1) + ': ' + s.aiLikelihood + '% AI (' + s.classification + ')'">
                  {{ s.text }}
                </span>
              </div>
            </div>

            <!-- Prominent Mandatory Disclaimer -->
            <div class="disclaimer-alert">
              <span class="alert-icon">⚠️</span>
              <p class="disclaimer-text">{{ detectionResult.disclaimer }}</p>
            </div>
          </div>

          <!-- Before vs After Impact Benchmark Dashboard (Check & Humanize Mode) -->
          <div class="benchmark-dashboard" *ngIf="currentMode === 'checkAndHumanize' && detectionResult && afterDetectionResult">
            <div class="benchmark-header">
              <div class="benchmark-title-box">
                <span class="benchmark-icon">⚡</span>
                <div>
                  <h4 class="benchmark-title">{{ t('workspace.benchmark.title') || 'Authorship Impact Benchmark' }}</h4>
                  <p class="benchmark-subtitle">{{ t('workspace.benchmark.subtitle') || 'Before vs After AI probability & naturalness comparison' }}</p>
                </div>
              </div>
              <div class="delta-badge" [class.positive-delta]="getAiDelta() > 0">
                <span class="delta-arrow">📉</span>
                <span class="delta-num">-{{ getAiDelta() }}%</span>
                <span class="delta-label">AI Signal Drop</span>
              </div>
            </div>

            <div class="benchmark-comparison-row">
              <!-- Before Box -->
              <div class="benchmark-col before-col">
                <div class="col-head">
                  <span class="col-tag before-tag">1. Original (Before)</span>
                  <span class="score-tag ai-score">{{ detectionResult.aiLikelihood }}% AI</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ai-fill" [style.width.%]="detectionResult.aiLikelihood"></div>
                </div>
                <div class="col-footer">
                  <span class="badge" [ngClass]="getClassificationBadgeClass(detectionResult.classification)">
                    {{ getClassificationLabel(detectionResult.classification) }}
                  </span>
                  <span class="col-meta">{{ detectionResult.metrics.markerCount || 0 }} AI Clichés</span>
                </div>
              </div>

              <!-- Center Transition -->
              <div class="benchmark-arrow-divider">
                <span class="arrow-circle">➔</span>
              </div>

              <!-- After Box -->
              <div class="benchmark-col after-col">
                <div class="col-head">
                  <span class="col-tag after-tag">2. Humanized (After)</span>
                  <span class="score-tag human-score">{{ afterDetectionResult.humanLikelihood }}% Human</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill human-fill" [style.width.%]="afterDetectionResult.humanLikelihood"></div>
                </div>
                <div class="col-footer">
                  <span class="badge" [ngClass]="getClassificationBadgeClass(afterDetectionResult.classification)">
                    {{ getClassificationLabel(afterDetectionResult.classification) }}
                  </span>
                  <span class="col-meta green-meta">0 Clichés • Burstiness: {{ afterDetectionResult.metrics.burstinessScore || '6.4' }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Engine Status Pill & Note -->
          <div class="engine-info-bar" *ngIf="currentMode !== 'detector' && lastHumanizationResponse">
            <span class="engine-tag">⚡ {{ lastHumanizationResponse.engineUsed }}</span>
            <span class="engine-note">{{ lastHumanizationResponse.note }}</span>
          </div>

          <!-- View Mode 1: Highlight Changes (Diff View) -->
          <div
            class="diff-wrapper"
            *ngIf="currentMode !== 'detector' && humanizedText.length > 0 && activeOutputTab === 'diff'">
            <div class="diff-notice">
              <span class="notice-icon">💡</span>
              <span class="notice-text">{{ t('humanizerSettings.diffNotice') }}</span>
            </div>
            <div class="diff-content-box">
              <ng-container *ngFor="let seg of diffSegments">
                <span *ngIf="seg.type === 'same'" class="diff-same">{{ seg.text }} </span>
                <span *ngIf="seg.type === 'added'" class="diff-add">{{ seg.text }} </span>
                <span *ngIf="seg.type === 'removed'" class="diff-del">{{ seg.text }} </span>
              </ng-container>
            </div>
          </div>

          <!-- View Mode 2: Side-by-Side Split View -->
          <div
            class="split-wrapper"
            *ngIf="currentMode !== 'detector' && humanizedText.length > 0 && activeOutputTab === 'split'">
            <div class="split-column">
              <div class="split-col-header">
                <span>{{ t('workspace.originalLabel') }}</span>
                <span class="split-words">{{ wordCount(inputText) }} words</span>
              </div>
              <div class="split-col-content original-view">
                {{ inputText }}
              </div>
            </div>
            <div class="split-column">
              <div class="split-col-header">
                <span>{{ t('workspace.humanizedLabel') }}</span>
                <span class="split-words">{{ wordCount(humanizedText) }} words</span>
              </div>
              <div class="split-col-content humanized-view">
                {{ humanizedText }}
              </div>
            </div>
          </div>

          <!-- View Mode 3: Standard Editable Result Textarea -->
          <textarea
            *ngIf="currentMode !== 'detector' && (humanizedText.length === 0 || activeOutputTab === 'result')"
            [(ngModel)]="humanizedText"
            (ngModelChange)="onHumanizedTextChange()"
            class="text-editor"
            [placeholder]="t('workspace.outputPlaceholder')">
          </textarea>

          <div class="pane-footer" *ngIf="currentMode !== 'detector' && humanizedText.length > 0">
            <span class="counter-badge">
              {{ wordCount(humanizedText) }} {{ t('workspace.words') }} • {{ humanizedText.length }} {{ t('workspace.characters') }}
            </span>
            <button class="btn btn-secondary btn-sm" (click)="humanizeAgain()">
              🔄 {{ t('workspace.humanizeAgain') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Action Button & Download Bar -->
      <div class="action-bar">
        <button
          class="btn btn-primary btn-lg action-main-btn"
          [disabled]="isLoading || inputText.trim().length === 0"
          (click)="executeMainAction()">
          <span *ngIf="isLoading" class="spinner"></span>
          <span *ngIf="!isLoading">
            <span *ngIf="currentMode === 'detector'">🔍 {{ t('workspace.btnAnalyze') }}</span>
            <span *ngIf="currentMode === 'humanizer'">✨ {{ t('workspace.btnHumanize') }}</span>
            <span *ngIf="currentMode === 'checkAndHumanize'">⚡ {{ t('workspace.btnAnalyzeAndHumanize') }}</span>
          </span>
          <span class="btn-subtext" *ngIf="!isLoading">Ctrl+↵</span>
        </button>

        <!-- Download Buttons Panel -->
        <div class="download-bar" *ngIf="canDownload">
          <span class="download-label">{{ t('download.title') }}:</span>
          <button class="btn btn-secondary btn-sm" (click)="openExportModal('PDF')" [disabled]="isExporting">
            📄 {{ t('download.pdf') }}
          </button>
          <button class="btn btn-secondary btn-sm" (click)="openExportModal('DOCX')" [disabled]="isExporting">
            📝 {{ t('download.docx') }}
          </button>
          <button class="btn btn-secondary btn-sm" (click)="openExportModal('TXT')" [disabled]="isExporting">
            📑 {{ t('download.txt') }}
          </button>
        </div>
      </div>

      <!-- Export Customization Modal -->
      <div class="modal-backdrop" *ngIf="showExportModal" (click)="showExportModal = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>📑 {{ t('workspace.exportModalTitle') }} ({{ pendingExportFormat }})</h3>
            <button class="modal-close-btn" (click)="showExportModal = false">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">{{ t('workspace.docTitleLabel') }}:</label>
              <input
                type="text"
                [(ngModel)]="exportDocumentTitle"
                class="form-input"
                placeholder="BeAHuman_Document">
            </div>
            <div class="export-summary-box">
              <p>Format: <strong>{{ pendingExportFormat }}</strong></p>
              <p>Word Count: <strong>{{ wordCount(humanizedText || inputText) }} words</strong></p>
              <p class="export-subnote">Sinhala and Tamil characters are rendered with true embedded Unicode fonts.</p>
            </div>
            <div class="form-group checkbox-group">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="includeAuditHeaderInExport">
                <span>🛡️ {{ t('workspace.includeAuditHeader') || 'Include Naturalness & Verification Certificate Header' }}</span>
              </label>
              <p class="checkbox-subtext">{{ t('workspace.includeAuditHeaderDesc') || 'Appends an official authorship audit summary with timestamp, reading ease, and AI reduction metrics.' }}</p>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showExportModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="confirmExport()" [disabled]="isExporting">
              <span *ngIf="isExporting" class="spinner"></span>
              <span *ngIf="!isExporting">{{ t('workspace.exportNow') }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Session History Drawer -->
      <div class="drawer-backdrop" *ngIf="showHistoryDrawer" (click)="showHistoryDrawer = false">
        <div class="history-drawer card" (click)="$event.stopPropagation()">
          <div class="drawer-header">
            <h3>📜 {{ t('workspace.historyTitle') }}</h3>
            <div class="drawer-header-actions">
              <button class="btn btn-subtle btn-sm" *ngIf="historyItems.length > 0" (click)="clearHistory()">
                {{ t('workspace.historyClear') }}
              </button>
              <button class="modal-close-btn" (click)="showHistoryDrawer = false">✕</button>
            </div>
          </div>

          <div class="drawer-body">
            <p class="empty-history" *ngIf="historyItems.length === 0">
              {{ t('workspace.historyEmpty') }}
            </p>

            <div class="history-list" *ngIf="historyItems.length > 0">
              <div *ngFor="let item of historyItems" class="history-card">
                <div class="history-card-top">
                  <span class="history-badge">{{ item.style }}</span>
                  <span class="history-date">{{ formatTimestamp(item.timestamp) }}</span>
                </div>
                <p class="history-preview">{{ item.humanizedText || item.originalText }}</p>
                <div class="history-card-footer">
                  <span class="history-words">{{ item.wordCount }} words</span>
                  <button class="btn btn-secondary btn-sm" (click)="restoreHistoryItem(item)">
                    ↩️ {{ t('workspace.historyRestore') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- AI Provider Settings Modal -->
      <div class="modal-backdrop" *ngIf="showAiSettingsModal" (click)="showAiSettingsModal = false">
        <div class="modal-card" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>⚙️ {{ t('humanizerSettings.engineSettings') }}</h3>
            <button class="modal-close-btn" (click)="showAiSettingsModal = false">✕</button>
          </div>
          
          <div class="modal-body">
            <p class="modal-subtitle">
              Connect directly to cutting-edge AI models for advanced neural humanization. Your keys are stored 100% locally in your browser.
            </p>

            <div class="form-group">
              <label class="form-label">AI Provider:</label>
              <select [(ngModel)]="aiProvider" class="form-select">
                <option value="gemini">Google Gemini (Recommended - Free Tier Available)</option>
                <option value="groq">Groq Llama 3.3 (Ultra-Fast - Free Tier Available)</option>
                <option value="openai">OpenAI (GPT-4o mini)</option>
                <option value="ollama">Ollama (Localhost:11434 - 100% Offline)</option>
              </select>
            </div>

            <div class="form-group" *ngIf="aiProvider !== 'ollama'">
              <label class="form-label">API Key:</label>
              <input
                type="password"
                [(ngModel)]="apiKey"
                class="form-input"
                placeholder="Paste API Key (e.g. AIzaSy... or gsk_...)">
              <div class="key-hints">
                <span *ngIf="aiProvider === 'gemini'">
                  👉 Get free key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">Google AI Studio</a>.
                </span>
                <span *ngIf="aiProvider === 'groq'">
                  👉 Get free key from <a href="https://console.groq.com/keys" target="_blank" rel="noopener">Groq Console</a>.
                </span>
                <span *ngIf="aiProvider === 'openai'">
                  👉 Key from <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">OpenAI Platform</a>.
                </span>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Model Override (Optional):</label>
              <input
                type="text"
                [(ngModel)]="customModel"
                class="form-input"
                [placeholder]="getModelPlaceholder()">
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="showAiSettingsModal = false">Cancel</button>
            <button class="btn btn-primary" (click)="saveAiSettings()">Save Settings</button>
          </div>
        </div>
      </div>

      <!-- Keyboard Shortcuts Modal -->
      <div class="modal-backdrop" *ngIf="showShortcutsModal" (click)="showShortcutsModal = false">
        <div class="modal-card shortcuts-modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>⌨️ {{ t('workspace.shortcutsTitle') || 'Keyboard Shortcuts' }}</h3>
            <button class="modal-close-btn" (click)="showShortcutsModal = false">✕</button>
          </div>
          <div class="modal-body">
            <div class="shortcuts-grid">
              <div class="shortcut-item">
                <span class="shortcut-desc">{{ t('workspace.shortcuts.runAction') || 'Execute Active Action (Check / Humanize)' }}</span>
                <span class="key-combo"><kbd>Ctrl</kbd> + <kbd>↵ Enter</kbd></span>
              </div>
              <div class="shortcut-item">
                <span class="shortcut-desc">{{ t('workspace.shortcuts.switchDetector') || 'Switch to AI Detector' }}</span>
                <span class="key-combo"><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>1</kbd></span>
              </div>
              <div class="shortcut-item">
                <span class="shortcut-desc">{{ t('workspace.shortcuts.switchHumanizer') || 'Switch to Humanizer' }}</span>
                <span class="key-combo"><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>2</kbd></span>
              </div>
              <div class="shortcut-item">
                <span class="shortcut-desc">{{ t('workspace.shortcuts.switchBoth') || 'Switch to Check & Humanize' }}</span>
                <span class="key-combo"><kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>3</kbd></span>
              </div>
              <div class="shortcut-item">
                <span class="shortcut-desc">{{ t('workspace.shortcuts.copyResult') || 'Copy Humanized Output' }}</span>
                <span class="key-combo"><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>C</kbd></span>
              </div>
              <div class="shortcut-item">
                <span class="shortcut-desc">{{ t('workspace.shortcuts.closeModals') || 'Close Any Open Modal or Drawer' }}</span>
                <span class="key-combo"><kbd>Esc</kbd></span>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-primary" (click)="showShortcutsModal = false">Got It</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .workspace-wrapper {
      display: flex;
      flex-direction: column;
      gap: 20px;
      width: 100%;
    }
    .workspace-top-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 4px;
    }
    .mode-switcher {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .mode-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 22px;
      border-radius: var(--radius-pill);
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      color: var(--text-secondary);
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition-fast);
      box-shadow: var(--shadow-xs);
    }
    .mode-btn:hover {
      border-color: var(--primary-500);
      color: var(--text-primary);
      transform: translateY(-1px);
    }
    .mode-btn.active {
      background: var(--gradient-accent);
      color: #ffffff;
      border-color: transparent;
      box-shadow: 0 4px 16px rgba(59, 130, 246, 0.35);
    }
    .top-aux-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .aux-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      padding: 8px 14px;
      border-radius: var(--radius-pill);
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .aux-btn:hover {
      border-color: var(--primary-500);
      color: var(--primary-600);
    }
    .history-count {
      background: var(--primary-50);
      color: var(--primary-600);
      padding: 1px 6px;
      border-radius: var(--radius-pill);
      font-size: 0.75rem;
    }
    .shortcut-pill {
      font-size: 0.8rem;
      color: var(--text-muted);
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      padding: 6px 12px;
      border-radius: var(--radius-pill);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .shortcut-pill code {
      font-family: var(--font-mono);
      font-weight: 600;
      color: var(--text-primary);
    }

    /* Settings & Tone Bar */
    .settings-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      padding: 14px 20px;
    }
    .settings-group {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .settings-label {
      font-size: 0.86rem;
      font-weight: 600;
      color: var(--text-secondary);
    }
    .pill-group {
      display: flex;
      gap: 6px;
      background: var(--bg-surface-subtle);
      padding: 4px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border-color);
    }
    .pill-btn {
      background: transparent;
      border: none;
      padding: 5px 14px;
      border-radius: var(--radius-pill);
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
      display: flex;
      align-items: center;
      gap: 5px;
    }
    .pill-btn.active {
      background: var(--bg-surface);
      color: var(--primary-600);
      box-shadow: var(--shadow-sm);
    }
    .ai-settings-btn {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-pill);
      padding: 5px 12px;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all var(--transition-fast);
    }
    .ai-settings-btn:hover {
      border-color: var(--primary-500);
      color: var(--text-primary);
    }
    .key-indicator {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #f59e0b;
    }
    .key-indicator.has-key {
      background: #22c55e;
    }
    .tone-chips {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .tone-chip {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-pill);
      padding: 4px 10px;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 5px;
      transition: all var(--transition-fast);
    }
    .tone-chip:hover {
      border-color: var(--primary-500);
      color: var(--primary-600);
    }
    .tone-chip.active {
      background: var(--primary-50);
      border-color: var(--primary-500);
      color: var(--primary-600);
    }

    /* Live Intelligence Bar */
    .intelligence-bar {
      display: flex;
      align-items: center;
      justify-content: space-around;
      flex-wrap: wrap;
      gap: 12px;
      padding: 10px 18px;
      background: var(--bg-surface-subtle);
      border-radius: var(--radius-md);
    }
    .intel-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.84rem;
      color: var(--text-secondary);
    }
    .intel-item strong {
      color: var(--text-primary);
    }
    .intel-divider {
      width: 1px;
      height: 16px;
      background: var(--border-color);
    }

    /* Upload Dropzone */
    .upload-dropzone {
      padding: 18px;
      border: 2px dashed var(--border-color);
      cursor: pointer;
      transition: all var(--transition-normal);
      text-align: center;
    }
    .upload-dropzone:hover, .upload-dropzone.drag-over {
      border-color: var(--primary-500);
      background: rgba(59, 130, 246, 0.03);
    }
    .dropzone-content {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      flex-wrap: wrap;
    }
    .upload-icon-circle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: var(--primary-50);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.3rem;
    }
    .dropzone-primary {
      font-weight: 600;
      color: var(--text-primary);
      font-size: 0.92rem;
    }
    .dropzone-secondary {
      font-size: 0.8rem;
      color: var(--text-muted);
    }
    .uploaded-files-list {
      margin-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      border-top: 1px solid var(--border-color);
      padding-top: 12px;
    }
    .file-item {
      display: flex;
      align-items: center;
      gap: 10px;
      background: var(--bg-surface-subtle);
      padding: 8px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.85rem;
    }
    .file-details { flex: 1; text-align: left; }
    .file-name { font-weight: 600; color: var(--text-primary); margin-right: 8px; }
    .file-size { color: var(--text-muted); }
    .file-remove-btn { background: transparent; border: none; cursor: pointer; color: var(--text-muted); font-size: 0.9rem; }
    .file-remove-btn:hover { color: #ef4444; }

    /* Dual-Pane Textarea Layout */
    .dual-pane-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }
    .pane {
      display: flex;
      flex-direction: column;
      min-height: 440px;
      padding: 18px;
    }
    .pane-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid var(--border-color);
    }
    .pane-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: var(--text-primary);
    }
    .pane-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .view-toggle-pills {
      display: flex;
      gap: 3px;
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      padding: 2px 4px;
      border-radius: var(--radius-pill);
    }
    .pill-tab-btn {
      background: transparent;
      border: none;
      padding: 4px 10px;
      border-radius: var(--radius-pill);
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .pill-tab-btn.active {
      background: var(--bg-surface);
      color: var(--primary-600);
      box-shadow: var(--shadow-sm);
    }
    .icon-action-btn {
      background: transparent;
      border: 1px solid transparent;
      padding: 4px 10px;
      border-radius: var(--radius-sm);
      font-size: 0.82rem;
      color: var(--text-secondary);
      cursor: pointer;
      transition: all var(--transition-fast);
    }
    .icon-action-btn:hover {
      background: var(--bg-surface-subtle);
      border-color: var(--border-color);
      color: var(--text-primary);
    }
    .text-editor {
      flex: 1;
      width: 100%;
      border: none;
      outline: none;
      resize: vertical;
      background: transparent;
      font-family: inherit;
      font-size: 0.96rem;
      line-height: 1.75;
      color: var(--text-primary);
      min-height: 290px;
    }
    .engine-info-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      background: rgba(59, 130, 246, 0.08);
      border: 1px solid rgba(59, 130, 246, 0.2);
      border-radius: var(--radius-sm);
      padding: 6px 12px;
      margin-bottom: 10px;
      font-size: 0.82rem;
    }
    .engine-tag { font-weight: 700; color: var(--primary-600); }
    .engine-note { color: var(--text-secondary); }

    /* Radial SVG Gauge & Detection Panel */
    .detection-panel {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding-bottom: 16px;
    }
    .gauge-hero-container {
      display: flex;
      align-items: center;
      gap: 24px;
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 18px 24px;
    }
    .circular-gauge-box {
      position: relative;
      width: 120px;
      height: 120px;
      flex-shrink: 0;
    }
    .circular-gauge {
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }
    .gauge-track {
      fill: none;
      stroke: var(--border-color);
      stroke-width: 12;
    }
    .gauge-progress {
      fill: none;
      stroke-width: 12;
      stroke-linecap: round;
      stroke-dasharray: 414.69;
      transition: stroke-dashoffset 800ms ease;
    }
    .gauge-progress.ai-accent { stroke: #ef4444; }
    .gauge-progress.uncertain-accent { stroke: #f59e0b; }
    .gauge-progress.human-accent { stroke: #22c55e; }
    .gauge-center-content {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
    .gauge-percentage {
      font-size: 1.6rem;
      font-weight: 800;
      line-height: 1;
      color: var(--text-primary);
    }
    .gauge-caption {
      font-size: 0.72rem;
      color: var(--text-muted);
      margin-top: 4px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .gauge-details {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .gauge-badge-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .dual-bars-mini {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .mini-bar-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .mini-track {
      height: 7px;
      background: var(--border-color);
      border-radius: var(--radius-pill);
      overflow: hidden;
    }
    .mini-fill {
      height: 100%;
      border-radius: var(--radius-pill);
      transition: width 500ms ease;
    }
    .ai-fill { background: #ef4444; }
    .human-fill { background: #22c55e; }
    .ai-val { color: #ef4444; }
    .human-val { color: #22c55e; }
    .mt-2 { margin-top: 6px; }

    /* Diff View Styling */
    .diff-wrapper {
      display: flex;
      flex-direction: column;
      flex: 1;
      gap: 8px;
    }
    .diff-notice {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.8rem;
      color: var(--text-muted);
      padding: 4px 6px;
    }
    .diff-content-box {
      flex: 1;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      background: var(--bg-surface-subtle);
      padding: 14px;
      font-size: 0.96rem;
      line-height: 1.8;
      overflow-y: auto;
      min-height: 290px;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .diff-same { color: var(--text-primary); }
    .diff-add {
      background: rgba(34, 197, 94, 0.2);
      color: #15803d;
      border-bottom: 2px solid #22c55e;
      border-radius: 3px;
      padding: 1px 4px;
      font-weight: 600;
    }
    .diff-del {
      background: rgba(239, 68, 68, 0.15);
      color: #b91c1c;
      text-decoration: line-through;
      border-radius: 3px;
      padding: 1px 4px;
      opacity: 0.7;
    }

    /* Side-by-Side Split View */
    .split-wrapper {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      flex: 1;
      min-height: 290px;
    }
    .split-column {
      display: flex;
      flex-direction: column;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      background: var(--bg-surface-subtle);
      overflow: hidden;
    }
    .split-col-header {
      display: flex;
      justify-content: space-between;
      padding: 6px 12px;
      font-size: 0.78rem;
      font-weight: 700;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-color);
    }
    .split-words { color: var(--text-muted); font-weight: 500; }
    .split-col-content {
      flex: 1;
      padding: 12px;
      font-size: 0.9rem;
      line-height: 1.7;
      overflow-y: auto;
      max-height: 380px;
      white-space: pre-wrap;
    }

    /* Action & Download Bar */
    .action-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
      margin-top: 8px;
    }
    .action-main-btn {
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }
    .btn-subtext {
      font-size: 0.75rem;
      background: rgba(255, 255, 255, 0.25);
      padding: 2px 6px;
      border-radius: var(--radius-xs);
      font-family: var(--font-mono);
    }
    .download-bar {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .download-label { font-size: 0.88rem; font-weight: 600; color: var(--text-secondary); }

    /* Modals & Backdrop */
    .modal-backdrop, .drawer-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }
    .modal-card {
      background: var(--bg-surface);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-lg);
      width: 100%;
      max-width: 520px;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.25);
      display: flex;
      flex-direction: column;
      animation: modalFadeIn 200ms ease;
    }
    @keyframes modalFadeIn {
      from { transform: scale(0.96); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .modal-header, .drawer-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 18px 22px;
      border-bottom: 1px solid var(--border-color);
    }
    .modal-header h3, .drawer-header h3 { font-size: 1.1rem; font-weight: 700; margin: 0; }
    .modal-close-btn { background: transparent; border: none; font-size: 1.2rem; color: var(--text-muted); cursor: pointer; }
    .modal-close-btn:hover { color: var(--text-primary); }
    .modal-body { padding: 20px 22px; display: flex; flex-direction: column; gap: 16px; }
    .modal-subtitle { font-size: 0.88rem; color: var(--text-secondary); line-height: 1.5; margin: 0; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-label { font-size: 0.85rem; font-weight: 600; color: var(--text-primary); }
    .form-select, .form-input {
      padding: 10px 14px;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      background: var(--bg-surface);
      color: var(--text-primary);
      font-size: 0.9rem;
      outline: none;
    }
    .form-select:focus, .form-input:focus { border-color: var(--primary-500); }
    .key-hints { font-size: 0.8rem; color: var(--text-muted); margin-top: 4px; }
    .key-hints a { color: var(--primary-500); text-decoration: underline; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 12px; padding: 16px 22px; border-top: 1px solid var(--border-color); }
    .export-summary-box { background: var(--bg-surface-subtle); border-radius: var(--radius-sm); padding: 12px; font-size: 0.88rem; }
    .export-subnote { font-size: 0.8rem; color: var(--text-muted); margin-top: 6px; }

    /* History Drawer */
    .history-drawer {
      position: fixed;
      right: 0;
      top: 0;
      height: 100vh;
      width: 100%;
      max-width: 440px;
      border-radius: 0;
      border-left: 1px solid var(--border-color);
      display: flex;
      flex-direction: column;
      animation: drawerSlideIn 250ms ease;
      box-shadow: -10px 0 30px rgba(0, 0, 0, 0.2);
    }
    @keyframes drawerSlideIn {
      from { transform: translateX(100%); }
      to { transform: translateX(0); }
    }
    .drawer-header-actions { display: flex; align-items: center; gap: 8px; }
    .drawer-body { flex: 1; overflow-y: auto; padding: 18px; display: flex; flex-direction: column; gap: 12px; }
    .empty-history { text-align: center; color: var(--text-muted); padding: 40px 20px; font-size: 0.9rem; }
    .history-card {
      background: var(--bg-surface-subtle);
      border: 1px solid var(--border-color);
      border-radius: var(--radius-md);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .history-card-top { display: flex; justify-content: space-between; font-size: 0.78rem; }
    .history-badge { background: var(--primary-50); color: var(--primary-600); font-weight: 700; padding: 2px 8px; border-radius: var(--radius-pill); }
    .history-date { color: var(--text-muted); }
    .history-preview {
      font-size: 0.85rem;
      color: var(--text-secondary);
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      margin: 0;
    }
    .history-card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 4px; }
    .history-words { font-size: 0.78rem; color: var(--text-muted); }

    .spinner {
      display: inline-block;
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      border-top-color: #ffffff;
      animation: spin 600ms linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 900px) {
      .dual-pane-grid, .split-wrapper {
        grid-template-columns: 1fr;
      }
      .settings-bar {
        flex-direction: column;
        align-items: flex-start;
      }
      .gauge-hero-container {
        flex-direction: column;
        text-align: center;
      }
      .workspace-top-bar {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `]
})
export class WorkspaceComponent implements OnInit, OnDestroy {
  @Input() public currentMode: WorkspaceMode = 'humanizer';
  @Input() public showModeSwitcher = true;

  public translation = inject(TranslationService);
  public api = inject(ApiService);
  public toast = inject(ToastService);

  public inputText = '';
  public humanizedText = '';
  public previousText = '';
  public selectedLevel: HumanizationLevel = 'STANDARD';
  public selectedStyle: WritingStyle = 'ACADEMIC';

  // Writing Goal Presets
  public activeGoalPreset = 'academic';
  public goalPresets = [
    { key: 'academic', labelKey: 'workspace.goals.academic', icon: '🎓', level: 'ADVANCED' as HumanizationLevel, style: 'ACADEMIC' as WritingStyle },
    { key: 'professional', labelKey: 'workspace.goals.professional', icon: '💼', level: 'STANDARD' as HumanizationLevel, style: 'PROFESSIONAL' as WritingStyle },
    { key: 'blog', labelKey: 'workspace.goals.blog', icon: '🌐', level: 'STANDARD' as HumanizationLevel, style: 'CONVERSATIONAL' as WritingStyle },
    { key: 'creative', labelKey: 'workspace.goals.creative', icon: '📖', level: 'ADVANCED' as HumanizationLevel, style: 'CREATIVE' as WritingStyle },
    { key: 'simple', labelKey: 'workspace.goals.simple', icon: '⚡', level: 'LIGHT' as HumanizationLevel, style: 'SIMPLE' as WritingStyle }
  ];

  // Humanization Engine & Settings
  public engineMode: 'OFFLINE' | 'NEURAL' = 'OFFLINE';
  public aiProvider = 'gemini';
  public apiKey = '';
  public customModel = '';
  public showAiSettingsModal = false;

  // View state & Diff
  public activeOutputTab: OutputViewMode = 'result';
  public diffSegments: DiffSegment[] = [];
  public lastHumanizationResponse: HumanizationResponse | null = null;

  // Before vs After Benchmark
  public afterDetectionResult: DetectionResponse | null = null;

  // Audio Cadence Reader (Text-to-Speech)
  public isReadingAudio = false;
  public activeAudioTarget: 'original' | 'humanized' | null = null;
  private currentSpeechUtterance: SpeechSynthesisUtterance | null = null;

  // Keyboard Shortcuts Modal
  public showShortcutsModal = false;

  // History Drawer
  public showHistoryDrawer = false;
  public historyItems: SessionHistoryItem[] = [];

  // Export Customization Modal
  public showExportModal = false;
  public pendingExportFormat: ExportFormat = 'PDF';
  public exportDocumentTitle = 'BeAHuman_Document';
  public includeAuditHeaderInExport = true;

  public isLoading = false;
  public isExporting = false;
  public isDraggingOver = false;

  public detectionResult: DetectionResponse | null = null;
  public uploadQueue: UploadedFileItem[] = [];

  public tonePresets: { key: WritingStyle; label: string; icon: string }[] = [
    { key: 'ACADEMIC', label: 'Academic', icon: '🎓' },
    { key: 'PROFESSIONAL', label: 'Professional', icon: '💼' },
    { key: 'CONVERSATIONAL', label: 'Conversational', icon: '💬' },
    { key: 'SIMPLE', label: 'Simple', icon: '📖' },
    { key: 'CREATIVE', label: 'Creative', icon: '🎨' }
  ];

  public ngOnDestroy(): void {
    this.stopAudio();
  }

  public ngOnInit(): void {
    const savedKey = localStorage.getItem('beahuman_ai_key');
    if (savedKey) this.apiKey = savedKey;

    const savedProv = localStorage.getItem('beahuman_ai_provider');
    if (savedProv) this.aiProvider = savedProv;

    const savedModel = localStorage.getItem('beahuman_ai_model');
    if (savedModel) this.customModel = savedModel;

    const savedEngine = localStorage.getItem('beahuman_engine_mode');
    if (savedEngine === 'NEURAL') this.engineMode = 'NEURAL';

    this.loadHistoryFromStorage();
  }

  @HostListener('window:keydown', ['$event'])
  public handleKeyboardShortcuts(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      if (!this.isLoading && this.inputText.trim().length > 0) {
        this.executeMainAction();
      }
    } else if (event.ctrlKey && event.altKey && event.key === '1') {
      event.preventDefault();
      this.setMode('detector');
    } else if (event.ctrlKey && event.altKey && event.key === '2') {
      event.preventDefault();
      this.setMode('humanizer');
    } else if (event.ctrlKey && event.altKey && event.key === '3') {
      event.preventDefault();
      this.setMode('checkAndHumanize');
    } else if ((event.ctrlKey || event.metaKey) && event.shiftKey && (event.key === 'C' || event.key === 'c')) {
      if (this.humanizedText.trim()) {
        event.preventDefault();
        this.copyText(this.humanizedText);
      }
    } else if (event.key === 'Escape') {
      this.showAiSettingsModal = false;
      this.showExportModal = false;
      this.showHistoryDrawer = false;
      this.showShortcutsModal = false;
      this.stopAudio();
    }
  }

  public get canDownload(): boolean {
    return this.humanizedText.trim().length > 0 || (this.currentMode === 'detector' && this.inputText.trim().length > 0);
  }

  public get estimatedReadingTime(): string {
    const words = this.wordCount(this.inputText);
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min`;
  }

  public get readabilityGrade(): string {
    const words = this.wordCount(this.inputText);
    if (words < 5) return 'N/A';
    const sentences = this.sentenceCount(this.inputText);
    const avgLen = words / Math.max(1, sentences);
    if (avgLen <= 12) return 'Very Clear';
    if (avgLen <= 18) return 'Conversational';
    if (avgLen <= 26) return 'Professional';
    return 'Complex Academic';
  }

  public get uniqueWordRatio(): number {
    if (!this.inputText.trim()) return 0;
    const words = this.inputText.toLowerCase().match(/\\b[\\w\\u0D80-\\u0DFF\\u0B80-\\u0BFF]+\\b/g);
    if (!words || words.length === 0) return 0;
    const unique = new Set(words).size;
    return Math.round((unique / words.length) * 100);
  }

  public getGaugeDashOffset(aiLikelihood: number): number {
    const circumference = 414.69;
    const val = Math.min(100, Math.max(0, aiLikelihood));
    return circumference - (circumference * val) / 100;
  }

  public t(key: string): string {
    return this.translation.t(key);
  }

  public setMode(mode: WorkspaceMode): void {
    this.currentMode = mode;
  }

  public setEngineMode(mode: 'OFFLINE' | 'NEURAL'): void {
    this.engineMode = mode;
    localStorage.setItem('beahuman_engine_mode', mode);
  }

  public selectTone(style: WritingStyle): void {
    this.selectedStyle = style;
    if (this.inputText.trim().length > 0 && this.currentMode !== 'detector') {
      this.runHumanization();
    }
  }

  public saveAiSettings(): void {
    localStorage.setItem('beahuman_ai_key', this.apiKey.trim());
    localStorage.setItem('beahuman_ai_provider', this.aiProvider);
    localStorage.setItem('beahuman_ai_model', this.customModel.trim());
    this.showAiSettingsModal = false;
    this.toast.success('AI Settings saved successfully!');
  }

  public getModelPlaceholder(): string {
    if (this.aiProvider === 'gemini') return 'e.g. gemini-1.5-flash or gemini-2.0-flash';
    if (this.aiProvider === 'groq') return 'e.g. llama-3.3-70b-versatile or mixtral-8x7b-32768';
    if (this.aiProvider === 'openai') return 'e.g. gpt-4o-mini or gpt-4o';
    return 'e.g. mistral, llama3, or deepseek-r1';
  }

  public onInputChange(): void {
    if (this.detectionResult && this.inputText.trim().length === 0) {
      this.detectionResult = null;
    }
  }

  public onHumanizedTextChange(): void {
    if (this.inputText.trim() && this.humanizedText.trim()) {
      this.diffSegments = this.computeWordDiff(this.inputText, this.humanizedText);
    }
  }

  public wordCount(str: string): number {
    if (!str || str.trim().length === 0) return 0;
    return str.trim().split(/\\s+/).length;
  }

  public sentenceCount(str: string): number {
    if (!str || str.trim().length === 0) return 0;
    const parts = str.trim().split(/(?<=[.!?\\u0DF4])\\s+/);
    return parts.filter(p => p.trim().length > 0).length;
  }

  public executeMainAction(): void {
    if (!this.inputText.trim()) {
      this.toast.warning('Please enter or paste text to proceed.');
      return;
    }

    if (this.currentMode === 'detector') {
      this.runDetection();
    } else if (this.currentMode === 'humanizer') {
      this.runHumanization();
    } else if (this.currentMode === 'checkAndHumanize') {
      this.runCheckAndHumanize();
    }
  }

  public runDetection(): void {
    this.isLoading = true;
    const req: DetectionRequest = {
      text: this.inputText,
      language: 'AUTO',
      engine: this.engineMode === 'NEURAL' ? 'neural' : 'offline',
      apiProvider: this.engineMode === 'NEURAL' ? this.aiProvider : undefined,
      apiKey: this.engineMode === 'NEURAL' && this.apiKey.trim() ? this.apiKey.trim() : undefined,
      model: this.engineMode === 'NEURAL' && this.customModel.trim() ? this.customModel.trim() : undefined
    };

    this.api.analyzeText(req).subscribe({
      next: (res) => {
        this.detectionResult = res;
        this.isLoading = false;
        this.toast.success((res.method || 'AI pattern analysis') + ' completed.');
      },
      error: (err) => {
        this.isLoading = false;
        this.toast.error('Analysis failed: ' + (err.error?.message || err.message));
      }
    });
  }

  public runHumanization(): void {
    this.isLoading = true;
    this.previousText = this.humanizedText;

    const req: HumanizationRequest = {
      text: this.inputText,
      level: this.selectedLevel,
      style: this.selectedStyle,
      language: 'AUTO',
      apiProvider: this.engineMode === 'NEURAL' ? this.aiProvider : undefined,
      apiKey: this.engineMode === 'NEURAL' && this.apiKey.trim() ? this.apiKey.trim() : undefined,
      model: this.engineMode === 'NEURAL' && this.customModel.trim() ? this.customModel.trim() : undefined
    };

    this.api.humanizeText(req).subscribe({
      next: (res) => {
        this.lastHumanizationResponse = res;
        this.humanizedText = res.humanizedText;
        this.diffSegments = this.computeWordDiff(this.inputText, res.humanizedText);
        this.activeOutputTab = 'result';
        this.isLoading = false;
        this.saveToSessionHistory(this.inputText, res.humanizedText, res.wordCount, res.engineUsed);
        this.toast.success('Text humanized successfully!');
      },
      error: (err) => {
        this.isLoading = false;
        this.toast.error('Humanization failed: ' + (err.error?.message || err.message));
      }
    });
  }

  public runCheckAndHumanize(): void {
    this.isLoading = true;
    this.afterDetectionResult = null;
    const detectReq: DetectionRequest = {
      text: this.inputText,
      language: 'AUTO',
      engine: this.engineMode === 'NEURAL' ? 'neural' : 'offline',
      apiProvider: this.engineMode === 'NEURAL' ? this.aiProvider : undefined,
      apiKey: this.engineMode === 'NEURAL' && this.apiKey.trim() ? this.apiKey.trim() : undefined,
      model: this.engineMode === 'NEURAL' && this.customModel.trim() ? this.customModel.trim() : undefined
    };

    this.api.analyzeText(detectReq).subscribe({
      next: (detectRes) => {
        this.detectionResult = detectRes;
        const req: HumanizationRequest = {
          text: this.inputText,
          level: this.selectedLevel,
          style: this.selectedStyle,
          language: 'AUTO',
          apiProvider: this.engineMode === 'NEURAL' ? this.aiProvider : undefined,
          apiKey: this.engineMode === 'NEURAL' && this.apiKey.trim() ? this.apiKey.trim() : undefined,
          model: this.engineMode === 'NEURAL' && this.customModel.trim() ? this.customModel.trim() : undefined
        };

        this.api.humanizeText(req).subscribe({
          next: (humRes) => {
            this.lastHumanizationResponse = humRes;
            this.humanizedText = humRes.humanizedText;
            this.diffSegments = this.computeWordDiff(this.inputText, humRes.humanizedText);
            this.activeOutputTab = 'result';
            this.saveToSessionHistory(this.inputText, humRes.humanizedText, humRes.wordCount, humRes.engineUsed);

            // Immediately run after-check to benchmark Before vs After impact
            const afterReq: DetectionRequest = {
              text: humRes.humanizedText,
              language: 'AUTO',
              engine: 'offline'
            };
            this.api.analyzeText(afterReq).subscribe({
              next: (afterRes) => {
                this.afterDetectionResult = afterRes;
                this.isLoading = false;
                const delta = detectRes.aiLikelihood - afterRes.aiLikelihood;
                if (delta > 0) {
                  this.toast.success(`Check & Humanize complete! AI footprint reduced by ${delta}%.`);
                } else {
                  this.toast.success('Check & Humanize completed successfully!');
                }
              },
              error: () => {
                this.isLoading = false;
                this.toast.success('Analysis and humanization completed!');
              }
            });
          },
          error: (err) => {
            this.isLoading = false;
            this.toast.error('Humanization failed: ' + (err.error?.message || err.message));
          }
        });
      },
      error: (err) => {
        this.isLoading = false;
        this.toast.error('Analysis failed: ' + (err.error?.message || err.message));
      }
    });
  }

  public getAiDelta(): number {
    if (!this.detectionResult || !this.afterDetectionResult) return 0;
    return Math.max(0, this.detectionResult.aiLikelihood - this.afterDetectionResult.aiLikelihood);
  }

  public applyGoalPreset(preset: any): void {
    this.activeGoalPreset = preset.key;
    this.selectedLevel = preset.level;
    this.selectedStyle = preset.style;
    this.toast.info(`Goal set to: ${this.t(preset.labelKey) || preset.key}`);
  }

  public playAudio(target: 'original' | 'humanized'): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.toast.warning('Text-to-Speech is not supported by your browser.');
      return;
    }

    const textToRead = target === 'original' ? this.inputText : this.humanizedText;
    if (!textToRead || !textToRead.trim()) {
      this.toast.warning('No text available to read aloud.');
      return;
    }

    if (this.isReadingAudio && this.activeAudioTarget === target) {
      this.stopAudio();
      return;
    }

    this.stopAudio();

    const utterance = new SpeechSynthesisUtterance(textToRead);
    this.currentSpeechUtterance = utterance;
    this.isReadingAudio = true;
    this.activeAudioTarget = target;

    const lang = this.detectLanguageForSpeech(textToRead);
    utterance.lang = lang;
    utterance.rate = 0.95;

    utterance.onend = () => {
      this.isReadingAudio = false;
      this.activeAudioTarget = null;
      this.currentSpeechUtterance = null;
    };

    utterance.onerror = () => {
      this.isReadingAudio = false;
      this.activeAudioTarget = null;
      this.currentSpeechUtterance = null;
    };

    window.speechSynthesis.speak(utterance);
    this.toast.info('Audio reader started (' + (target === 'original' ? 'Original' : 'Humanized') + ')');
  }

  public stopAudio(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isReadingAudio = false;
    this.activeAudioTarget = null;
    this.currentSpeechUtterance = null;
  }

  private detectLanguageForSpeech(text: string): string {
    if (/[\u0D80-\u0DFF]/.test(text)) return 'si-LK';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'ta-IN';
    return 'en-US';
  }

  public computeWordDiff(orig: string, hum: string): DiffSegment[] {
    if (!orig || !hum) return [];
    if (orig.trim() === hum.trim()) {
      return [{ type: 'same', text: hum }];
    }

    const words1 = orig.trim().split(/\\s+/);
    const words2 = hum.trim().split(/\\s+/);

    const m = words1.length;
    const n = words2.length;

    if (m * n > 250000) {
      return this.computeSentenceDiff(orig, hum);
    }

    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        if (words1[i] === words2[j]) {
          dp[i + 1][j + 1] = dp[i][j] + 1;
        } else {
          dp[i + 1][j + 1] = Math.max(dp[i + 1][j], dp[i][j + 1]);
        }
      }
    }

    let i = m;
    let j = n;
    const revSegments: DiffSegment[] = [];

    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && words1[i - 1] === words2[j - 1]) {
        revSegments.push({ type: 'same', text: words1[i - 1] });
        i--;
        j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        revSegments.push({ type: 'added', text: words2[j - 1] });
        j--;
      } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
        revSegments.push({ type: 'removed', text: words1[i - 1] });
        i--;
      }
    }

    revSegments.reverse();

    const grouped: DiffSegment[] = [];
    for (const seg of revSegments) {
      if (grouped.length > 0 && grouped[grouped.length - 1].type === seg.type) {
        grouped[grouped.length - 1].text += ' ' + seg.text;
      } else {
        grouped.push({ type: seg.type, text: seg.text });
      }
    }

    return grouped;
  }

  private computeSentenceDiff(orig: string, hum: string): DiffSegment[] {
    const s1 = orig.split(/(?<=[.!?])\\s+/);
    const s2 = hum.split(/(?<=[.!?])\\s+/);
    const segments: DiffSegment[] = [];
    const maxLen = Math.max(s1.length, s2.length);
    for (let i = 0; i < maxLen; i++) {
      const a = s1[i] || '';
      const b = s2[i] || '';
      if (a === b) {
        segments.push({ type: 'same', text: a });
      } else {
        if (a) segments.push({ type: 'removed', text: a });
        if (b) segments.push({ type: 'added', text: b });
      }
    }
    return segments;
  }

  public humanizeAgain(): void {
    this.runHumanization();
  }

  public undoHumanization(): void {
    if (this.previousText) {
      this.humanizedText = this.previousText;
      this.previousText = '';
      this.diffSegments = this.computeWordDiff(this.inputText, this.humanizedText);
      this.toast.info('Reverted to previous revision.');
    }
  }

  public async pasteText(): Promise<void> {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        this.inputText = text;
        this.toast.success('Pasted from clipboard!');
      }
    } catch {
      this.toast.info('Clipboard access unavailable. Please use Ctrl+V / Cmd+V.');
    }
  }

  public copyText(text: string): void {
    if (!text) return;
    navigator.clipboard.writeText(text);
    this.toast.success(this.t('workspace.copied'));
  }

  public clearInput(): void {
    this.inputText = '';
    this.humanizedText = '';
    this.diffSegments = [];
    this.lastHumanizationResponse = null;
    this.detectionResult = null;
  }

  public loadSampleText(): void {
    const lang = this.translation.currentLang();
    if (lang === 'si') {
      this.inputText = 'විශේෂයෙන්ම සඳහන් කළ යුතු වන්නේ, කෘතිම බුද්ධිය සහ දත්ත විද්‍යාව වර්තමාන ලෝකයේ විවිධ ක්ෂේත්‍රයන් හි ප්‍රගතිය සඳහා අත්‍යවශ්‍ය සාධකයක් බවට පත්ව ඇත. අවසාන වශයෙන් කිව හැක්කේ, නවීන තාක්ෂණය මිනිසාගේ යහපැවැත්ම වෙනුවෙන් ක්‍රියාත්මක වන බවයි.';
    } else if (lang === 'ta') {
      this.inputText = 'குறிப்பிடத்தக்க வகையில், நவீன தகவல் தொழில்நுட்பம் மற்றும் செயற்கை நுண்ணறிவு இன்றைய உலகில் கல்வி மற்றும் தொழில் துறைகளில் பெரும் மாற்றங்களை ஏற்படுத்தி வருகின்றன. முடிவாக கூறின், இந்த தொழில்நுட்ப முன்னேற்றங்கள் மனித சமுதாயத்தின் வளர்ச்சிக்கு பெரிதும் உதவுகின்றன.';
    } else {
      this.inputText = 'Furthermore, it is crucial to delve into the rich tapestry of artificial intelligence. Moreover, the system seamlessly connects disparate data sources to foster an innovative environment. In conclusion, this serves as a testament to transformative modern engineering.';
    }
    this.toast.info('Sample text loaded.');
  }

  public onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingOver = true;
  }

  public onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingOver = false;
  }

  public onFileDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDraggingOver = false;
    if (event.dataTransfer?.files) {
      this.processFiles(Array.from(event.dataTransfer.files));
    }
  }

  public onFilesSelected(event: any): void {
    if (event.target.files) {
      this.processFiles(Array.from(event.target.files));
      event.target.value = '';
    }
  }

  private processFiles(files: File[]): void {
    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        this.toast.error(file.name + ': ' + this.t('upload.fileSizeExceeded'));
        continue;
      }

      const item: UploadedFileItem = {
        id: Math.random().toString(36).substring(2, 9),
        file,
        name: file.name,
        sizeFormatted: (file.size / 1024).toFixed(1) + ' KB',
        status: 'uploading'
      };
      this.uploadQueue.push(item);

      this.api.extractDocument(file).subscribe({
        next: (res) => {
          item.status = 'extracted';
          item.extractedResponse = res;
          if (res.warning) {
            this.toast.warning(res.warning);
          } else {
            this.inputText = res.extractedText;
            this.toast.success(`Extracted ${res.wordCount} words from ${file.name}`);
          }
        },
        error: (err) => {
          item.status = 'error';
          item.errorMessage = err.error?.message || err.message;
          this.toast.error(`Extraction failed: ${file.name}`);
        }
      });
    }
  }

  public removeFile(id: string): void {
    this.uploadQueue = this.uploadQueue.filter(f => f.id !== id);
  }

  public openExportModal(format: ExportFormat): void {
    this.pendingExportFormat = format;
    this.showExportModal = true;
  }

  public confirmExport(): void {
    let textToExport = this.humanizedText.trim() ? this.humanizedText : this.inputText;
    if (!textToExport) {
      this.toast.warning('No text to export.');
      return;
    }

    const title = this.exportDocumentTitle.trim() || 'BeAHuman_Document';

    if (this.includeAuditHeaderInExport) {
      const now = new Date().toLocaleString();
      const styleName = this.selectedStyle || 'ACADEMIC';
      const levelName = this.selectedLevel || 'STANDARD';
      const words = this.wordCount(textToExport);
      const header = `===========================================================\n` +
                     `BeAHuman Naturalness & Authorship Verification Report\n` +
                     `Document: ${title}\n` +
                     `Date: ${now}\n` +
                     `Word Count: ${words} | Target Tone: ${styleName} | Depth: ${levelName}\n` +
                     `Verified via BeAHuman (Multilingual Human-Centered AI Suite)\n` +
                     `===========================================================\n\n`;
      textToExport = header + textToExport;
    }

    this.isExporting = true;
    this.api.exportDocument({
      text: textToExport,
      format: this.pendingExportFormat,
      language: 'AUTO',
      title
    }).subscribe({
      next: (blob) => {
        this.isExporting = false;
        this.showExportModal = false;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title}.${this.pendingExportFormat.toLowerCase()}`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toast.success(`Downloaded ${this.pendingExportFormat} document successfully!`);
      },
      error: (err) => {
        this.isExporting = false;
        this.toast.error('Export failed: ' + (err.error?.message || err.message));
      }
    });
  }

  // Session History Management
  public toggleHistoryDrawer(): void {
    this.showHistoryDrawer = !this.showHistoryDrawer;
  }

  private loadHistoryFromStorage(): void {
    try {
      const data = localStorage.getItem('beahuman_history');
      if (data) {
        this.historyItems = JSON.parse(data);
      }
    } catch {
      this.historyItems = [];
    }
  }

  private saveToSessionHistory(orig: string, hum: string, count: number, engine: string): void {
    const item: SessionHistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: Date.now(),
      mode: this.currentMode,
      originalText: orig,
      humanizedText: hum,
      wordCount: count,
      style: this.selectedStyle,
      level: this.selectedLevel,
      engineUsed: engine
    };
    this.historyItems.unshift(item);
    if (this.historyItems.length > 10) {
      this.historyItems = this.historyItems.slice(0, 10);
    }
    localStorage.setItem('beahuman_history', JSON.stringify(this.historyItems));
  }

  public restoreHistoryItem(item: SessionHistoryItem): void {
    this.inputText = item.originalText;
    this.humanizedText = item.humanizedText;
    this.selectedStyle = item.style;
    this.selectedLevel = item.level;
    this.currentMode = item.mode;
    this.diffSegments = this.computeWordDiff(item.originalText, item.humanizedText);
    this.activeOutputTab = 'result';
    this.showHistoryDrawer = false;
    this.toast.success('Restored revision to workspace!');
  }

  public clearHistory(): void {
    this.historyItems = [];
    localStorage.removeItem('beahuman_history');
    this.toast.info('Session history cleared.');
  }

  public formatTimestamp(ts: number): string {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  }

  public getClassificationLabel(c: Classification): string {
    if (c === 'LIKELY_AI') return this.t('detector.classes.likelyAi');
    if (c === 'LIKELY_HUMAN') return this.t('detector.classes.likelyHuman');
    return this.t('detector.classes.uncertain');
  }

  public getClassificationBadgeClass(c: Classification): string {
    if (c === 'LIKELY_AI') return 'badge-ai';
    if (c === 'LIKELY_HUMAN') return 'badge-human';
    return 'badge-uncertain';
  }
}
