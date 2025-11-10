# Sistema simple para vender billetes de lotería

Full stack: Spring Boot (Java 17) + H2 + Angular.

## Qué hace
- Crear sorteos y generar sus billetes
- Registrar clientes
- Vender billetes a clientes
- Ver historial de billetes por cliente (con filtro por sorteo)

## Requisitos
- Java 17
- Maven (incluye wrapper)
- Node 18/20/22 y npm

## Cómo correr el backend
- En la carpeta raíz del repo:
- `./mvnw.cmd clean spring-boot:run`
- Consola H2: `http://localhost:8080/h2-console`
- JDBC: `jdbc:h2:mem:loteria`, usuario `sa`, sin contraseña
- Config principal: `src/main/resources/application.yml`

## Cómo correr el frontend
- Ir a `loteria-frontend`:
- `npm install`
- `npm start`
- Abrir `http://localhost:4200`
- El frontend usa un proxy: todo lo de `/api` va a `http://localhost:8080`

## API rápida
- Sorteos
  - `POST /sorteos` body: `{ "nombre": "Sorteo X", "fechaInicio": "2025-12-01", "fechaFin": "2025-12-24" }`
  - `GET /sorteos`
  - `PUT /sorteos/{id}` body igual a crear
  - `DELETE /sorteos/{id}` (solo si no tiene billetes vendidos)
  - `GET /sorteos/{id}/vendidos/count`
  - `POST /sorteos/{id}/billetes` body: `{ "desde": 1, "hasta": 100, "precio": 10000 }`
  - `GET /sorteos/{id}/billetes?estado=DISPONIBLE|VENDIDO` (param opcional)
- Clientes
  - `POST /clientes` body: `{ "nombre": "Ana", "email": "ana@example.com" }`
  - `GET /clientes` (opcional `?q=texto`)
  - `PUT /clientes/{id}` body: `{ "nombre": "...", "email": "..." }`
  - `DELETE /clientes/{id}`
  - `GET /clientes/{id}/billetes` (opcional `?sorteoId=...`)
- Ventas
  - `POST /ventas` body: `{ "billeteId": 123, "clienteId": 5 }`

## Base de datos
- H2 en memoria (se borra al reiniciar)
- Tablas y datos de ejemplo se cargan solos:
  - `src/main/resources/schema.sql`
  - `src/main/resources/data.sql`
- Si quieres ver la data: usa la consola H2

## Tests
- Ejecutar todos: `./mvnw.cmd test`
- Nota H2: `data.sql` carga datos de ejemplo con IDs fijos y al final reinicia los contadores IDENTITY para evitar colisiones cuando los tests insertan nuevos registros.
- Qué validan los tests:
  - Venta: cambia estado a VENDIDO y asigna cliente; impide segunda venta del mismo billete.
  - Sorteo: no permite eliminar si hay billetes vendidos; permite eliminar si no los hay.

## Cómo probar rápido
1) Crea un sorteo (usa `fechaInicio` y `fechaFin`)
2) Genera billetes para ese sorteo (rango y precio)
3) Crea un cliente (nombre + email)
4) Vende un billete (`billeteId` + `clienteId`)
5) Mira el historial del cliente

## Pantallas (frontend)
- Sorteos: ver, crear/editar/eliminar, generar billetes, vender
- Clientes > Nuevo: registrar, buscar, editar, eliminar
- Clientes > Historial: ver billetes por cliente, filtrar por sorteo, exportar CSV

## Errores comunes
- 409 al crear cliente: email ya existe
- 409 al crear/editar sorteo: nombre ya existe
- No elimina sorteo: tiene billetes vendidos
- 404 al vender: IDs no existen (H2 es en memoria)

## Estructura
- Backend (Spring): `src/main/java` y `src/main/resources`
- Frontend (Angular): `loteria-frontend/`
- Proxy dev: `loteria-frontend/proxy.conf.json`



