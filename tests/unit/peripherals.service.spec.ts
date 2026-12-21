import { Camera } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Network } from '@capacitor/network';
import { PeripheralsService } from '../../src/app/core/services/peripherals.service';

jest.mock('@capacitor/camera', () => ({
  Camera: {
    checkPermissions: jest.fn(),
    requestPermissions: jest.fn(),
    getPhoto: jest.fn()
  },
  CameraResultType: { DataUrl: 'dataUrl' },
  CameraSource: { Camera: 'CAMERA', Photos: 'PHOTOS' }
}));

jest.mock('@capacitor/geolocation', () => ({
  Geolocation: {
    checkPermissions: jest.fn(),
    requestPermissions: jest.fn(),
    getCurrentPosition: jest.fn()
  }
}));

jest.mock('@capacitor/network', () => ({
  Network: {
    getStatus: jest.fn().mockResolvedValue({ connected: true, connectionType: 'wifi' }),
    addListener: jest.fn().mockResolvedValue({ remove: jest.fn() })
  }
}));

jest.mock('@capacitor/haptics', () => ({
  Haptics: {
    notification: jest.fn().mockResolvedValue(undefined),
    impact: jest.fn().mockResolvedValue(undefined)
  },
  ImpactStyle: { Light: 'LIGHT' },
  NotificationType: { Success: 'SUCCESS' }
}));

describe('PeripheralsService', () => {
  let service: PeripheralsService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new PeripheralsService();
  });

  it('captura foto optimizada cuando los permisos son otorgados', async () => {
    (Camera.checkPermissions as jest.Mock).mockResolvedValue({ camera: 'granted', photos: 'granted' });
    (Camera.getPhoto as jest.Mock).mockResolvedValue({ dataUrl: 'data:image/jpeg;base64,AAA' });

    const res = await service.capturePhoto('camera');
    expect(res.ok).toBe(true);
    expect(res.dataUrl).toBe('data:image/jpeg;base64,AAA');
    expect(Camera.getPhoto).toHaveBeenCalledWith(
      expect.objectContaining({ quality: 75, width: 1024, height: 1024 })
    );
  });

  it('degrada de forma controlada si el permiso de cámara es denegado', async () => {
    (Camera.checkPermissions as jest.Mock).mockResolvedValue({ camera: 'denied', photos: 'denied' });
    (Camera.requestPermissions as jest.Mock).mockResolvedValue({ camera: 'denied', photos: 'denied' });

    const res = await service.capturePhoto('camera');
    expect(res.ok).toBe(false);
    expect(res.error).toContain('Permiso de cámara denegado');
  });

  it('obtiene coordenadas GPS con alta precisión', async () => {
    (Geolocation.checkPermissions as jest.Mock).mockResolvedValue({ location: 'granted' });
    (Geolocation.getCurrentPosition as jest.Mock).mockResolvedValue({
      coords: { latitude: -33.44889, longitude: -70.669265, accuracy: 12.4 },
      timestamp: 1700000000000
    });

    const res = await service.getCurrentPosition();
    expect(res.ok).toBe(true);
    expect(res.location?.lat).toBe(-33.44889);
    expect(res.location?.lng).toBe(-70.669265);
    expect(res.location?.accuracy).toBe(12);
  });

  it('activa fallback GPS si falla el primer intento de alta precisión', async () => {
    (Geolocation.checkPermissions as jest.Mock).mockResolvedValue({ location: 'granted' });
    (Geolocation.getCurrentPosition as jest.Mock)
      .mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValueOnce({
        coords: { latitude: -33.45, longitude: -70.66, accuracy: 45 },
        timestamp: 1700000000000
      });

    const res = await service.getCurrentPosition();
    expect(res.ok).toBe(true);
    expect(res.location?.degraded).toBe(true);
  });

  it('permite simular modo offline desde el servicio', () => {
    expect(Network.getStatus).toHaveBeenCalled();
    service.setSimulatedOffline(true);
    expect(service.isOnlineSnapshot()).toBe(false);
    service.setSimulatedOffline(false);
    expect(service.isOnlineSnapshot()).toBe(true);
  });
});
