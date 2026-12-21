import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { BehaviorSubject } from 'rxjs';
import { Report } from '../models/report.model';

const CACHE_KEY = 'georeporte_reports_cache_v1';

@Injectable({ providedIn: 'root' })
export class OfflineStorageService {
  private readonly reportsSubject = new BehaviorSubject<Report[]>([]);
  readonly reports$ = this.reportsSubject.asObservable();

  async loadFromCache(): Promise<Report[]> {
    try {
      const { value } = await Preferences.get({ key: CACHE_KEY });
      if (!value) {
        return [];
      }
      const parsed = JSON.parse(value) as Report[];
      this.reportsSubject.next(parsed);
      return parsed;
    } catch {
      return [];
    }
  }

  async saveToCache(reports: Report[]): Promise<void> {
    this.reportsSubject.next(reports);
    await Preferences.set({
      key: CACHE_KEY,
      value: JSON.stringify(reports)
    });
  }

  getSnapshot(): Report[] {
    return this.reportsSubject.value;
  }

  getPendingCount(): number {
    return this.reportsSubject.value.filter((r) => r.syncState === 'pending' || r.syncState === 'error').length;
  }

  async clearCache(): Promise<void> {
    this.reportsSubject.next([]);
    await Preferences.remove({ key: CACHE_KEY });
  }
}
