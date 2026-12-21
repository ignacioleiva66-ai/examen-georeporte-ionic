import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, retry, timeout } from 'rxjs';
import { GeoLocationData } from '../models/report.model';

interface NominatimResponse {
  display_name?: string;
  address?: {
    road?: string;
    house_number?: string;
    suburb?: string;
    city?: string;
    town?: string;
    municipality?: string;
  };
}

interface OpenMeteoResponse {
  current_weather?: {
    temperature: number;
    weathercode: number;
  };
}

@Injectable({ providedIn: 'root' })
export class EnrichmentService {
  private readonly http = inject(HttpClient);

  enrichLocation(location: GeoLocationData): Observable<GeoLocationData> {
    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${location.lat}&lon=${location.lng}&zoom=18&addressdetails=1`;
    const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${location.lat}&longitude=${location.lng}&current_weather=true`;

    const address$ = this.http.get<NominatimResponse>(nominatimUrl).pipe(
      timeout(7000),
      retry({ count: 1, delay: 500 }),
      catchError(() => of(null))
    );

    const weather$ = this.http.get<OpenMeteoResponse>(meteoUrl).pipe(
      timeout(7000),
      retry({ count: 1, delay: 500 }),
      catchError(() => of(null))
    );

    return forkJoin({ address: address$, weather: weather$ }).pipe(
      map(({ address, weather }) => {
        const road = address?.address?.road;
        const number = address?.address?.house_number;
        const commune =
          address?.address?.municipality ||
          address?.address?.city ||
          address?.address?.town ||
          address?.address?.suburb;

        const formattedAddress = road
          ? `${road}${number ? ' #' + number : ''}`
          : address?.display_name?.split(',').slice(0, 2).join(',') || 'Dirección referencial';

        const weatherCode = weather?.current_weather?.weathercode;

        return {
          ...location,
          address: formattedAddress,
          commune: commune || 'Santiago',
          weatherTemp: weather?.current_weather?.temperature,
          weatherCode,
          weatherDescription: this.describeWeatherCode(weatherCode)
        };
      })
    );
  }

  private describeWeatherCode(code?: number): string {
    if (code === undefined) return 'Sin datos';
    if (code === 0) return 'Despejado';
    if (code <= 3) return 'Parcialmente nublado';
    if (code <= 48) return 'Neblina';
    if (code <= 67) return 'Lluvia';
    if (code <= 82) return 'Chubascos';
    return 'Tormenta / Variable';
  }
}
