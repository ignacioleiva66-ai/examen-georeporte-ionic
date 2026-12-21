import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, catchError, tap, throwError } from 'rxjs';
import { NetworkMetric } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class HttpTelemetryService {
  private readonly metricsSubject = new BehaviorSubject<NetworkMetric[]>([]);
  readonly metrics$ = this.metricsSubject.asObservable();

  record(metric: NetworkMetric): void {
    const updated = [metric, ...this.metricsSubject.value].slice(0, 30);
    this.metricsSubject.next(updated);
  }

  clear(): void {
    this.metricsSubject.next([]);
  }
}

export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const telemetry = inject(HttpTelemetryService);
  const startedAt = performance.now();

  const clonedReq = req.clone({
    setHeaders: {
      'Accept': 'application/json',
      'X-Client-App': 'GeoReporte-Ionic/1.0'
    }
  });

  return next(clonedReq).pipe(
    tap((event) => {
      if (event instanceof HttpResponse) {
        const durationMs = Math.round((performance.now() - startedAt) * 10) / 10;
        telemetry.record({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          method: req.method,
          url: req.url,
          status: event.status,
          durationMs,
          timestamp: new Date().toLocaleTimeString('es-CL')
        });
      }
    }),
    catchError((error: HttpErrorResponse) => {
      const durationMs = Math.round((performance.now() - startedAt) * 10) / 10;
      telemetry.record({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        method: req.method,
        url: req.url,
        status: error.status || 'NETWORK_ERR',
        durationMs,
        timestamp: new Date().toLocaleTimeString('es-CL')
      });
      return throwError(() => error);
    })
  );
};
