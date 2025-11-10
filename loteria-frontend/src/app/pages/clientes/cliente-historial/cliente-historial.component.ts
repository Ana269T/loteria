import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Cliente, Billete, Sorteo } from '@/app/core/api.service';

@Component({
  standalone: true,
  selector: 'app-cliente-historial',
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Historial por cliente</h1>

    <section class="card">
      <div class="field" style="margin-bottom:10px">
        <label>Cliente</label>
        <select [(ngModel)]="clienteId" (ngModelChange)="cargar()">
          <option *ngFor="let c of clientes" [ngValue]="c.id">{{c.nombre}} ({{c.email}})</option>
        </select>

        <label style="margin-left:12px">Sorteo</label>
        <select [(ngModel)]="filtroSorteoId" (change)="aplicarFiltro()">
          <option [ngValue]="0">Todos</option>
          <option *ngFor="let s of sorteos" [ngValue]="s.id">
            {{ s.nombre }} — {{ s.fechaInicio }} → {{ s.fechaFin }}
          </option>
        </select>

        <button class="btn" type="button" (click)="exportarCSV()" style="margin-left:auto">Exportar CSV</button>
      </div>

      <div class="table-wrap">
        <table class="table" *ngIf="filtrados.length; else vacio">
          <thead>
            <tr>
              <th>ID</th>
              <th>Número</th>
              <th>Estado</th>
              <th>Sorteo</th>
              <th *ngIf="muestraPrecio">Precio</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let b of filtrados">
              <td>{{b.id}}</td>
              <td>{{b.numero}}</td>
              <td>
                <span [style]="b.estado==='VENDIDO' ? 'color:#065f46;background:#ecfdf5;padding:4px 8px;border-radius:999px' : 'color:#92400e;background:#fff7ed;padding:4px 8px;border-radius:999px'">
                  {{b.estado}}
                </span>
              </td>
              <td>{{ etiquetaSorteo(b.sorteoId) }}</td>
              <td *ngIf="muestraPrecio">{{ b.precio | number:'1.0-0' }}</td>
            </tr>
          </tbody>
          <tfoot *ngIf="filtrados.length">
            <tr>
              <td colspan="3"><span class="muted">Total billetes:</span> {{filtrados.length}}</td>
              <td *ngIf="muestraPrecio" colspan="2">
                <span class="muted">Total recaudado:</span> {{ totalPrecio() | number:'1.0-0' }}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <ng-template #vacio><div class="muted">Sin ventas registradas.</div></ng-template>
    </section>
  `
})
export class ClienteHistorialComponent implements OnInit {
  clientes: Cliente[] = [];
  sorteos: Sorteo[] = [];

  clienteId?: number;
  filtroSorteoId: number = 0; 

  billetes: Billete[] = [];
  filtrados: Billete[] = [];

  msg = '';
  muestraPrecio = true;   // ponlo en false si tu API no trae "precio"

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.api.listarClientes().subscribe(cs => {
      this.clientes = cs;
      if (cs.length && !this.clienteId) this.clienteId = cs[0].id;
      this.cargar();
    });
    this.api.listarSorteos().subscribe(ss => this.sorteos = ss);
  }

  cargar() {
    this.msg = '';
    if (!this.clienteId) { this.billetes = this.filtrados = []; return; }
    this.api.billetesDeCliente(this.clienteId).subscribe({
      next: bs => { this.billetes = bs; this.aplicarFiltro(); },
      error: e => { this.msg = e?.error?.message ?? e.message ?? 'Error'; this.billetes = this.filtrados = []; }
    });
  }

  aplicarFiltro() {
    const sid = Number(this.filtroSorteoId || 0);
    this.filtrados = sid
      ? this.billetes.filter(b => Number(b.sorteoId) === sid)
      : [...this.billetes];
  }

  etiquetaSorteo(id:number){
    const s = this.sorteos.find(x => x.id === id);
    return s ? `${s.nombre} - ${s.fechaInicio} -> ${s.fechaFin}` : `Sorteo #${id}`;
  }

  nombreClienteActual(){
    const c = this.clientes.find(x => x.id === this.clienteId);
    return c ? `${c.nombre} — ${c.email}` : '';
  }

  totalPrecio(){
    return this.filtrados.reduce((acc: number, b: Billete) => acc + Number(b.precio ?? 0), 0);
  }

  exportarCSV(){
    const header = ['ID','Numero','Estado','Sorteo', ...(this.muestraPrecio ? ['Precio'] : [])];
    const rows = this.filtrados.map((b:any) => [
      b.id,
      b.numero,
      b.estado,
      this.etiquetaSorteo(b.sorteoId),
      ...(this.muestraPrecio ? [b?.precio ?? ''] : [])
    ]);
    const esc = (v:any) => '"' + String(v).replace(/"/g,'""') + '"';
    const csv = [header, ...rows].map(r => r.map(esc).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `historial_${this.clienteId}_${(this.filtroSorteoId||'todos')}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
