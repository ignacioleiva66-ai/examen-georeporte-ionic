import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { EnrichmentService } from '../../src/app/core/services/enrichment.service';

describe('EnrichmentService', () => {
  let service: EnrichmentService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EnrichmentService, provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(EnrichmentService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('enriquece coordenadas con OpenStreetMap Nominatim y Open-Meteo', async () => {
    const promise = firstValueFrom(
      service.enrichLocation({
        lat: -33.4489,
        lng: -70.6693,
        accuracy: 10,
        timestamp: '2026-12-21T12:00:00Z'
      })
    );

    const nomReq = httpMock.expectOne((r) => r.url.includes('nominatim.openstreetmap.org'));
    nomReq.flush({
      address: { road: 'Alameda', house_number: '1234', municipality: 'Santiago' }
    });

    const meteoReq = httpMock.expectOne((r) => r.url.includes('api.open-meteo.com'));
    meteoReq.flush({
      current_weather: { temperature: 24.5, weathercode: 0 }
    });

    const enriched = await promise;
    expect(enriched.address).toBe('Alameda #1234');
    expect(enriched.commune).toBe('Santiago');
    expect(enriched.weatherTemp).toBe(24.5);
    expect(enriched.weatherDescription).toBe('Despejado');
  });
});
