import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';

const BASE = '/api'; // usamos el proxy

export interface Sorteo { id:number; nombre:string; fechaInicio:string; fechaFin:string; }
export interface Billete { id:number; numero:string; estado:string; sorteoId:number; clienteId?:number; precio?: number; }
export interface Cliente { id:number; nombre:string; email:string; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  listarSorteos(): Observable<Sorteo[]> {
    return this.http.get<Sorteo[]>(`${BASE}/sorteos`);
  }

  // crea un sorteo
  crearSorteo(body: { nombre: string; fechaInicio: string; fechaFin: string }) {
    return this.http.post<Sorteo>(`${BASE}/sorteos`, body);
  }

  actualizarSorteo(id: number, body: { nombre: string; fechaInicio: string; fechaFin: string }) {
    return this.http.put<Sorteo>(`${BASE}/sorteos/${id}`, body);
  }

  eliminarSorteo(id: number) {
    return this.http.delete<void>(`${BASE}/sorteos/${id}`);
  }
  // Utilidades genéricas
  post(path: string, body: any) {
    return this.http.post<any>(`${BASE}${path}`, body);
  }

  get(path: string) {
    return this.http.get<any>(`${BASE}${path}`);
  }

  // Utilidades genÃ©ricas
  put(path: string, body: any) {
    return this.http.put<any>(`${BASE}${path}`, body);
  }

  delete(path: string) {
    return this.http.delete<any>(`${BASE}${path}`);
  }

  billetesPorSorteo(id:number, estado?:'DISPONIBLE'|'VENDIDO'): Observable<Billete[]> {
    let params = new HttpParams();
    if (estado) params = params.set('estado', estado);
    return this.http.get<Billete[]>(`${BASE}/sorteos/${id}/billetes`, { params });
  }

  // genera billetes para un sorteo
  generarBilletes(sorteoId:number, body:{desde:number; hasta:number; precio:number}) {
    return this.http.post<Billete[]>(`${BASE}/sorteos/${sorteoId}/billetes`, body);
  }

  listarClientes(q?: string): Observable<Cliente[]> {
    const params = q ? new HttpParams().set('q', q) : undefined;
    return this.http.get<Cliente[]>(`${BASE}/clientes`, { params });
  }

  historialCliente(id: number): Observable<Billete[]> {
    return this.http.get<Billete[]>(`${BASE}/clientes/${id}/billetes`);
  }

  // historial de cliente, con filtro opcional por sorteoId
  billetesDeCliente(clienteId: number, sorteoId?: number) {
    const params = sorteoId ? new HttpParams().set('sorteoId', sorteoId) : undefined;
    return this.http.get<Billete[]>(`${BASE}/clientes/${clienteId}/billetes`, { params });
  }

  registrarCliente(body: {nombre: string; email: string}): Observable<Cliente> {
    return this.http.post<Cliente>(`${BASE}/clientes`, body);
  }

  actualizarCliente(id: number, body: { nombre: string; email: string }) {
    return this.http.put<Cliente>(`${BASE}/clientes/${id}`, body);
  }

  eliminarCliente(id: number) {
    return this.http.delete<void>(`${BASE}/clientes/${id}`);
  }

  vender(billeteId:number, clienteId:number): Observable<Billete> {
    return this.http.post<Billete>(`${BASE}/ventas`, { billeteId, clienteId });
  }

  // Verifica existencia de email (para validación rápida en formulario)
  existsEmail(email: string) {
    const e = (email ?? '').trim().toLowerCase();
    if (!e) return of(false);
    return this.http.get<boolean>(`${BASE}/clientes/exists`, { params: { email: e } });
  }
}




