import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Sorteo, Billete, Cliente } from '@/app/core/api.service';

@Component({
  selector: 'app-sorteos',
  standalone: true,
  imports: [CommonModule, FormsModule],
    template: `
  <h1>Sorteos</h1>

  <!-- Panel de creación -->
  <div class="card" style="margin-bottom:16px; display:flex; justify-content:space-between; align-items:center;">
    <div class="muted">Gestiona tus sorteos</div>
    <button type="button" class="btn primary" (click)="toggleCrear()">
      {{ showCrear ? 'Cerrar' : 'Nuevo sorteo' }}
    </button>
  </div>

  <!-- Crear sorteo -->
  <section class="card" *ngIf="showCrear" style="margin-bottom:16px">
    <h3>Crear sorteo</h3>
    <form (ngSubmit)="crearSorteo($event)" class="field" style="margin-top:8px">
      <label>Nombre</label>
      <input [(ngModel)]="nuevoNombre" name="nuevoNombre" required autocomplete="off">

      <label>Inicio</label>
      <input [(ngModel)]="fechaInicio" name="fechaInicio" type="date" required>

      <label>Fin</label>
      <input [(ngModel)]="fechaFin" name="fechaFin" type="date" required>

      <button class="btn primary" type="submit">Crear</button>
      <button class="btn" type="button" (click)="showCrear=false">Cancelar</button>
    </form>
    <div class="muted" *ngIf="msgSorteo" style="margin-top:6px">{{msgSorteo}}</div>
  </section>

  <!-- Editar sorteo -->
  <div class="card" *ngIf="modoEditar">
    <h3>Editar sorteo</h3>
    <div class="field" style="gap:10px;flex-wrap:wrap">
      <label>Nombre</label>
      <input [(ngModel)]="edit.nombre" style="width:220px">
      <label>Inicio</label>
      <input type="date" [(ngModel)]="edit.fechaInicio">
      <label>Fin</label>
      <input type="date" [(ngModel)]="edit.fechaFin">
      <button class="btn primary" (click)="guardarEdicion()">Guardar</button>
      <button class="btn" (click)="cancelarEdicion()">Cancelar</button>
    </div>
    <div *ngIf="toast" [style]="toastStyle">{{toast}}</div>
  </div>

  <!-- Selección y generación de billetes -->
  <section class="card" style="margin-bottom:16px">
    <div class="field" *ngIf="sorteos.length; else noSorteos">
      <label>Sorteo</label>
      <select class="form-select" [ngModel]="selectedSorteoId" (ngModelChange)="onSelectSorteo($event)">
        <option [ngValue]="null" disabled>Elige sorteo...</option>
        <option *ngFor="let s of sorteos" [ngValue]="s.id">
          {{s.nombre}} — {{s.fechaInicio}} → {{s.fechaFin}}
        </option>
        </select>
        <!-- a la derecha del select de sorteo -->
        <button class="btn" (click)="abrirEditar()" [disabled]="selectedSorteoId == null">Editar</button>
        <button class="btn" (click)="confirmarEliminar()" [disabled]="selectedSorteoId == null || !puedeEliminar">Eliminar</button>
        <span *ngIf="sorteoSel && vendidosCount>0" class="muted" style="margin-left:8px">(No se puede eliminar: {{vendidosCount}} vendidos)</span>

      <label style="margin-left:12px">Cliente</label>
      <select [(ngModel)]="clienteId">
        <option *ngFor="let c of clientes" [ngValue]="c.id">{{c.nombre}} ({{c.email}})</option>
      </select>
    </div>
    <ng-template #noSorteos>
      <div class="muted">No hay sorteos. Crea uno arriba.</div>
    </ng-template>

    <hr>

    <details>
      <summary class="muted">Generar billetes para el sorteo seleccionado</summary>
      <div class="field" style="margin-top:10px">
        <label>Desde</label>
        <input [(ngModel)]="desde" name="desde" type="number" min="1">
        <label>Hasta</label>
        <input [(ngModel)]="hasta" name="hasta" type="number" min="1">
        <label>Precio</label>
        <input [(ngModel)]="precio" name="precio" type="number" min="0">
        <button class="btn" type="button" [disabled]="selectedSorteoId == null" (click)="generar()">Generar</button>
      </div>
      <div class="muted" *ngIf="msgLote" style="margin-top:6px">{{msgLote}}</div>
    </details>
  </section>

  <!-- Tablas -->
  <section class="grid cols-2" *ngIf="sorteoId">
            <!-- Disponibles -->
    <div class="card">
      <h3>Billetes <span class="muted">DISPONIBLES</span></h3>

      <div class="toolbar">
        <div class="grow field">
          <label>Buscar #</label>
          <input [(ngModel)]="filtroNumero" (ngModelChange)="applyFilter()" (keyup.enter)="applyFilter()" placeholder="ej. 0345">
        </div>

        

        
      </div>

      <!-- Tabla con scroll -->
      <div class="table-wrap">
        <ng-container *ngIf="paged.length; else noDisp">
          <table class="table">
            <thead>
              <tr>
                <th style="width:10%">ID</th>
                <th style="width:30%">Número</th>
                <th style="width:1%"></th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let b of paged">
                <td>{{b.id}}</td>
                <td>{{b.numero}}</td>
                <td>
                  <button class="btn primary" (click)="vender(b)" [disabled]="!clienteId">Vender</button>
                </td>
              </tr>
            </tbody>
          </table>
        </ng-container>
      </div>
    </div>

   
    <ng-template #noDisp>
      <div class="muted">No hay disponibles.</div>
    </ng-template>    <!-- Vendidos -->
    <div class="card">
      <h3>Billetes <span class="muted">VENDIDOS</span></h3>
      <table class="table" *ngIf="vendidos.length; else noVend">
        <thead><tr><th>ID</th><th>Número</th><th>ClienteId</th></tr></thead>
        <tbody>
          <tr *ngFor="let b of vendidos">
            <td>{{b.id}}</td>
            <td>{{b.numero}}</td>
            <td>{{b.clienteId ?? '-'}}
            </td>
          </tr>
        </tbody>
      </table>
      <ng-template #noVend><div class="muted">Aún no hay vendidos.</div></ng-template>
    </div>
  </section>
`
})
export class SorteosComponent implements OnInit {
  // estado
  sorteos: Sorteo[] = [];
  sorteoId?: number;
  selectedSorteoId: number | null = null;

  clientes: Cliente[] = [];
  clienteId?: number;

  disponibles: Billete[] = [];
  vendidos: Billete[] = [];

  // crear sorteo
  nuevoNombre = '';
  fechaInicio = '';
  fechaFin = '';
  msgSorteo = '';

  // generar billetes
  desde = 1;
  hasta = 10;
  precio = 10000;
  msgLote = '';

  // Panel de creación
  showCrear = false;
  // Selección y edición
  sorteoSel?: any;           
  modoEditar = false;
  edit = { id: 0, nombre: '', fechaInicio: '', fechaFin: '' };
  vendidosCount = 0;
  toast = '';
  toastStyle = '';

  toggleCrear() { this.showCrear = !this.showCrear; }

  // Filtros y paginación (disponibles)
  filtroNumero = '';
  page = 1;
  pageSize = 25;
  get filtrados(): Billete[] {
    const q = this.filtroNumero.trim();
    return q ? this.disponibles.filter(b => b.numero.includes(q)) : this.disponibles;
  }
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtrados.length / this.pageSize));
  }
  get paged(): Billete[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filtrados.slice(start, start + this.pageSize);
  }
  setPage(p:number){ this.page = Math.min(this.totalPages, Math.max(1, p)); }
  next(){ this.setPage(this.page + 1); }
  prev(){ this.setPage(this.page - 1); }
  first(){ this.setPage(1); }
  last(){ this.setPage(this.totalPages); }
  applyFilter(){ this.setPage(1); }

  // vender por número rápido
  numeroAVender = '';
  venderPorNumero(){
    const num = this.numeroAVender.trim();
    if (!num) return;
    const billete = this.disponibles.find(b => b.numero === num);
    if (!billete) { alert(`No se encontró el billete ${num} DISPONIBLE.`); return; }
    if (!this.clienteId){ alert('Selecciona un cliente.'); return; }
    this.vender(billete);
    this.numeroAVender = '';
  }

  constructor(private readonly api: ApiService) {}

  ngOnInit() {
    this.refrescarSorteos();
    this.api.listarClientes().subscribe(cs => this.clientes = cs);
  }

  onChangeSorteo(id:any){
    const sid = Number(id||0);
    this.sorteoSel = this.sorteos.find((x:any)=> x.id === sid);
    if (this.sorteoSel) {
      this.api.get(`/sorteos/${this.sorteoSel.id}/vendidos/count`).subscribe((r:any)=>{
        this.vendidosCount = Number(r?.vendidos||0);
      });
    } else {
      this.vendidosCount = 0;
    }
    this.cargarTablas();
  }

  abrirEditar(){
    const s:any = this.sorteoSel; if (!s) return;
    const fi = (s.fechaInicio || s.fecha) ? String(s.fechaInicio || s.fecha).substring(0,10) : '';
    const ff = (s.fechaFin || s.fecha) ? String(s.fechaFin || s.fecha).substring(0,10) : '';
    this.edit = {
      id: s.id,
      nombre: s.nombre,
      fechaInicio: fi,
      fechaFin: ff
    };
    this.modoEditar = true;
  }

  cancelarEdicion(){ this.modoEditar = false; this.toast = ''; }

  guardarEdicion(){
    const s:any = this.sorteoSel; if (!s) return;
    if (this.edit.fechaInicio > this.edit.fechaFin) {
      this.toastErr('La fecha de inicio no puede ser mayor a la fecha fin');
      return;
    }
    const body = {
      nombre: (this.edit.nombre||'').trim(),
      fechaInicio: this.edit.fechaInicio,
      fechaFin: this.edit.fechaFin
    };
    if (!body.nombre || !body.fechaInicio || !body.fechaFin) { this.toastErr('Completa todos los campos'); return; }
    this.api.put(`/sorteos/${this.edit.id}`, body).subscribe({
      next: (resp:any)=>{
        this.toastOk('Sorteo actualizado');
        const i = this.sorteos.findIndex((x:any)=> x.id === resp.id);
        if (i>=0) this.sorteos[i] = resp;
        this.sorteoSel = resp;
        this.modoEditar = false;
      },
      error: (e)=>{
        if ((e?.status||0)===409 && String(e?.error?.message||'').toLowerCase().includes('nombre')) {
          this.toastErr('El nombre del sorteo ya existe');
        } else {
          this.toastErr('No se pudo actualizar');
        }
      }
    });
  }

  confirmarEliminar(){
    const s:any = this.sorteoSel; if (!s) return;
    const ok = confirm(`¿Eliminar el sorteo "${s.nombre}"? (solo si no tiene billetes vendidos)`);
    if(!ok) return;
    this.api.delete(`/sorteos/${s.id}`).subscribe({
      next: ()=>{
        this.toastOk('Sorteo eliminado');
        this.sorteos = this.sorteos.filter((x:any)=> x.id !== s.id);
        this.sorteoSel = undefined; this.sorteoId = undefined as any; this.vendidosCount = 0;
        this.disponibles = []; this.vendidos = [];
      },
      error: (e)=>{
        if ((e?.status||0)===409) this.toastErr('No se puede eliminar: hay billetes vendidos');
        else this.toastErr('No se pudo eliminar');
      }
    });
  }

  get puedeEliminar(): boolean { return !!this.sorteoSel && this.vendidosCount === 0; }

  private toastOk(m:string){ this.toast=m; this.toastStyle='margin-top:8px;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;padding:8px 10px;border-radius:8px;display:inline-block'; setTimeout(()=>this.toast='',2200); }
  private toastErr(m:string){ this.toast=m; this.toastStyle='margin-top:8px;color:#991b1b;background:#fef2f2;border:1px solid #fecaca;padding:8px 10px;border-radius:8px;display:inline-block'; setTimeout(()=>this.toast='',3000); }

  refrescarSorteos() {
    this.api.listarSorteos().subscribe(s => {
      this.sorteos = s;
      if (!this.sorteoId && s.length) {
        this.sorteoId = s[0].id;
      }
      this.cargarTablas();
    });
  }

  cargarTablas() {
    if (!this.sorteoId) { this.sorteoSel = undefined; return; }
    this.sorteoSel = this.sorteos.find((x:any)=> x.id === this.sorteoId);
    this.api.billetesPorSorteo(this.sorteoId, 'DISPONIBLE').subscribe(d => {
      this.disponibles = d;
      this.applyFilter();        // Reinicia la paginación al cambiar datos
    });
    this.api.billetesPorSorteo(this.sorteoId, 'VENDIDO').subscribe(v => this.vendidos = v);
  }

  crearSorteo(ev: Event) {
    ev.preventDefault();
    this.msgSorteo = '';
    if (!this.nuevoNombre || !this.fechaInicio || !this.fechaFin) return;
    if (this.fechaInicio > this.fechaFin) {
      this.msgSorteo = 'Inicio no puede ser mayor que Fin';
      return;
    }
    const body = { nombre: this.nuevoNombre.trim(), fechaInicio: this.fechaInicio, fechaFin: this.fechaFin };
    this.api.post('/sorteos', body).subscribe({
      next: (s:any) => {
        this.toastOk('Sorteo creado');
        this.nuevoNombre = '';
        this.fechaInicio = '';
        this.fechaFin = '';
        this.refrescarSorteos();
        this.showCrear = false;
      },
      error: (e:any) => {
        if ((e?.status||0)===409) this.toastErr('El nombre del sorteo ya existe');
        else this.toastErr('No se pudo crear el sorteo');
      }
    });
  }

  generar() {
    this.msgLote = '';
    if (!this.sorteoId) { this.sorteoSel = undefined; return; }
    this.sorteoSel = this.sorteos.find((x:any)=> x.id === this.sorteoId);
    this.api.generarBilletes(this.sorteoId, {desde:this.desde, hasta:this.hasta, precio:this.precio}).subscribe({
      next: _ => {
        this.msgLote = `Billetes generados (${this.desde}..${this.hasta})`;
        this.cargarTablas();
      },
      error: e => this.msgLote = 'Error: ' + (e?.error?.message ?? e.message)
    });
  }

  vender(b: Billete) {
    if (!this.clienteId) return;
    this.api.vender(b.id, this.clienteId).subscribe({
      next: res => {
        alert(`Vendido: ${res.numero}`);
        this.cargarTablas();
      },
      error: err => alert('No se pudo vender: ' + (err?.error?.message ?? err.message))
    });
  }
  onSelectSorteo(id: number | null) {
    this.selectedSorteoId = id;
    if (id == null) {
      this.resetSeleccion();
      return;
    }
    this.cargarBilletes(id);
  }
  cargarBilletes(id: number) {
    this.sorteoId = id;
    this.onChangeSorteo(id);
  }
  resetSeleccion() {
    this.selectedSorteoId = null;
    this.sorteoId = undefined as any;
    this.sorteoSel = undefined;
    this.vendidosCount = 0;
    this.disponibles = [];
    this.vendidos = [];
  }
}
