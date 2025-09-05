# ParkApp (Frontend Next.js)

Proyecto frontend en Next.js (App Router) para búsqueda y reserva de parqueaderos en el Valle de Aburrá. Actualmente funciona 100% en el cliente (sin backend real) usando localStorage para sesión y notificaciones, y datos mock para parqueaderos.

## Tecnologías principales
- Next.js 15 (App Router) y React 19
- TypeScript
- Tailwind CSS 4 + shadcn/ui (componentes locales en `components/ui`)
- Radix UI (Dialog, Menu, etc.)
- Lucide React (iconos)

## Estructura relevante
- `app/`
  - `page.tsx`: landing + modales de login/registro. Si hay usuario, renderiza `Dashboard`.
  - `layout.tsx`: layout global, `AuthProvider` y `Toaster`.
  - `globals.css`: Tailwind 4 y tema.
- `components/`
  - `dashboard.tsx`: home de usuario con búsqueda, filtros, listado y mapa simulado.
  - `login-modal.tsx` y `register-modal.tsx`: autenticación simulada (localStorage).
  - `user-panel.tsx`: panel del usuario (perfil, historial mock, favoritos mock, quejas, feedback, ajustes).
  - `owner-panel.tsx`: panel de propietario (registrar parqueadero, métricas mock).
  - `parking-map.tsx`: mapa simulado (sin Google Maps real).
  - `parking-details.tsx`: detalles del parqueadero, reseñas mock, acciones.
  - `reservation-modal.tsx`: flujo de reserva y pago simulado con recibo descargable.
  - `notification-panel.tsx`: notificaciones desde localStorage.
- `hooks/use-auth.tsx`: contexto de auth en memoria + localStorage.
- `lib/utils.ts`: utilidad `cn`.
- Config: `package.json`, `next.config.mjs`, `postcss.config.mjs`, `tsconfig.json`.

## Qué hace hoy (sin backend)
- Inicio de sesión/registro simulados para 2 tipos: Usuario y Propietario.
- Búsqueda de parqueaderos (mock) por municipio/zona, con filtros y ordenamiento.
- Visualización de lista + “mapa” simulado y detalles.
- Flujo de reserva y pago simulado con cálculo por horas y código de acceso.
- Panel de usuario (historial/favoritos mock, quejas/feedback).
- Panel de propietario (alta de parqueadero, métricas mock).
- Notificaciones en localStorage.

## Scripts y cómo inicializar
Requisitos: Node.js 18+.

Con pnpm (recomendado, hay `pnpm-lock.yaml`):

```powershell
# Instalar dependencias
pnpm install

# Entorno local (opcional)
# New-Item -Path .env.local -ItemType File -Value "NEXT_PUBLIC_API_URL=http://localhost:8080"

# Levantar en desarrollo
pnpm dev
# Abrir http://localhost:3000
```

Con npm (alternativa):

```powershell
npm install
npm run dev
# Abrir http://localhost:3000
```

Build/producción:

```powershell
pnpm build ; pnpm start
# o
npm run build ; npm start
```

> Nota: `next.config.mjs` ignora errores de ESLint/TypeScript durante el build. Tailwind 4 ya está configurado en `postcss.config.mjs`.

## Plan para agregar Base de Datos y Backend en Java (Spring Boot)
A continuación un camino sugerido para pasar de mock/localStorage a un backend real con DB (PostgreSQL).

### 1) Modelo de datos (propuesta)
- users (id, name, email, phone, password_hash, role[user|owner], created_at)
- parkings (id, owner_id→users, name, address, municipality, zone, type[public|private], price_per_hour, total_spots, available_spots, schedule, restrictions, description, lat, lng, created_at)
- parking_features (parking_id, feature[vigilance|covered|valet|electric|pets|24h])
- reservations (id, user_id, parking_id, start_at, end_at, hours, total_amount, status[pending|paid|cancelled], access_code, created_at)
- reviews (id, user_id, parking_id, rating, comment, created_at)
- notifications (id, user_id, type[success|warning|info], title, message, read, created_at)

Relaciones clave: users 1–N parkings; users 1–N reservations; parkings 1–N reservations; parkings N–N features.

### 2) Backend Java (Spring Boot 3.x)
Dependencias:
- spring-boot-starter-web
- spring-boot-starter-security (JWT)
- spring-boot-starter-data-jpa
- spring-boot-starter-validation
- postgresql (driver)
- jjwt (o spring-security-oauth2-jose) para JWT
- springdoc-openapi-ui (Swagger UI opcional)

Estructura (sugerencia):
- domain (entities)
- repository (JPA)
- dto / mapper
- service
- controller (REST)
- config (Security/CORS)

CORS para permitir el frontend local:
- Origin: http://localhost:3000
- Métodos: GET, POST, PUT, PATCH, DELETE
- Headers: Content-Type, Authorization

### 3) Endpoints REST (mínimos)
- Auth:
  - POST /api/auth/register
  - POST /api/auth/login → { accessToken }
  - GET /api/auth/me
- Parkings (público):
  - GET /api/parkings?query=...&type=...&maxPrice=...&features=... (búsqueda/filtrado)
  - GET /api/parkings/{id}
  - GET /api/parkings/{id}/reviews
- Propietario (owner):
  - POST /api/owner/parkings
  - PUT /api/owner/parkings/{id}
  - PATCH /api/owner/parkings/{id}/availability
- Reservas:
  - POST /api/reservations (calcula total, genera `access_code`)
  - GET /api/reservations/mine
  - PATCH /api/reservations/{id} (modificar)
  - POST /api/reservations/{id}/pay (simular o integrar pasarela)
- Notificaciones:
  - GET /api/notifications
  - PATCH /api/notifications/mark-all-read

### 4) Seguridad
- Registro/login con email + password (BCrypt).
- JWT en Authorization: Bearer <token>.
- Roles: USER y OWNER (verificar en endpoints de propietario).

### 5) Integración desde el frontend
Configurar variable de entorno:
- `.env.local` → `NEXT_PUBLIC_API_URL=http://localhost:8080`

Adaptaciones:
- `hooks/use-auth.tsx`: reemplazar localStorage por llamadas a `/api/auth/login`, `/api/auth/register`, `/api/auth/me`. Guardar token en `localStorage`/`cookie` y enviar en `Authorization`.
- `components/dashboard.tsx`: reemplazar `parkingData` mock y la lógica de filtros por `fetch("/api/parkings?...")` al backend.
- `reservation-modal.tsx`: enviar `POST /api/reservations` y `POST /pay` en lugar de `setTimeout` local.
- `notification-panel.tsx`: leer de `/api/notifications` en lugar de localStorage.
- `owner-panel.tsx`: `POST /api/owner/parkings` para alta de parqueaderos y `PATCH` para disponibilidad.

Helpers recomendados:
- Crear un cliente HTTP simple (`lib/api.ts`) que añada `Authorization` y maneje errores 401/403.

### 6) Base de datos
- PostgreSQL recomendado.
- Migraciones con Flyway o Liquibase.
- Índices sugeridos: `parkings(municipality, zone, type)`, `parkings(price_per_hour)`, `reservations(user_id)`, `reservations(parking_id)`.

### 7) Próximos pasos sugeridos
1. Crear el proyecto Spring Boot y las entidades básicas (User, Parking, Reservation).
2. Registrar y autenticar usuarios con JWT.
3. Implementar búsqueda de parqueaderos y detalle.
4. Implementar reservas y notificaciones.
5. Conectar el frontend a la API y retirar mocks/localStorage gradualmente.
6. Agregar pruebas, Swagger y despliegue.

---

Si necesitas, puedo crear los stubs del cliente HTTP en el frontend y un esqueleto de proyecto Spring Boot listo para arrancar.

## Backend creado (fase 1: BD)
Se añadió `backend/parkapp-api` (Spring Boot + Flyway) con el esquema inicial de PostgreSQL. Revisa `backend/README.md` para pasos con pgAdmin y cómo correr migraciones.
