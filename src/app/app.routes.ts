import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs/reportes',
    pathMatch: 'full'
  },
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'reportes',
        loadComponent: () =>
          import('./pages/reports-list/reports-list.page').then((m) => m.ReportsListPage)
      },
      {
        path: 'nuevo',
        loadComponent: () =>
          import('./pages/report-form/report-form.page').then((m) => m.ReportFormPage)
      },
      {
        path: 'resumen',
        loadComponent: () =>
          import('./pages/summary/summary.page').then((m) => m.SummaryPage)
      },
      {
        path: '',
        redirectTo: 'reportes',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: 'reporte/:id',
    loadComponent: () =>
      import('./pages/report-detail/report-detail.page').then((m) => m.ReportDetailPage)
  },
  {
    path: '**',
    redirectTo: 'tabs/reportes'
  }
];
