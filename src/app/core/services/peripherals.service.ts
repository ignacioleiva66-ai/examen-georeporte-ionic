import { Injectable, OnDestroy } from '@angular/core';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { PluginListenerHandle } from '@capacitor/core';
import { Network } from '@capacitor/network';
import { BehaviorSubject } from 'rxjs';
import { GeoLocationData } from '../models/report.model';

export interface CameraCaptureResult {
  ok: boolean;
  dataUrl?: string;
  error?: string;
}

export interface GpsCaptureResult {
  ok: boolean;
  location?: GeoLocationData;
  error?: string;
}

@Injectable({ providedIn: 'root' })
export class PeripheralsService implements OnDestroy {
  private readonly onlineSubject = new BehaviorSubject<boolean>(true);
  readonly isOnline$ = this.onlineSubject.asObservable();

  private networkListener?: PluginListenerHandle;
  private simulatedOffline = false;

  constructor() {
    this.initNetworkMonitor();
  }

  private async initNetworkMonitor(): Promise<void> {
    try {
      const status = await Network.getStatus();
      if (!this.simulatedOffline) {
        this.onlineSubject.next(status.connected);
      }
      this.networkListener = await Network.addListener('networkStatusChange', (nextStatus) => {
        if (!this.simulatedOffline) {
          this.onlineSubject.next(nextStatus.connected);
        }
      });
    } catch {
      this.onlineSubject.next(typeof navigator !== 'undefined' ? navigator.onLine : true);
    }
  }

  isOnlineSnapshot(): boolean {
    return this.onlineSubject.value;
  }

  setSimulatedOffline(offline: boolean): void {
    this.simulatedOffline = offline;
    this.onlineSubject.next(!offline);
  }

  isSimulatedOffline(): boolean {
    return this.simulatedOffline;
  }

  async capturePhoto(source: 'camera' | 'gallery' = 'camera'): Promise<CameraCaptureResult> {
    try {
      const perms = await Camera.checkPermissions();
      if (perms.camera === 'denied' || perms.photos === 'denied') {
        const requested = await Camera.requestPermissions({ permissions: ['camera', 'photos'] });
        if (requested.camera === 'denied' && source === 'camera') {
          return {
            ok: false,
            error: 'Permiso de cámara denegado. Habilítalo en los ajustes del dispositivo.'
          };
        }
      }

      const photo = await Camera.getPhoto({
        quality: 75,
        width: 1024,
        height: 1024,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos
      });

      if (!photo.dataUrl) {
        return { ok: false, error: 'No se obtuvo imagen desde el dispositivo.' };
      }

      await this.vibrateImpact();
      return { ok: true, dataUrl: photo.dataUrl };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Captura cancelada o cámara no disponible.';
      return { ok: false, error: msg };
    }
  }

  async getCurrentPosition(): Promise<GpsCaptureResult> {
    try {
      const perms = await Geolocation.checkPermissions();
      if (perms.location !== 'granted') {
        const requested = await Geolocation.requestPermissions();
        if (requested.location === 'denied') {
          return {
            ok: false,
            error: 'Permiso de ubicación denegado. Puedes reintentar o activar GPS en Ajustes.'
          };
        }
      }

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 10000
      });

      await this.vibrateImpact();
      return {
        ok: true,
        location: {
          lat: Math.round(pos.coords.latitude * 1_000_000) / 1_000_000,
          lng: Math.round(pos.coords.longitude * 1_000_000) / 1_000_000,
          accuracy: Math.round(pos.coords.accuracy),
          timestamp: new Date(pos.timestamp).toISOString()
        }
      };
    } catch {
      // Fallback controlado ante timeout o ausencia de hardware GPS en escritorio/emulador
      try {
        const fallback = await Geolocation.getCurrentPosition({
          enableHighAccuracy: false,
          timeout: 4000,
          maximumAge: 60000
        });
        return {
          ok: true,
          location: {
            lat: Math.round(fallback.coords.latitude * 1_000_000) / 1_000_000,
            lng: Math.round(fallback.coords.longitude * 1_000_000) / 1_000_000,
            accuracy: Math.round(fallback.coords.accuracy),
            timestamp: new Date(fallback.timestamp).toISOString(),
            degraded: true
          }
        };
      } catch {
        return {
          ok: false,
          error: 'No se pudo obtener señal GPS dentro del tiempo límite.'
        };
      }
    }
  }

  async vibrateSuccess(): Promise<void> {
    try {
      await Haptics.notification({ type: NotificationType.Success });
    } catch {
      // Degradación silenciosa en navegador web
    }
  }

  async vibrateImpact(): Promise<void> {
    try {
      await Haptics.impact({ style: ImpactStyle.Light });
    } catch {
      // Degradación silenciosa en navegador web
    }
  }

  async ngOnDestroy(): Promise<void> {
    await this.networkListener?.remove();
  }
}
