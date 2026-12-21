import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cloudDoneOutline,
  cloudUploadOutline,
  locationOutline,
  partlySunnyOutline,
  timeOutline,
  trashOutline
} from 'ionicons/icons';
import { Report, ReportStatus } from '../../core/models/report.model';
import { OfflineStorageService } from '../../core/services/offline-storage.service';
import { ReportApiService } from '../../core/services/report-api.service';

@Component({
  selector: 'app-report-detail',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonBadge,
    IonChip,
    IonIcon,
    IonLabel,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonButton
  ],
  templateUrl: './report-detail.page.html',
  styleUrls: ['./report-detail.page.scss']
})
export class ReportDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly storage = inject(OfflineStorageService);
  private readonly reportApi = inject(ReportApiService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);

  report?: Report;
  readonly statuses: ReportStatus[] = ['Pendiente', 'En revisión', 'Resuelto'];

  constructor() {
    addIcons({
      locationOutline,
      partlySunnyOutline,
      timeOutline,
      trashOutline,
      cloudDoneOutline,
      cloudUploadOutline
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.report = this.storage.getSnapshot().find((r) => r.id === id);
    }
  }

  statusColor(status: ReportStatus): string {
    switch (status) {
      case 'Pendiente':
        return 'warning';
      case 'En revisión':
        return 'tertiary';
      case 'Resuelto':
        return 'success';
    }
  }

  async changeStatus(status: ReportStatus): Promise<void> {
    if (!this.report) return;
    const updated = await this.reportApi.updateReport(this.report.id, { status });
    if (updated) {
      this.report = updated;
      const toast = await this.toastCtrl.create({
        message: `Estado actualizado a "${status}".`,
        duration: 2000,
        color: 'success',
        position: 'bottom'
      });
      await toast.present();
    }
  }

  async confirmDelete(): Promise<void> {
    if (!this.report) return;

    const alert = await this.alertCtrl.create({
      header: 'Eliminar incidencia',
      message: `¿Confirmas eliminar "${this.report.title}"? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            if (!this.report) return;
            await this.reportApi.deleteReport(this.report.id);
            const toast = await this.toastCtrl.create({
              message: 'Incidencia eliminada.',
              duration: 2000,
              color: 'medium',
              position: 'bottom'
            });
            await toast.present();
            void this.router.navigateByUrl('/tabs/reportes');
          }
        }
      ]
    });

    await alert.present();
  }
}
