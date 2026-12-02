export type SupportedLanguage = 'EN' | 'SI' | 'TA' | 'AUTO';
export type Classification = 'LIKELY_AI' | 'UNCERTAIN' | 'LIKELY_HUMAN';
export type Confidence = 'LOW' | 'MEDIUM' | 'HIGH';
export type HumanizationLevel = 'LIGHT' | 'STANDARD' | 'ADVANCED';
export type WritingStyle = 'ACADEMIC' | 'PROFESSIONAL' | 'CONVERSATIONAL' | 'SIMPLE' | 'FORMAL' | 'CREATIVE';
export type ExportFormat = 'PDF' | 'DOCX' | 'TXT';

export interface SentenceBreakdownItem {
  index?: number;
  text: string;
  wordCount?: number;
  aiLikelihood: number;
  classification: Classification;
  clichéCount?: number;
}

export interface DetectionRequest {
  text: string;
  language?: SupportedLanguage;
  engine?: 'offline' | 'neural';
  apiKey?: string;
  apiProvider?: string;
  model?: string;
}

export interface DetectionResponse {
  aiLikelihood: number;
  humanLikelihood: number;
  classification: Classification;
  confidence: Confidence;
  method: string;
  language: SupportedLanguage;
  explanation: string;
  disclaimer: string;
  metrics: {
    wordCount?: number;
    sentenceCount?: number;
    avgSentenceLength?: number;
    sentenceVariationCV?: number;
    burstinessScore?: number;
    vocabularyDiversity?: number;
    shannonEntropy?: number;
    markerCount?: number;
    [key: string]: any;
  };
  sentenceBreakdown?: SentenceBreakdownItem[];
}

export interface HumanizationRequest {
  text: string;
  level?: HumanizationLevel;
  style?: WritingStyle;
  language?: SupportedLanguage;
  apiKey?: string;
  apiProvider?: string;
  model?: string;
}

export interface HumanizationResponse {
  originalText: string;
  humanizedText: string;
  wordCount: number;
  language: SupportedLanguage;
  level: HumanizationLevel;
  style: WritingStyle;
  engineUsed: string;
  note: string;
}

export interface DocumentExtractionResponse {
  fileName: string;
  fileType: string;
  extractedText: string;
  pageCount: number;
  wordCount: number;
  language: SupportedLanguage;
  warning?: string;
}

export interface DocumentExportRequest {
  text: string;
  format: ExportFormat;
  language?: SupportedLanguage;
  title?: string;
}

export interface UploadedFileItem {
  id: string;
  file: File;
  name: string;
  sizeFormatted: string;
  status: 'pending' | 'uploading' | 'extracted' | 'error';
  extractedResponse?: DocumentExtractionResponse;
  errorMessage?: string;
}
