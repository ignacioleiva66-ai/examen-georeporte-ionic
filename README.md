# GeoReporte — Aplicación Móvil Híbrida (Ionic + Angular + Capacitor)

Aplicación móvil híbrida para el registro, consulta, filtrado y gestión de incidencias urbanas en terreno (*baches en calzada, luminarias apagadas, microbasurales, señalética dañada y fugas de agua*), desarrollada para el **Examen Final (Unidad de Cierre) — Desarrollo de Aplicaciones Móviles (IF206IINF)** del **Instituto Profesional San Sebastián**.

## Datos Académicos
- **Asignatura:** Desarrollo de Aplicaciones Móviles (`IF206IINF` • 6° Trimestre)
- **Profesor:** Vicente Alfonso Zapata Concha
- **Grupo:** Spring
- **Integrantes:**
  - Ignacio Nicolás Leiva C.
  - Daniel Barrera L.
  - Matías Ramírez P.

## Arquitectura y Stack Tecnológico
- **Framework Híbrido:** Ionic 8 + Angular 20 (Standalone Components & Lazy Loading) + TypeScript
- **Contenedor Nativo:** Capacitor 7 (`@capacitor/camera`, `@capacitor/geolocation`, `@capacitor/preferences`, `@capacitor/network`, `@capacitor/haptics`)
- **Pruebas Unitarias:** Jest + `jest-preset-angular`

## APIs Externas Utilizadas
1. **API REST CRUD de Reportes:** `https://jsonplaceholder.typicode.com/posts` (`GET`, `POST`, `PATCH`, `DELETE`) complementada con persistencia local sincronizada (`@capacitor/preferences`).
2. **Geocodificación Inversa (Dirección / Comuna):** OpenStreetMap Nominatim (`https://nominatim.openstreetmap.org/reverse`).
3. **Clima por Coordenadas GPS:** Open-Meteo (`https://api.open-meteo.com/v1/forecast`).

## Instalación y Ejecución

```bash
# 1. Instalar dependencias
npm install --legacy-peer-deps

# 2. Ejecutar servidor de desarrollo web / Ionic
npm start
# o con Ionic CLI:
npx ionic serve

# 3. Ejecutar pruebas unitarias y cobertura
npm test

# 4. Compilar bundle de producción y sincronizar con Android
npm run build
npx cap sync android
```

## Estructura Principal
- `src/app/core/models/report.model.ts`: Modelos e interfaces TypeScript (`Report`, `GeoLocationData`, `CreateReportDto`, `ApiPostDto`).
- `src/app/core/interceptors/api.interceptor.ts`: Interceptor HTTP centralizado (cabeceras, medición de latencia y manejo de errores).
- `src/app/core/services/peripherals.service.ts`: Fachada/Adaptador para Cámara, GPS, Red y Háptica con gestión de permisos.
- `src/app/core/services/report-api.service.ts`: Servicio CRUD + cola *offline-first* y sincronización automática.
- `src/app/core/services/enrichment.service.ts`: Integración con OpenStreetMap Nominatim y Open-Meteo.
- `src/app/core/services/offline-storage.service.ts`: Persistencia local mediante `@capacitor/preferences`.
- `src/app/pages/`: Vistas lazy-loaded (`tabs`, `reports-list`, `report-form`, `report-detail`, `summary`).
