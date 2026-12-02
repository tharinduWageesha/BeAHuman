import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  DetectionRequest,
  DetectionResponse,
  DocumentExportRequest,
  DocumentExtractionResponse,
  HumanizationRequest,
  HumanizationResponse,
  HumanizationLevel,
  WritingStyle,
  SupportedLanguage
} from '../models/app.models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  public get baseUrl(): string {
    if (typeof window !== 'undefined') {
      const customApi = localStorage.getItem('beahuman_backend_url');
      if (customApi && customApi.trim()) {
        return customApi.trim().replace(/\/+$/, '');
      }
      const host = window.location.hostname;
      if (host !== 'localhost' && host !== '127.0.0.1') {
        return '/api';
      }
    }
    return 'http://localhost:8080/api';
  }

  constructor(private http: HttpClient) {}

  public analyzeText(request: DetectionRequest): Observable<DetectionResponse> {
    return this.http.post<DetectionResponse>(`${this.baseUrl}/detector/analyze`, request);
  }

  public humanizeText(request: HumanizationRequest): Observable<HumanizationResponse> {
    return this.http.post<HumanizationResponse>(`${this.baseUrl}/humanizer/humanize`, request);
  }

  public extractDocument(file: File): Observable<DocumentExtractionResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<DocumentExtractionResponse>(`${this.baseUrl}/documents/extract`, formData);
  }

  public humanizeDocument(
    file: File,
    level: HumanizationLevel,
    style: WritingStyle,
    language: SupportedLanguage
  ): Observable<HumanizationResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('level', level);
    formData.append('style', style);
    formData.append('language', language);
    return this.http.post<HumanizationResponse>(`${this.baseUrl}/documents/humanize`, formData);
  }

  public exportDocument(request: DocumentExportRequest): Observable<Blob> {
    return this.http.post(`${this.baseUrl}/documents/export`, request, {
      responseType: 'blob'
    });
  }

  public checkHealth(): Observable<any> {
    return this.http.get(`${this.baseUrl}/health`);
  }
}
