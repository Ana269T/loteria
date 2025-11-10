import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormControl, AbstractControl, AsyncValidatorFn } from '@angular/forms';
import { of, timer } from 'rxjs';
import { switchMap, map, catchError } from 'rxjs/operators';
import { ApiService, Cliente } from '@/app/core/api.service';

@Component({
  selector: 'app-cliente-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
  <h1>Clientes</h1>

  <!-- Formulario (crear/editar) -->
  <section class="card">
  <h3>Registrar cliente</h3>

  <form [formGroup]="form" (ngSubmit)="onSubmit()" class="field" style="gap:14px; flex-wrap:wrap">
    <div>
      <label>Nombre</label><br>
      <input formControlName="nombre" placeholder="Ingresa el nombre" autocomplete="off" style="width:260px">
      <div class="muted" *ngIf="form.controls['nombre'].touched && form.controls['nombre'].invalid">
        <small *ngIf="form.controls['nombre'].hasError('required')">El nombre es obligatorio.</small>
        <small *ngIf="form.controls['nombre'].hasError('minlength')">Mínimo 2 caracteres.</small>
      </div>
    </div>

    <div>
      <label>Email</label><br>
      <input formControlName="email" type="email" class="form-control" placeholder="Ingresa el correo" autocomplete="off" style="width:320px">
      <small class="text-danger" *ngIf="form.controls['email'].touched && form.controls['email'].errors?.['duplicado']">Este correo ya esta registrado.</small>
      <small class="text-danger" *ngIf="form.controls['email'].touched && form.controls['email'].errors?.['email']">Formato de email invalido.</small>
      <small class="text-danger" *ngIf="form.controls['email'].touched && form.controls['email'].errors?.['required']">El email es obligatorio.</small>
    </div>

    <button class="btn primary" type="submit" [disabled]="form.invalid || loading">
      {{ loading ? 'Guardando…' : 'Guardar' }}
    </button>
  </form>

  <div *ngIf="toast" [style]="toastStyle">{{ toast }}</div>
</section>

  <!-- Búsqueda -->
  <section class="card" style="margin-bottom:10px">
    <div class="field">
      <label>Buscar</label>
      <input [(ngModel)]="q" name="q" placeholder="Nombre o email" (ngModelChange)="buscar()">
      <button class="btn" type="button" (click)="buscar()">Aplicar</button>
      <button class="btn" type="button" (click)="limpiarBusqueda()">Limpiar</button>
    </div>
  </section>

  <!-- Tabla -->
  <section class="card">
    <table class="table" *ngIf="clientes.length; else vacio">
      <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th style="width:1%"></th></tr></thead>
      <tbody>
        <tr *ngFor="let c of clientes">
          <td>{{c.id}}</td>
          <td>{{c.nombre}}</td>
          <td>{{c.email}}</td>
          <td><button class="btn" (click)="eliminar(c)">Eliminar</button></td>
        </tr>
      </tbody>
    </table>
    <ng-template #vacio><div class="muted">Sin resultados</div></ng-template>
  </section>
  `
})
export class ClienteFormComponent {
  clientes: Cliente[] = [];

  // estado del form
  editId = signal<number|undefined>(undefined);
  form: FormGroup;
  emailCtrl = new FormControl<string>('', {
    validators: [Validators.required, Validators.email],
    asyncValidators: [],
    updateOn: 'change'
  });
  loading = false;
  toast = '';
  toastStyle = '';
  nombre = '';
  email  = '';
  msg    = '';
  private originalEmail?: string;

  // búsqueda
  q = '';

  constructor(private readonly api: ApiService, private readonly fb: FormBuilder) {
    // asigna validador asíncrono ahora que tenemos this.api disponible
    this.emailCtrl.addAsyncValidators(this.emailNoDuplicado());
    this.form = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      email: this.emailCtrl,
    });
    this.cargarLista();
  }

  // VALIDACIONES (mensajes)
  nombreError(ctrl: any){
    if (ctrl.errors?.['required']) return 'Ingresa el nombre';
    if (ctrl.errors?.['minlength']) return 'Mínimo 2 caracteres';
    return 'Nombre inválido';
    }

  emailError(ctrl: any){
    if (ctrl.errors?.['required']) return 'Ingresa el correo';
    if (ctrl.errors?.['pattern']) return 'Formato de correo no válido';
    return 'Correo inválido';
  }

  // CRUD
  guardar(form: any){
    this.msg = '';
    if (form.invalid) { this.msg = 'Corrige los errores'; return; }

    const body = { nombre: this.nombre.trim(), email: this.email.trim() };

    if (this.editId()) {
      // actualizar
      this.api.actualizarCliente(this.editId()!, body).subscribe({
        next: c => { this.msg = `Cliente actualizado: ${c.nombre}`; this.limpiar(); this.cargarLista(); },
        error: e => this.msg = this.msgDeError(e)
      });
    } else {
      // crear
      this.api.registrarCliente(body).subscribe({
        next: c => { this.msg = `Cliente creado: ${c.nombre}`; this.limpiar(); this.cargarLista(); },
        error: e => this.msg = this.msgDeError(e)
      });
    }
  }

  onSubmit(){
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const payload = {
      nombre: this.form.value.nombre.trim(),
      email: this.form.value.email.trim().toLowerCase(),
    };
    // 1) Bloqueo local inmediato (mantener como ayuda rápida)
    if (this.correoExisteLocal(payload.email)) {
      this.form.get('email')!.setErrors({ duplicado: true });
      this.showToast('Correo repetido. No se puede registrar.', false);
      return;
    }
    this.loading = true;
    this.form.get('email')!.setErrors(null);
    const request$ = !this.editId() ? this.api.registrarCliente(payload) : this.api.actualizarCliente(this.editId()!, payload);
    request$.subscribe({
      next: ()=>{
        this.loading = false;
        this.showToast(!this.editId() ? 'Cliente creado correctamente' : 'Cliente actualizado correctamente', true);
        this.form.reset();
        this.form.markAsPristine();
        this.form.markAsUntouched();
        this.recargarLista();
        this.originalEmail = undefined;
      },
      error: (e)=>{
        this.loading = false;
        if (e?.status === 409) {
          this.form.get('email')!.setErrors({ duplicado: true });
          this.emailCtrl.markAsTouched();
          this.showToast('Correo repetido. No se puede registrar.', false);
          return;
        }
        if (this.correoExisteLocal(payload.email)) {
          this.form.get('email')!.setErrors({ duplicado: true });
          this.showToast('Correo repetido. No se puede registrar.', false);
          return;
        }
        this.showToast('Error al crear cliente.', false);
      }
    });
  }

  private showToast(msg: string, ok=true) {
    this.toast = msg;
    this.toastStyle = ok
      ? 'margin-top:8px;color:#065f46;background:#ecfdf5;border:1px solid #a7f3d0;padding:8px 10px;border-radius:8px;display:inline-block'
      : 'margin-top:8px;color:#991b1b;background:#fef2f2;border:1px solid #fecaca;padding:8px 10px;border-radius:8px;display:inline-block';
    setTimeout(()=> this.toast='', 2500);
  }

  // Comprueba en la tabla actual (por si el backend no mandó 409)
  correoExisteLocal(email: string) {
    return (this.clientes || []).some((c: any) => (c.email || '').toLowerCase() === email);
  }

  recargarLista(){ this.cargarLista(); }

  cargarParaEditar(c: Cliente){
    this.editId.set(c.id);
    this.nombre = c.nombre;
    this.email  = c.email;
    this.originalEmail = c.email;
    if (this.form) this.form.patchValue({ nombre: c.nombre, email: c.email });
    this.msg = '';
    window.scrollTo({top:0, behavior:'smooth'});
  }

  eliminar(c: Cliente){
    if (confirm(`¿Eliminar cliente ${c.nombre}?`)) {
      this.api.eliminarCliente(c.id).subscribe({
        next: () => { this.msg = 'Cliente eliminado'; this.cargarLista(); },
        error: e => this.msg = this.msgDeError(e)
      });
    }
  }

  limpiar(){
    this.editId.set(undefined);
    this.nombre = '';
    this.email  = '';
    this.originalEmail = undefined;
    if (this.form) this.form.reset();
  }

  // LISTA & BÚSQUEDA
  cargarLista(){ this.api.listarClientes().subscribe(cs => this.clientes = cs); }
  buscar(){
    const term = this.q?.trim();
    this.api.listarClientes(term || undefined).subscribe(cs => this.clientes = cs);
  }
  limpiarBusqueda(){ this.q = ''; this.cargarLista(); }

  private msgDeError(e:any){
    return e?.error?.message ?? e?.message ?? 'Error';
  }

  // Validador asíncrono con debounce y manejo de errores
  private emailNoDuplicado(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      const value = String(control.value ?? '').trim().toLowerCase();
      if (value === '') return of(null);
      // si estás editando y no cambió el email, no validar duplicado
      if (this.originalEmail && value === this.originalEmail.toLowerCase()) {
        return of(null);
      }
      return timer(300).pipe(
        switchMap(() => this.api.existsEmail(value)),
        map(exists => (exists ? { duplicado: true } : null)),
        catchError(() => of(null))
      );
    };
  }
}



