import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export type LanguageCode = 'en' | 'si' | 'ta';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private readonly STORAGE_KEY = 'beahuman_lang';
  
  public readonly languages: LanguageOption[] = [
    { code: 'en', label: 'English', nativeLabel: 'English' },
    { code: 'si', label: 'Sinhala', nativeLabel: 'සිංහල' },
    { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' }
  ];

  public currentLang = signal<LanguageCode>('en');
  public translations = signal<Record<string, any>>({});
  public isLoaded = signal<boolean>(false);

  constructor(private http: HttpClient) {
    const saved = localStorage.getItem(this.STORAGE_KEY) as LanguageCode | null;
    const initialLang: LanguageCode = (saved === 'si' || saved === 'ta' || saved === 'en') ? saved : 'en';
    this.setLanguage(initialLang);
  }

  public async setLanguage(lang: LanguageCode): Promise<void> {
    this.currentLang.set(lang);
    localStorage.setItem(this.STORAGE_KEY, lang);
    document.documentElement.lang = lang;

    try {
      // Try public assets path, fallback to standard assets
      const data = await firstValueFrom(
        this.http.get<Record<string, any>>(`/assets/i18n/${lang}.json`)
      );
      this.translations.set(data);
      this.isLoaded.set(true);
    } catch (err) {
      console.warn(`Could not load translations for ${lang}, attempting fallback...`, err);
    }
  }

  public t(key: string, params?: Record<string, string>): string {
    const data = this.translations();
    if (!data || Object.keys(data).length === 0) {
      return key;
    }

    const keys = key.split('.');
    let current: any = data;

    for (const k of keys) {
      if (current && typeof current === 'object' && k in current) {
        current = current[k];
      } else {
        return key; // Fallback to raw key
      }
    }

    if (typeof current !== 'string') {
      return key;
    }

    let result = current;
    if (params) {
      for (const [pKey, pVal] of Object.entries(params)) {
        result = result.replace(new RegExp(`{{${pKey}}}`, 'g'), pVal);
      }
    }

    return result;
  }
}
