import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRow,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { map } from 'rxjs';
import { HttpTelemetryService } from '../../core/interceptors/api.interceptor';
import { OfflineStorageService } from '../../core/services/offline-storage.service';
import { ReportApiService } from '../../core/services/report-api.service';
import { NetworkBannerComponent } from '../../shared/components/network-banner/network-banner.component';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonButton,
    NetworkBannerComponent
  ],
  templateUrl: './summary.page.html',
  styleUrls: ['./summary.page.scss']
})
export class SummaryPage {
  private readonly storage = inject(OfflineStorageService);
  private readonly reportApi = inject(ReportApiService);
  readonly telemetry = inject(HttpTelemetryService);

  readonly stats$ = this.storage.reports$.pipe(
    map((reports) => ({
      total: reports.length,
      pending: reports.filter((r) => r.status === 'Pendiente').length,
      inReview: reports.filter((r) => r.status === 'En revisión').length,
      resolved: reports.filter((r) => r.status === 'Resuelto').length,
      queued: reports.filter((r) => r.syncState !== 'synced').length
    }))
  );

  syncNow(): void {
    void this.reportApi.syncPendingQueue();
  }
}
