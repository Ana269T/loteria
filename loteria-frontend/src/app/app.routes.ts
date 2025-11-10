import { Routes } from '@angular/router';
import { SorteosComponent } from './pages/sorteos/sorteos.component';
import { ClienteFormComponent } from './pages/clientes/cliente-form/cliente-form.component';
import { ClienteHistorialComponent } from './pages/clientes/cliente-historial/cliente-historial.component';

export const routes: Routes = [
  { path: '', redirectTo: 'sorteos', pathMatch: 'full' },
  { path: 'sorteos', component: SorteosComponent },
  { path: 'clientes/nuevo', component: ClienteFormComponent },
  { path: 'clientes/historial', component: ClienteHistorialComponent },
];
