# MicroCred — Plataforma de microcredenciales académicas verificables

Aplicación web para **emitir, gestionar y verificar certificados digitales** de cursos y talleres. Estudiantes, profesores y administradores tienen cada uno su propio panel, y cualquier persona puede comprobar la validez de un certificado desde una página pública de verificación.

Proyecto desarrollado en un hackathon con **React 19, TypeScript, Vite, Tailwind CSS 4 y Supabase**.

## Vista previa

![Portada de MicroCred](docs/rediseno/escritorio-landing.png)

| Verificación pública de certificados | Inicio de sesión |
| --- | --- |
| ![Certificado válido en la página de verificación](docs/rediseno/escritorio-verificar-valido.png) | ![Inicio de sesión](docs/rediseno/escritorio-login.png) |

**Estudiante**

| Explorar cursos | Mis certificados |
| --- | --- |
| ![Explorar cursos](docs/rediseno/escritorio-estudiante-explorar.png) | ![Certificados del estudiante](docs/rediseno/escritorio-estudiante-certificados.png) |

**Profesor**

| Mis cursos | Solicitudes de inscripción |
| --- | --- |
| ![Cursos del profesor](docs/rediseno/escritorio-profesor-cursos.png) | ![Solicitudes de inscripción](docs/rediseno/escritorio-profesor-solicitudes.png) |

**Administrador**

| Panel con métricas | Gestión de cursos |
| --- | --- |
| ![Panel del administrador](docs/rediseno/escritorio-admin-panel.png) | ![Gestión de cursos](docs/rediseno/escritorio-admin-cursos.png) |

**Móvil**

| Inicio de sesión | Menú | Solicitudes |
| --- | --- | --- |
| ![Inicio de sesión en móvil](docs/rediseno/movil-login.png) | ![Menú en móvil](docs/rediseno/movil-menu.png) | ![Solicitudes en móvil](docs/rediseno/movil-profesor-solicitudes.png) |

Las capturas usan los datos inventados de la [demo sin Supabase](#ver-la-interfaz-sin-supabase). El resto de pantallas está en [`docs/rediseno/`](docs/rediseno/).

## Funcionalidades

**Público**
- Landing page con acceso a inicio de sesión y registro.
- Verificación de certificados (`/verify`) por código de verificación, código legible o enlace/QR; indica si el certificado es válido, está revocado o no existe, y enlaza al PDF.

**Estudiante**
- Explorar cursos disponibles y solicitar inscripción.
- Ver sus cursos y su estado (pendiente, aprobado, rechazado, completado).
- Consultar sus certificados (verificables mediante QR) y completar su perfil, con barra de progreso. La generación de CV con IA aparece como *próximamente*: aún no está conectada.

**Profesor**
- Gestionar sus cursos y revisar las solicitudes de inscripción.
- Emitir certificados a estudiantes.
- Explorar otros cursos y editar su perfil.

**Administrador**
- Panel con métricas generales.
- Gestión de usuarios (con promoción a profesor) y consulta de cursos y certificados.

## Arquitectura

- **Autenticación y base de datos:** Supabase Auth + PostgreSQL (`profiles`, `courses`, `enrollments`, `certificates`).
- **Lógica en el servidor:** Supabase Edge Functions (`Certificate-Issuance` para emitir y `Verify-Certificate` para validar).
- **Estado global:** `AuthContext` expone usuario, perfil y rol; `ProtectedRoute` restringe cada ruta según `STUDENT`, `PROFESSOR` o `ADMIN`.
- **Datos:** consultas con `@supabase/supabase-js` y `@tanstack/react-query`.
- **UI:** componentes Radix UI estilo shadcn/ui, formularios con `react-hook-form` + `zod`, notificaciones con `sonner`.

La guía de implementación del estado global y los dashboards por rol está en [`IMPLEMENTATION_GUIDE.md`](IMPLEMENTATION_GUIDE.md).

## Ejecutar en local

Requisitos: Node.js 18+ y un proyecto de Supabase con las tablas anteriores (tipos en [`src/types/database.ts`](src/types/database.ts)).

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Crea un archivo `.env` en la raíz:

   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_clave_anonima
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

### Ver la interfaz sin Supabase

[`demo/servidor-demo.mjs`](demo/servidor-demo.mjs) imita la API de Supabase con datos inventados que viven en memoria: al reiniciarlo se pierden los cambios. No hace falta crear el `.env`.

1. En una terminal, inicia el servidor de demostración:

   ```bash
   node demo/servidor-demo.mjs
   ```

2. En otra, inicia la aplicación apuntando a él:

   ```bash
   VITE_SUPABASE_URL=http://localhost:54321 VITE_SUPABASE_ANON_KEY=demo npm run dev
   ```

3. Entra en `/login` con cualquier contraseña y uno de estos correos: `estudiante@demo.test`, `profesor@demo.test` o `admin@demo.test`. En `/verify`, el código `demo-valido` muestra un certificado válido.

## Scripts

```bash
npm run dev      # desarrollo
npm run build    # typecheck + build de producción
npm run lint     # ESLint
npm run preview  # previsualizar el build
```

El despliegue en Vercel está preconfigurado en [`vercel.json`](vercel.json) (SPA con rewrites a `index.html`).

## Estructura

```
demo/              # imitación local de Supabase para ver la interfaz
docs/rediseno/     # capturas de todas las pantallas
src/
├── backend/       # cliente de Supabase
├── components/    # layout, rutas protegidas y UI base
├── contexts/      # AuthContext (usuario, perfil, rol)
├── hooks/         # datos del usuario, toasts
├── pages/
│   ├── student/   ├── professor/   ├── admin/
│   └── Landing, Login, Register, VerifyCertificate
└── types/         # tipos de las tablas
```
