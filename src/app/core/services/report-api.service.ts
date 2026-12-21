import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import {
  Observable,
  catchError,
  firstValueFrom,
  map,
  of,
  retry,
  timeout
} from 'rxjs';
import {
  ApiPostDto,
  CreateReportDto,
  Report,
  ReportCategory,
  ReportPriority,
  ReportStatus,
  UpdateReportDto
} from '../models/report.model';
import { OfflineStorageService } from './offline-storage.service';
import { PeripheralsService } from './peripherals.service';

const API_BASE = 'https://jsonplaceholder.typicode.com/posts';

const CATEGORIES: ReportCategory[] = [
  'Bache en calzada',
  'Luminaria apagada',
  'Microbasural',
  'Señalética dañada',
  'Fuga de agua'
];

const PRIORITIES: ReportPriority[] = ['Alta', 'Media', 'Crítica', 'Baja'];
const STATUSES: ReportStatus[] = ['Pendiente', 'En revisión', 'Resuelto'];

@Injectable({ providedIn: 'root' })
export class ReportApiService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(OfflineStorageService);
  private readonly peripherals = inject(PeripheralsService);

  constructor() {
    this.peripherals.isOnline$.subscribe((online) => {
      if (online) {
        void this.syncPendingQueue();
      }
    });
  }

  async initializeReports(limit = 6): Promise<Report[]> {
    const cached = await this.storage.loadFromCache();
    if (cached.length > 0 && !this.peripherals.isOnlineSnapshot()) {
      return cached;
    }

    if (!this.peripherals.isOnlineSnapshot()) {
      return cached;
    }

    try {
      const remote = await firstValueFrom(this.fetchRemoteReports(limit));
      const pendingLocal = cached.filter((r) => r.syncState !== 'synced');
      const merged = [...pendingLocal, ...remote.filter((r) => !pendingLocal.some((p) => p.id === r.id))];
      await this.storage.saveToCache(merged);
      return merged;
    } catch {
      return cached;
    }
  }

  fetchRemoteReports(limit = 6, page = 1): Observable<Report[]> {
    const start = (page - 1) * limit;
    return this.http
      .get<ApiPostDto[]>(`${API_BASE}?_start=${start}&_limit=${limit}`)
      .pipe(
        timeout(8000),
        retry({ count: 2, delay: 800 }),
        map((dtos) => dtos.map((dto, index) => this.mapDtoToReport(dto, start + index))),
        catchError(() => of(this.storage.getSnapshot()))
      );
  }

  async createReport(dto: CreateReportDto): Promise<Report> {
    const now = new Date().toISOString();
    const newReport: Report = {
      id: `rep-${Date.now()}`,
      title: dto.title.trim(),
      description: dto.description.trim(),
      category: dto.category,
      priority: dto.priority,
      status: 'Pendiente',
      photoDataUrl: dto.photoDataUrl,
      location: dto.location,
      syncState: 'pending',
      createdAt: now,
      updatedAt: now
    };

    const current = [newReport, ...this.storage.getSnapshot()];
    await this.storage.saveToCache(current);

    if (!this.peripherals.isOnlineSnapshot()) {
      return newReport;
    }

    return this.pushCreateToApi(newReport);
  }

  async updateReport(id: string, changes: UpdateReportDto): Promise<Report | undefined> {
    const current = this.storage.getSnapshot();
    const target = current.find((r) => r.id === id);
    if (!target) return undefined;

    const updated: Report = {
      ...target,
      ...changes,
      updatedAt: new Date().toISOString(),
      syncState: this.peripherals.isOnlineSnapshot() ? 'synced' : 'pending'
    };

    const nextList = current.map((r) => (r.id === id ? updated : r));
    await this.storage.saveToCache(nextList);

    if (this.peripherals.isOnlineSnapshot()) {
      try {
        const remoteId = target.remoteId ?? 1;
        await firstValueFrom(
          this.http
            .patch<ApiPostDto>(`${API_BASE}/${remoteId}`, {
              title: updated.title,
              body: updated.description
            })
            .pipe(timeout(8000), retry({ count: 1, delay: 500 }))
        );
      } catch {
        const errored = nextList.map((r) => (r.id === id ? { ...r, syncState: 'pending' as const } : r));
        await this.storage.saveToCache(errored);
      }
    }

    return updated;
  }

  async deleteReport(id: string): Promise<void> {
    const current = this.storage.getSnapshot();
    const target = current.find((r) => r.id === id);
    const filtered = current.filter((r) => r.id !== id);
    await this.storage.saveToCache(filtered);

    if (this.peripherals.isOnlineSnapshot() && target?.remoteId) {
      try {
        await firstValueFrom(
          this.http.delete(`${API_BASE}/${target.remoteId}`).pipe(timeout(8000))
        );
      } catch {
        // Mantenemos consistencia local si la API externa falla en DELETE
      }
    }
  }

  async syncPendingQueue(): Promise<number> {
    if (!this.peripherals.isOnlineSnapshot()) return 0;

    const pending = this.storage
      .getSnapshot()
      .filter((r) => r.syncState === 'pending' || r.syncState === 'error');

    let syncedCount = 0;
    for (const report of pending) {
      const result = await this.pushCreateToApi(report);
      if (result.syncState === 'synced') {
        syncedCount++;
      }
    }
    return syncedCount;
  }

  private async pushCreateToApi(report: Report): Promise<Report> {
    try {
      const payload: ApiPostDto = {
        userId: 1,
        title: `[${report.category}] ${report.title}`,
        body: report.description
      };
      const created = await firstValueFrom(
        this.http.post<ApiPostDto>(API_BASE, payload).pipe(
          timeout(8000),
          retry({ count: 2, delay: 800 })
        )
      );

      const syncedReport: Report = {
        ...report,
        remoteId: created.id ?? 101,
        syncState: 'synced'
      };
      const next = this.storage.getSnapshot().map((r) => (r.id === report.id ? syncedReport : r));
      await this.storage.saveToCache(next);
      return syncedReport;
    } catch {
      const failedReport: Report = { ...report, syncState: 'pending' };
      const next = this.storage.getSnapshot().map((r) => (r.id === report.id ? failedReport : r));
      await this.storage.saveToCache(next);
      return failedReport;
    }
  }

  private mapDtoToReport(dto: ApiPostDto, index: number): Report {
    const category = CATEGORIES[index % CATEGORIES.length];
    const priority = PRIORITIES[index % PRIORITIES.length];
    const status = STATUSES[index % STATUSES.length];
    const baseLat = -33.4489 + (index % 5) * 0.0042;
    const baseLng = -70.6693 - (index % 4) * 0.0038;

    return {
      id: `remote-${dto.id ?? index + 1}`,
      remoteId: dto.id,
      title: this.formatTitle(category, index),
      description: dto.body,
      category,
      priority,
      status,
      location: {
        lat: Math.round(baseLat * 1_000_000) / 1_000_000,
        lng: Math.round(baseLng * 1_000_000) / 1_000_000,
        accuracy: 12,
        timestamp: new Date(Date.now() - index * 3_600_000).toISOString(),
        address: `Av. Libertador #${120 + index * 35}`,
        commune: 'Santiago',
        weatherTemp: 21.4,
        weatherDescription: 'Despejado'
      },
      syncState: 'synced',
      createdAt: new Date(Date.now() - index * 3_600_000).toISOString(),
      updatedAt: new Date(Date.now() - index * 1_800_000).toISOString()
    };
  }

  private formatTitle(category: ReportCategory, index: number): string {
    const titles: Record<ReportCategory, string> = {
      'Bache en calzada': 'Hundimiento en pista derecha',
      'Luminaria apagada': 'Poste sin iluminación nocturna',
      'Microbasural': 'Acumulación de escombros en esquina',
      'Señalética dañada': 'Disco Pare inclinado y sin reflectante',
      'Fuga de agua': 'Filtración constante en matriz de vereda'
    };
    return `${titles[category]} (#${index + 1})`;
  }
}
