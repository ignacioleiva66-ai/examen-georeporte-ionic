import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonApp,
  IonBadge,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  cloudDoneOutline,
  cloudOfflineOutline,
  funnelOutline,
  listOutline,
  refreshOutline,
  statsChartOutline,
  trashOutline
} from 'ionicons/icons';
import { OfflineStorageService } from './core/services/offline-storage.service';
import { PeripheralsService } from './core/services/peripherals.service';
import { ReportApiService } from './core/services/report-api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    IonApp,
    IonMenu,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonListHeader,
    IonMenuToggle,
    IonItem,
    IonIcon,
    IonLabel,
    IonBadge,
    IonToggle,
    IonRouterOutlet
  ],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);
  readonly peripherals = inject(PeripheralsService);
  readonly storage = inject(OfflineStorageService);
  private readonly reportApi = inject(ReportApiService);

  constructor() {
    addIcons({
      listOutline,
      addCircleOutline,
      statsChartOutline,
      refreshOutline,
      cloudOfflineOutline,
      cloudDoneOutline,
      funnelOutline,
      trashOutline
    });
  }

  navigateTo(path: string): void {
    void this.router.navigateByUrl(path);
  }

  async syncNow(): Promise<void> {
    const count = await this.reportApi.syncPendingQueue();
    const toast = await this.toastCtrl.create({
      message:
        count > 0
          ? `${count} reporte(s) sincronizado(s) con el servidor.`
          : 'No hay reportes pendientes por sincronizar.',
      duration: 2200,
      color: count > 0 ? 'success' : 'medium',
      position: 'bottom'
    });
    await toast.present();
  }

  toggleSimulatedOffline(checked: boolean): void {
    this.peripherals.setSimulatedOffline(checked);
  }

  async resetDemoCache(): Promise<void> {
    await this.storage.clearCache();
    await this.reportApi.initializeReports();
    const toast = await this.toastCtrl.create({
      message: 'Caché local restablecida y recargada desde la API.',
      duration: 2200,
      color: 'primary',
      position: 'bottom'
    });
    await toast.present();
  }
}
