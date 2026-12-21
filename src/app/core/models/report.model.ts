export type ReportStatus = 'Pendiente' | 'En revisión' | 'Resuelto';

export type ReportCategory =
  | 'Bache en calzada'
  | 'Luminaria apagada'
  | 'Microbasural'
  | 'Señalética dañada'
  | 'Fuga de agua';

export type ReportPriority = 'Baja' | 'Media' | 'Alta' | 'Crítica';

export type SyncState = 'synced' | 'pending' | 'error';

export interface GeoLocationData {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: string;
  address?: string;
  commune?: string;
  weatherTemp?: number;
  weatherCode?: number;
  weatherDescription?: string;
  degraded?: boolean;
}

export interface Report {
  id: string;
  remoteId?: number;
  title: string;
  description: string;
  category: ReportCategory;
  priority: ReportPriority;
  status: ReportStatus;
  photoDataUrl?: string;
  location?: GeoLocationData;
  syncState: SyncState;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReportDto {
  title: string;
  description: string;
  category: ReportCategory;
  priority: ReportPriority;
  photoDataUrl?: string;
  location?: GeoLocationData;
}

export interface UpdateReportDto {
  title?: string;
  description?: string;
  category?: ReportCategory;
  priority?: ReportPriority;
  status?: ReportStatus;
}

export interface ApiPostDto {
  id?: number;
  userId: number;
  title: string;
  body: string;
}

export interface NetworkMetric {
  id: string;
  method: string;
  url: string;
  status: number | string;
  durationMs: number;
  timestamp: string;
}
