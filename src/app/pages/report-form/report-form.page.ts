import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonChip,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonMenuButton,
  IonNote,
  IonRow,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  checkmarkCircleOutline,
  imagesOutline,
  locateOutline,
  partlySunnyOutline,
  trashOutline
} from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';
import {
  GeoLocationData,
  ReportCategory,
  ReportPriority
} from '../../core/models/report.model';
import { EnrichmentService } from '../../core/services/enrichment.service';
import { PeripheralsService } from '../../core/services/peripherals.service';
import { ReportApiService } from '../../core/services/report-api.service';
import { NetworkBannerComponent } from '../../shared/components/network-banner/network-banner.component';

@Component({
  selector: 'app-report-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonNote,
    IonButton,
    IonIcon,
    IonGrid,
    IonRow,
    IonCol,
    IonChip,
    IonLabel,
    IonSpinner,
    NetworkBannerComponent
  ],
  templateUrl: './report-form.page.html',
  styleUrls: ['./report-form.page.scss']
})
export class ReportFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly peripherals = inject(PeripheralsService);
  private readonly enrichment = inject(EnrichmentService);
  private readonly reportApi = inject(ReportApiService);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);

  readonly categories: ReportCategory[] = [
    'Bache en calzada',
    'Luminaria apagada',
    'Microbasural',
    'Señalética dañada',
    'Fuga de agua'
  ];

  readonly priorities: ReportPriority[] = ['Baja', 'Media', 'Alta', 'Crítica'];

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(80)]],
    category: ['Bache en calzada' as ReportCategory, Validators.required],
    priority: ['Alta' as ReportPriority, Validators.required],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(400)]]
  });

  photoDataUrl?: string;
  locationData?: GeoLocationData;
  capturingGps = false;
  saving = false;

  constructor() {
    addIcons({
      cameraOutline,
      imagesOutline,
      locateOutline,
      partlySunnyOutline,
      trashOutline,
      checkmarkCircleOutline
    });
  }

  ionViewWillEnter(): void {
    if (!this.locationData) {
      void this.captureGps(true);
    }
  }

  async takePhoto(source: 'camera' | 'gallery'): Promise<void> {
    const result = await this.peripherals.capturePhoto(source);
    if (result.ok && result.dataUrl) {
      this.photoDataUrl = result.dataUrl;
      await this.presentToast('Fotografía capturada y optimizada.', 'success');
    } else if (result.error) {
      await this.presentToast(result.error, 'warning');
    }
  }

  removePhoto(): void {
    this.photoDataUrl = undefined;
  }

  async captureGps(silent = false): Promise<void> {
    this.capturingGps = true;
    const gps = await this.peripherals.getCurrentPosition();

    if (gps.ok && gps.location) {
      if (this.peripherals.isOnlineSnapshot()) {
        this.locationData = await firstValueFrom(this.enrichment.enrichLocation(gps.location));
      } else {
        this.locationData = gps.location;
      }
      if (!silent) {
        await this.presentToast('Ubicación GPS y clima actualizados.', 'success');
      }
    } else if (!silent && gps.error) {
      await this.presentToast(gps.error, 'warning');
    }

    this.capturingGps = false;
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    try {
      const value = this.form.getRawValue();
      const created = await this.reportApi.createReport({
        title: value.title,
        category: value.category,
        priority: value.priority,
        description: value.description,
        photoDataUrl: this.photoDataUrl,
        location: this.locationData
      });

      await this.peripherals.vibrateSuccess();
      await this.presentToast(
        created.syncState === 'synced'
          ? 'Reporte enviado y sincronizado con el servidor.'
          : 'Sin conexión: reporte guardado en cola local.',
        created.syncState === 'synced' ? 'success' : 'warning'
      );

      this.form.reset({
        title: '',
        category: 'Bache en calzada',
        priority: 'Alta',
        description: ''
      });
      this.photoDataUrl = undefined;
      this.locationData = undefined;
      void this.router.navigateByUrl('/tabs/reportes');
    } finally {
      this.saving = false;
    }
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'danger'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2400,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
}
