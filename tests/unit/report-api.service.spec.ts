import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OfflineStorageService } from '../../src/app/core/services/offline-storage.service';
import { PeripheralsService } from '../../src/app/core/services/peripherals.service';
import { ReportApiService } from '../../src/app/core/services/report-api.service';

jest.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: jest.fn().mockResolvedValue({ value: null }),
    set: jest.fn().mockResolvedValue(undefined),
    remove: jest.fn().mockResolvedValue(undefined)
  }
}));

jest.mock('@capacitor/network', () => ({
  Network: {
    getStatus: jest.fn().mockResolvedValue({ connected: true, connectionType: 'wifi' }),
    addListener: jest.fn().mockResolvedValue({ remove: jest.fn() })
  }
}));

describe('ReportApiService', () => {
  let service: ReportApiService;
  let httpMock: HttpTestingController;
  let peripherals: PeripheralsService;
  let storage: OfflineStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ReportApiService,
        OfflineStorageService,
        PeripheralsService,
        provideHttpClient(),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(ReportApiService);
    httpMock = TestBed.inject(HttpTestingController);
    peripherals = TestBed.inject(PeripheralsService);
    storage = TestBed.inject(OfflineStorageService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('crea y sincroniza un reporte vía POST cuando está en línea', async () => {
    peripherals.setSimulatedOffline(false);

    const createPromise = service.createReport({
      title: 'Luminaria dañada en esquina',
      description: 'Poste apagado hace 3 días en sector norte',
      category: 'Luminaria apagada',
      priority: 'Alta'
    });

    // Esperamos un microtask para que saveToCache termine antes del POST
    await Promise.resolve();
    await Promise.resolve();

    const postReq = httpMock.expectOne('https://jsonplaceholder.typicode.com/posts');
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ id: 101, userId: 1, title: 'ok', body: 'ok' });

    const created = await createPromise;
    expect(created.syncState).toBe('synced');
    expect(created.remoteId).toBe(101);
  });

  it('encola el reporte localmente si está sin conexión (offline-first)', async () => {
    peripherals.setSimulatedOffline(true);

    const created = await service.createReport({
      title: 'Fuga de agua en vereda',
      description: 'Pérdida continua de agua potable en pasaje',
      category: 'Fuga de agua',
      priority: 'Crítica'
    });

    expect(created.syncState).toBe('pending');
    expect(storage.getPendingCount()).toBe(1);
  });

  it('actualiza estado vía PATCH y elimina vía DELETE', async () => {
    peripherals.setSimulatedOffline(false);
    await storage.saveToCache([
      {
        id: 'rep-10',
        remoteId: 10,
        title: 'Bache',
        description: 'Bache en calzada principal',
        category: 'Bache en calzada',
        priority: 'Media',
        status: 'Pendiente',
        syncState: 'synced',
        createdAt: '2026-12-21T10:00:00Z',
        updatedAt: '2026-12-21T10:00:00Z'
      }
    ]);

    const patchPromise = service.updateReport('rep-10', { status: 'Resuelto' });
    await new Promise((r) => setTimeout(r, 0));
    const patchReq = httpMock.expectOne('https://jsonplaceholder.typicode.com/posts/10');
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({ id: 10 });

    const updated = await patchPromise;
    expect(updated?.status).toBe('Resuelto');

    const delPromise = service.deleteReport('rep-10');
    await new Promise((r) => setTimeout(r, 0));
    const delReq = httpMock.expectOne('https://jsonplaceholder.typicode.com/posts/10');
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush({});

    await delPromise;
    expect(storage.getSnapshot()).toHaveLength(0);
  });
});
