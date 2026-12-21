import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  InfiniteScrollCustomEvent,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonChip,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonInfiniteScroll,
  IonInfiniteScrollContent,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, alertCircleOutline, refreshOutline, syncOutline } from 'ionicons/icons';
import { BehaviorSubject, Subject, combineLatest, debounceTime, distinctUntilChanged, map, switchMap, takeUntil } from 'rxjs';
import { Report, ReportStatus } from '../../core/models/report.model';
import { OfflineStorageService } from '../../core/services/offline-storage.service';
import { ReportApiService } from '../../core/services/report-api.service';
import { NetworkBannerComponent } from '../../shared/components/network-banner/network-banner.component';
import { ReportCardComponent } from '../../shared/components/report-card/report-card.component';

@Component({
  selector: 'app-reports-list',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonButton,
    IonIcon,
    IonContent,
    IonSearchbar,
    IonChip,
    IonLabel,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonCard,
    IonCardContent,
    IonSkeletonText,
    IonInfiniteScroll,
    IonInfiniteScrollContent,
    IonFab,
    IonFabButton,
    NetworkBannerComponent,
    ReportCardComponent
  ],
  templateUrl: './reports-list.page.html',
  styleUrls: ['./reports-list.page.scss']
})
export class ReportsListPage implements OnInit, OnDestroy {
  private readonly reportApi = inject(ReportApiService);
  private readonly storage = inject(OfflineStorageService);
  private readonly router = inject(Router);
  private readonly toastCtrl = inject(ToastController);

  private readonly destroy$ = new Subject<void>();
  private readonly searchSubject = new BehaviorSubject<string>('');
  private readonly statusFilterSubject = new BehaviorSubject<'Todos' | ReportStatus>('Todos');

  readonly filterOptions: Array<'Todos' | ReportStatus> = [
    'Todos',
    'Pendiente',
    'En revisión',
    'Resuelto'
  ];

  selectedStatus: 'Todos' | ReportStatus = 'Todos';
  filteredReports: Report[] = [];
  loading = true;
  currentPage = 1;
  hasMorePages = true;

  constructor() {
    addIcons({ add, syncOutline, refreshOutline, alertCircleOutline });
  }

  ngOnInit(): void {
    combineLatest([
      this.storage.reports$,
      this.searchSubject.pipe(debounceTime(350), distinctUntilChanged()),
      this.statusFilterSubject
    ])
      .pipe(
        switchMap(([reports, query, status]) =>
          this.filterReports$(reports, query, status)
        ),
        takeUntil(this.destroy$)
      )
      .subscribe((result) => {
        this.filteredReports = result;
      });

    void this.loadInitial();
  }

  ionViewWillEnter(): void {
    if (this.storage.getSnapshot().length === 0) {
      void this.loadInitial();
    }
  }

  private filterReports$(reports: Report[], query: string, status: 'Todos' | ReportStatus) {
    const q = query.trim().toLowerCase();
    return new BehaviorSubject(reports).pipe(
      map((items) =>
        items.filter((item) => {
          const matchesStatus = status === 'Todos' || item.status === status;
          const matchesQuery =
            !q ||
            item.title.toLowerCase().includes(q) ||
            item.category.toLowerCase().includes(q) ||
            (item.location?.address?.toLowerCase().includes(q) ?? false);
          return matchesStatus && matchesQuery;
        })
      )
    );
  }

  async loadInitial(): Promise<void> {
    this.loading = true;
    await this.reportApi.initializeReports(6);
    this.loading = false;
  }

  onSearchChange(value: string | null | undefined): void {
    this.searchSubject.next(value ?? '');
  }

  selectStatus(status: 'Todos' | ReportStatus): void {
    this.selectedStatus = status;
    this.statusFilterSubject.next(status);
  }

  clearFilters(): void {
    this.selectedStatus = 'Todos';
    this.searchSubject.next('');
    this.statusFilterSubject.next('Todos');
  }

  async handleRefresh(event: RefresherCustomEvent): Promise<void> {
    this.currentPage = 1;
    this.hasMorePages = true;
    await this.reportApi.initializeReports(6);
    await event.target.complete();
  }

  async loadMore(event: InfiniteScrollCustomEvent): Promise<void> {
    this.currentPage++;
    this.reportApi.fetchRemoteReports(4, this.currentPage).subscribe(async (more) => {
      if (more.length === 0 || this.currentPage >= 4) {
        this.hasMorePages = false;
      } else {
        const existing = this.storage.getSnapshot();
        const unique = more.filter((m) => !existing.some((e) => e.id === m.id));
        if (unique.length > 0) {
          await this.storage.saveToCache([...existing, ...unique]);
        }
      }
      await event.target.complete();
    });
  }

  async syncQueue(): Promise<void> {
    const synced = await this.reportApi.syncPendingQueue();
    const toast = await this.toastCtrl.create({
      message:
        synced > 0
          ? `${synced} reporte(s) sincronizado(s) exitosamente.`
          : 'Datos actualizados.',
      duration: 2000,
      color: 'success',
      position: 'bottom'
    });
    await toast.present();
  }

  openDetail(id: string): void {
    void this.router.navigate(['/reporte', id]);
  }

  goToNew(): void {
    void this.router.navigateByUrl('/tabs/nuevo');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
