import { Routes } from '@angular/router';
import { IntegrationComponent } from './modules/integration/components/integration.component';

export const routes: Routes = [
  { path: '', redirectTo: '/integration', pathMatch: 'full' },
  { path: 'integration', component: IntegrationComponent },
  { path: '**', redirectTo: '/integration' }
];
