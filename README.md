# GeoReporte — Aplicación Móvil Híbrida de Incidencias Urbanas

[![Ionic 8](https://img.shields.io/badge/Ionic-8.5-3880FF?logo=ionic&logoColor=white)](https://ionicframework.com/)
[![Angular 20](https://img.shields.io/badge/Angular-20%20Standalone-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![Capacitor 7](https://img.shields.io/badge/Capacitor-7.0-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Jest](https://img.shields.io/badge/Tests-4%20Suites%20%7C%2011%20Passed-15803D?logo=jest&logoColor=white)](https://jestjs.io/)

Aplicación móvil híbrida para el **registro, consulta, filtrado, geolocalización y gestión *offline-first* de incidencias urbanas en terreno** (*baches en calzada, luminarias apagadas, microbasurales, señalética dañada y fugas de agua*), desarrollada para el **Examen Final — Unidad de Cierre** de la asignatura **Desarrollo de Aplicaciones Móviles (`IF206IINF`)**.

---

## Datos Académicos

| Campo | Detalle |
| :--- | :--- |
| **Institución** | Instituto Profesional San Sebastián — Ingeniería en Informática |
| **Asignatura / Código** | Desarrollo de Aplicaciones Móviles (`IF206IINF` • 6° Trimestre) |
| **Profesor** | Vicente Alfonso Zapata Concha |
| **Grupo** | Spring |
| **Integrantes** | Ignacio Nicolás Leiva C., Daniel Barrera L., Matías Ramírez P. |
| **Repositorio** | [https://github.com/ignacioleiva66-ai/examen-georeporte-ionic](https://github.com/ignacioleiva66-ai/examen-georeporte-ionic) |
| **Presentación en Vídeo** | [Ver presentación oral en OneDrive / SharePoint](https://ipciisa-my.sharepoint.com/:v:/r/personal/ignacio_leiva_cordero_estudiante_ipss_cl/_layouts/15/stream.aspx?id=%2Fpersonal%2Fignacio_leiva_cordero_estudiante_ipss_cl%2FDocuments%2Fexamen%20transversal%20desarrollo%20de%20aplicaciones%20mobiles.mp4&share=cQoFk0x2v5_dSps7j4sVVSpMEgUDNtFwRcqBZ3Q7pLUERuShOw&nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJPbmVEcml2ZUZvckJ1c2luZXNzIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXciLCJyZWZlcnJhbFZpZXciOiJNeUZpbGVzTGlua0NvcHkifX0) |

---

## Cobertura de la Rúbrica Oficial (100 Puntos)

| Parte | Indicador Oficial | Evidencia en el Proyecto |
| :--- | :--- | :--- |
| **A.1** | Conceptos fundamentales, arquitectura híbrida y terminología | Capa WebView (`Ionic 8` + `Angular 20`) + `Capacitor 7` Bridge + `AndroidManifest.xml` + *lazy loading* en `src/app/app.routes.ts` |
| **A.2** | Patrones de diseño centrales con ejemplos reales | MVC/MVVM, Componentes reutilizables, Inyección de Dependencias/Singleton, Observer (`RxJS`) y Facade/Adapter (`PeripheralsService`) |
| **A.3** | Comparativa crítica de frameworks móviles | Ionic (+ Capacitor) vs. React Native vs. Flutter (+ referencia nativa Kotlin/Swift) |
| **B.1** | 5 principios básicos de diseño de UI | Jerarquía visual, Balance, Contraste (`>= 4.5:1`), Ritmo y Proporción (`>= 44×44 px`) en `src/theme/variables.scss` y `src/global.scss` |
| **B.2** | Componentes comunes de UI en Ionic | `ion-tabs`, `ion-menu`, `ion-list`, `ion-card`, `ion-searchbar`, `ion-input`/`ion-select`/`ion-textarea`, `ion-button`, `ion-fab`, `ion-back-button` |
| **B.3** | Interfaces intuitivas y experiencia de usuario (UX) | `ion-toast`, `ion-alert` de confirmación, `ion-refresher`, `ion-skeleton-text`, estados vacíos con acciones directas y prevención de envíos duplicados |
| **C.1** | Periféricos del dispositivo, permisos y rendimiento | `@capacitor/camera` (compresión `75%`, `1024px`), `@capacitor/geolocation` (*timeout* + *fallback*), `@capacitor/network`, `@capacitor/haptics` y permisos nativos |
| **D.1** | Integración con servicios web y APIs externas | API REST CRUD (`JSONPlaceholder /posts`) + Geocodificación inversa (**OpenStreetMap Nominatim**) + Clima en tiempo real (**Open-Meteo**) |
| **D.2** | Optimización de red, caché *offline-first* y rendimiento | Cola local en `@capacitor/preferences`, `debounceTime` + `switchMap`, `timeout` + `retry`, `apiInterceptor` (latencia en ms), `ion-infinite-scroll` |
| **E** | Verificación, pruebas automatizadas y emulación | 4 suites Jest (11 pruebas aprobadas), build de producción (`www/`) y plataforma Android (`npx cap add android`) |

---

## Parte A — Arquitectura, Patrones de Diseño y Comparativa

### A.1 Arquitectura Híbrida (Ionic + Angular + Capacitor)
1. **Capa de Interfaz Web (SPA / WebView):** Componentes web encapsulados de Ionic 8 (Shadow DOM con adaptación automática Material Design / iOS) compilados con Angular 20 Standalone Components y cargados bajo demanda (*lazy loading*).
2. **Capa de Servicios y Patrones:** Lógica de negocio desacoplada en servicios singleton (`ReportApiService`, `EnrichmentService`, `OfflineStorageService`, `PeripheralsService`) y un interceptor HTTP funcional (`apiInterceptor`).
3. **Puente Nativo (*Capacitor Bridge*):** Traduce llamadas TypeScript asíncronas a APIs nativas del sistema operativo móvil (Android/iOS) mediante plugins oficiales, declarando permisos en `android/app/src/main/AndroidManifest.xml`.

### A.2 Patrones de Diseño Implementados
- **MVC / MVVM:** Separación estricta entre modelos/DTOs (`src/app/core/models/report.model.ts`), plantillas HTML declarativas y estado reactivo en cada página.
- **Arquitectura basada en Componentes:** Componentes reutilizables desacoplados mediante `@Input()` / `@Output()` (`src/app/shared/components/report-card/report-card.component.ts` y `network-banner.component.ts`).
- **Inyección de Dependencias / Singleton:** Servicios `@Injectable({ providedIn: 'root' })` inyectados con `inject()`.
- **Observer / Programación Reactiva (`RxJS`):** Flujos reactivos con `BehaviorSubject`, `combineLatest`, `debounceTime(350)`, `distinctUntilChanged()`, `switchMap()` y `forkJoin()` en `ReportsListPage` y `EnrichmentService`.
- **Facade / Adapter:** `src/app/core/services/peripherals.service.ts` encapsula el flujo `checkPermissions()` → `requestPermissions()`, manejo de *timeouts* y degradación controlada de `@capacitor/camera`, `@capacitor/geolocation`, `@capacitor/network` y `@capacitor/haptics`.

### A.3 Cuadro Comparativo de Frameworks

| Criterio Técnico | Ionic (+ Capacitor) | React Native | Flutter |
| :--- | :--- | :--- | :--- |
| **Lenguaje / Stack** | TypeScript + HTML/CSS (Angular/React/Vue) | JavaScript / TypeScript + JSX | Dart |
| **Motor de Renderizado** | WebView (DOM + Shadow DOM) | JSI + Componentes nativos reales | Motor gráfico propio Skia / Impeller |
| **Rendimiento Gráfico** | Alto en apps CRUD/formularios; limitado en 3D | Muy alto en UI nativa | Excelente (60–120 fps constantes) |
| **Acceso a Periféricos** | Plugins oficiales Capacitor + puente nativo | Módulos nativos / Expo SDK | Platform Channels / `pub.dev` |
| **Curva de Aprendizaje** | Baja para equipos Web | Media (ecosistema React) | Media (requiere Dart y árbol de widgets) |
| **Multiplataforma** | Android, iOS y Web/PWA con un código | Android e iOS (Web vía `react-native-web`) | Android, iOS, Web y Desktop |

---

## Parte B — Diseño de UI y Experiencia de Usuario (UX)

- **Principios de UI (`src/theme/variables.scss` y `src/global.scss`):**
  - *Jerarquía visual:* encabezados `#1a4b84`, títulos en negrita y badges de estado (`Pendiente`, `En revisión`, `Resuelto`).
  - *Balance y Ritmo:* tarjetas `ion-card` con bordes de `14px`, espaciado consistente (`8px`/`16px`) e iconografía `ionicons`.
  - *Contraste y Proporción:* contraste `>= 4.5:1` sobre fondo claro `#f8fafc` y áreas táctiles mínimas de `44×44 px`.
- **Componentes y Flujos UX:**
  - Navegación por `ion-tabs` (`Reportes`, `Nuevo`, `Resumen`), ruta parametrizada `/reporte/:id` con `ion-back-button` y menú lateral `ion-menu` con simulador *offline* y sincronización manual.
  - Retroalimentación inmediata con `ion-toast`, confirmación destructiva con `ion-alert`, actualización *pull-to-refresh* con `ion-refresher`, carga no bloqueante con `ion-skeleton-text` y estados vacíos accionables.

---

## Parte C — Periféricos y Permisos (`PeripheralsService`)

- **Cámara (`@capacitor/camera`):** Captura desde cámara o galería optimizada a `quality: 75` y resolución máxima `1024×1024 px` para reducir consumo de RAM y tamaño del *payload*.
- **Geolocalización (`@capacitor/geolocation`):** Alta precisión con `timeout: 8000 ms` y *fallback* automático a precisión balanceada (`degraded: true`) para evitar bloqueos en terreno.
- **Red y Háptica (`@capacitor/network`, `@capacitor/haptics`):** Monitor reactivo `isOnline$` y confirmación táctil al capturar o registrar incidencias.
- **Permisos Nativos (`android/app/src/main/AndroidManifest.xml`):** Declaración explícita de `INTERNET`, `ACCESS_NETWORK_STATE`, `CAMERA`, `READ_MEDIA_IMAGES`, `ACCESS_COARSE_LOCATION` y `ACCESS_FINE_LOCATION`.

---

## Parte D — APIs Externas y Optimización

### APIs Consumidas
1. **API REST CRUD de Reportes:** `https://jsonplaceholder.typicode.com/posts` (`GET`, `POST`, `PATCH`, `DELETE`) sincronizada con caché local.
2. **Geocodificación Inversa (Dirección y Comuna):** `https://nominatim.openstreetmap.org/reverse?format=json&lat={lat}&lon={lng}&zoom=18&addressdetails=1`
3. **Clima en Terreno:** `https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lng}&current_weather=true`

### Prácticas de Optimización Implementadas
- **Caché *Offline-First* (`@capacitor/preferences`):** Carga inmediata desde caché al iniciar; en modo sin conexión los reportes quedan marcados como `pending` en cola local y se sincronizan automáticamente al recuperar red.
- **Eficiencia de Red:**
  1. `debounceTime(350)` + `distinctUntilChanged()` + `switchMap()` en el buscador.
  2. `timeout(8000)` y `retry({ count: 2, delay: 800 })` ante fallos transitorios.
  3. Interceptor HTTP (`apiInterceptor`) que inyecta cabeceras comunes, captura errores globales y registra la latencia real en milisegundos (`performance.now()`), visible en vivo en la pestaña **Resumen**.
  4. Paginación incremental con `ion-infinite-scroll` y carga diferida (*lazy loading*) de rutas.
  5. Reducción de *payload* mediante redimensionado y compresión JPEG de fotografías.

---

## Estructura del Proyecto

```text
georeporte-ionic/
├── android/                                  # Proyecto nativo Capacitor (AndroidManifest.xml con permisos)
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── interceptors/api.interceptor.ts
│   │   │   ├── models/report.model.ts
│   │   │   └── services/
│   │   │       ├── enrichment.service.ts
│   │   │       ├── offline-storage.service.ts
│   │   │       ├── peripherals.service.ts
│   │   │       └── report-api.service.ts
│   │   ├── pages/
│   │   │   ├── tabs/tabs.page.ts
│   │   │   ├── reports-list/                 # Listado, buscador, filtros, refresher, infinite-scroll, FAB
│   │   │   ├── report-form/                  # Formulario reactivo + Cámara + GPS + Nominatim/Open-Meteo
│   │   │   ├── report-detail/                # Detalle /reporte/:id + PATCH estado + DELETE con ion-alert
│   │   │   └── summary/                      # KPIs y telemetría HTTP en vivo
│   │   └── shared/components/
│   │       ├── network-banner/
│   │       └── report-card/
│   └── theme/variables.scss                  # Paleta de alto contraste y espaciados UI
├── tests/
│   ├── setup-jest.ts
│   └── unit/                                 # 4 suites Jest (11 pruebas unitarias)
├── capacitor.config.ts
├── jest.config.js
└── package.json
```

---

## Instalación, Pruebas y Ejecución

> **Nota de Empaquetado Limpio:** Este repositorio excluye deliberadamente `node_modules/`, `.angular/`, `www/`, `dist/`, `.gradle/` y `android/app/build/`. Las dependencias se reconstruyen limpiamente con `npm install`.

```bash
# 1. Clonar repositorio e instalar dependencias
git clone https://github.com/ignacioleiva66-ai/examen-georeporte-ionic.git
cd examen-georeporte-ionic
npm install --legacy-peer-deps

# 2. Levantar servidor local de desarrollo (Web / Ionic)
npm start
# o con Ionic CLI:
npx ionic serve

# 3. Ejecutar suite completa de pruebas unitarias y cobertura (Jest)
npm test

# 4. Compilar bundle de producción y sincronizar con Android (Capacitor)
npm run build
npx cap sync android
```
