import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonChip,
  IonIcon,
  IonItem,
  IonLabel,
  IonThumbnail
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cameraOutline,
  chevronForwardOutline,
  cloudDoneOutline,
  cloudUploadOutline,
  locationOutline,
  partlySunnyOutline
} from 'ionicons/icons';
import { Report, ReportStatus } from '../../../core/models/report.model';

@Component({
  selector: 'app-report-card',
  standalone: true,
  imports: [
    CommonModule,
    IonCard,
    IonCardContent,
    IonItem,
    IonThumbnail,
    IonLabel,
    IonBadge,
    IonChip,
    IonIcon
  ],
  template: `
    <ion-card button (click)="selected.emit(report.id)" class="report-card">
      <ion-item lines="none" detail="false">
        <ion-thumbnail slot="start" class="thumb-box">
          @if (report.photoDataUrl) {
            <img [src]="report.photoDataUrl" [alt]="report.title" />
          } @else {
            <div class="thumb-placeholder">
              <ion-icon name="camera-outline"></ion-icon>
            </div>
          }
        </ion-thumbnail>

        <ion-label>
          <div class="top-row">
            <ion-badge [color]="statusColor(report.status)">{{ report.status }}</ion-badge>
            <ion-chip
              [color]="report.syncState === 'synced' ? 'success' : 'warning'"
              class="sync-chip"
            >
              <ion-icon
                [name]="report.syncState === 'synced' ? 'cloud-done-outline' : 'cloud-upload-outline'"
              ></ion-icon>
              <ion-label>{{ report.syncState === 'synced' ? 'Sync' : 'Cola' }}</ion-label>
            </ion-chip>
          </div>

          <h2 class="report-title">{{ report.title }}</h2>
          <p class="report-category">{{ report.category }} • Prioridad {{ report.priority }}</p>
        </ion-label>

        <ion-icon slot="end" name="chevron-forward-outline" color="medium"></ion-icon>
      </ion-item>

      <ion-card-content class="card-meta">
        @if (report.location) {
          <div class="meta-line">
            <ion-icon name="location-outline" color="primary"></ion-icon>
            <span>
              {{ report.location.address || (report.location.lat + ', ' + report.location.lng) }}
              @if (report.location.commune) {
                ({{ report.location.commune }})
              }
            </span>
          </div>
          @if (report.location.weatherTemp !== undefined) {
            <div class="meta-line">
              <ion-icon name="partly-sunny-outline" color="tertiary"></ion-icon>
              <span>{{ report.location.weatherTemp }} °C • {{ report.location.weatherDescription }}</span>
            </div>
          }
        }
      </ion-card-content>
    </ion-card>
  `,
  styles: [
    `
      .report-card {
        margin: 10px 14px;
      }
      .thumb-box {
        --size: 64px;
        --border-radius: 10px;
        overflow: hidden;
      }
      .thumb-placeholder {
        width: 100%;
        height: 100%;
        background: #e2e8f0;
        color: #475569;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
      }
      .top-row {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 4px;
      }
      .sync-chip {
        height: 20px;
        font-size: 0.7rem;
        margin: 0;
        --padding-start: 6px;
        --padding-end: 6px;
      }
      .report-title {
        font-size: 0.98rem;
        font-weight: 700;
        color: var(--ion-color-dark);
        margin: 2px 0;
      }
      .report-category {
        font-size: 0.8rem;
        color: var(--ion-color-medium);
      }
      .card-meta {
        padding-top: 0;
        padding-bottom: 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .meta-line {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.78rem;
        color: #334155;
      }
    `
  ]
})
export class ReportCardComponent {
  @Input({ required: true }) report!: Report;
  @Output() selected = new EventEmitter<string>();

  constructor() {
    addIcons({
      cameraOutline,
      chevronForwardOutline,
      cloudDoneOutline,
      cloudUploadOutline,
      locationOutline,
      partlySunnyOutline
    });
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
}
