# MicroCred — Plataforma de microcredenciales académicas verificables

Aplicación web para **emitir, gestionar y verificar certificados digitales** de cursos y talleres. Estudiantes, profesores y administradores tienen cada uno su propio panel, y cualquier persona puede comprobar la validez de un certificado desde una página pública de verificación.

Proyecto desarrollado en un hackathon con **React 19, TypeScript, Vite, Tailwind CSS 4 y Supabase**.

## Vista previa

![Landing](docs/landing.png)

| Verificación pública de certificados | Inicio de sesión |
| --- | --- |
| ![Verificación](docs/verificacion.png) | ![Login](docs/login.png) |

## Funcionalidades

**Público**
- Landing page con acceso a inicio de sesión y registro.
- Verificación de certificados (`/verify`) por código de verificación, código legible o enlace/QR; indica si el certificado es válido, está revocado o no existe, y enlaza al PDF.

**Estudiante**
- Explorar cursos disponibles y solicitar inscripción.
- Ver sus cursos y su estado (pendiente, aprobado, rechazado, completado).
- Consultar sus certificados (verificables mediante QR) y completar su perfil, con barra de progreso. Al completarlo se habilita el botón *Generar CV con IA* (la interfaz está lista; la generación aún no está conectada).

**Profesor**
- Gestionar sus cursos y revisar las solicitudes de inscripción.
- Emitir certificados a estudiantes.
- Explorar otros cursos y editar su perfil.

**Administrador**
- Panel con métricas generales.
- Gestión de usuarios, cursos y certificados (incluida la revocación con motivo).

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
