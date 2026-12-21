import { Preferences } from '@capacitor/preferences';
import { OfflineStorageService } from '../../src/app/core/services/offline-storage.service';
import { Report } from '../../src/app/core/models/report.model';

jest.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: jest.fn(),
    set: jest.fn().mockResolvedValue(undefined),
    remove: jest.fn().mockResolvedValue(undefined)
  }
}));

describe('OfflineStorageService', () => {
  let service: OfflineStorageService;

  const sampleReport: Report = {
    id: 'rep-1',
    title: 'Bache en Av. Providencia',
    description: 'Bache profundo frente al metro',
    category: 'Bache en calzada',
    priority: 'Alta',
    status: 'Pendiente',
    syncState: 'pending',
    createdAt: '2026-12-21T10:00:00Z',
    updatedAt: '2026-12-21T10:00:00Z'
  };

  beforeEach(() => {
    jest.clearAllMocks();
    service = new OfflineStorageService();
  });

  it('carga reportes cacheados desde Capacitor Preferences', async () => {
    (Preferences.get as jest.Mock).mockResolvedValue({ value: JSON.stringify([sampleReport]) });

    const loaded = await service.loadFromCache();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('rep-1');
    expect(service.getPendingCount()).toBe(1);
  });

  it('guarda y limpia caché local correctamente', async () => {
    await service.saveToCache([sampleReport]);
    expect(Preferences.set).toHaveBeenCalled();
    expect(service.getSnapshot()).toHaveLength(1);

    await service.clearCache();
    expect(Preferences.remove).toHaveBeenCalled();
    expect(service.getSnapshot()).toHaveLength(0);
  });
});
