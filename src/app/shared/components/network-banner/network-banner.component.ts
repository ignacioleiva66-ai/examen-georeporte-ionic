import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { IonChip, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cloudDoneOutline, cloudOfflineOutline } from 'ionicons/icons';
import { OfflineStorageService } from '../../../core/services/offline-storage.service';
import { PeripheralsService } from '../../../core/services/peripherals.service';

@Component({
  selector: 'app-network-banner',
  standalone: true,
  imports: [CommonModule, IonChip, IonIcon, IonLabel],
  template: `
    <div class="banner-wrap" [class.offline]="!(peripherals.isOnline$ | async)">
      <div class="banner-left">
        <ion-icon
          [name]="(peripherals.isOnline$ | async) ? 'cloud-done-outline' : 'cloud-offline-outline'"
        ></ion-icon>
        <span>
          {{
            (peripherals.isOnline$ | async)
              ? 'En línea • Sincronización activa'
              : 'Sin conexión • Guardando en cola local'
          }}
        </span>
      </div>
      @if (storage.getPendingCount() > 0) {
        <ion-chip color="warning" class="pending-chip">
          <ion-label>{{ storage.getPendingCount() }} pendiente(s)</ion-label>
        </ion-chip>
      }
    </div>
  `,
  styles: [
    `
      .banner-wrap {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 16px;
        background: #ecfdf5;
        color: #065f46;
        font-size: 0.82rem;
        font-weight: 600;
        border-bottom: 1px solid #a7f3d0;
      }
      .banner-wrap.offline {
        background: #fff7ed;
        color: #9a3412;
        border-bottom: 1px solid #fed7aa;
      }
      .banner-left {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .pending-chip {
        height: 24px;
        font-size: 0.74rem;
        margin: 0;
      }
    `
  ]
})
export class NetworkBannerComponent {
  readonly peripherals = inject(PeripheralsService);
  readonly storage = inject(OfflineStorageService);

  constructor() {
    addIcons({ cloudDoneOutline, cloudOfflineOutline });
  }
}
