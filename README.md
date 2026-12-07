# ContaSys Honduras

Sistema contable web para PYMES. Proyecto universitario de UNICAH.

## Tecnologías

- **Backend:** Node.js, TypeScript (modo estricto), Express 5, Sequelize, MySQL, JWT, Joi, Swagger.
- **Frontend:** React 19, TypeScript, Vite, React Router, Axios, AdminLTE 4 y Bootstrap 5.
- **Gestión:** GitHub (Pull Requests) y ClickUp (Scrum).

## Estructura del proyecto

```text
backend/     API y lógica del servidor
frontend/    Interfaz web (ver frontend/README.md)
docs/        Documentación y evidencia del proyecto
.github/     Configuración de Pull Requests
```

## Requisitos

- Node.js LTS
- MySQL 8
- Git

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/Kenneth-trochez/contasys-honduras.git
cd contasys-honduras
```

### 2. Backend

```bash
cd backend
cp .env.example .env    # completar los datos de conexión a MySQL y JWT_SECRET
npm install
npm run dev             # http://localhost:4000 (se reinicia solo al guardar)
```

El backend está escrito en TypeScript (modo estricto). El código fuente está en `backend/src` (archivos `.ts`) y se compila a `backend/dist`.

| Comando | Qué hace |
| --- | --- |
| `npm run typecheck` | Revisa los tipos sin generar archivos |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm start` | Ejecuta la versión compilada (`dist/server.js`) |
| `npm run db:migrate` | Compila y ejecuta las migraciones de `dist/migrations` |

### 3. Frontend

Desde la raíz del proyecto:

```bash
cd frontend
cp .env.example .env    # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev             # http://localhost:5173
```

## Flujo de trabajo

El proyecto utiliza un Git Flow simplificado:

```text
feature/HU-XX-nombre  →  Pull Request  →  develop  →  Pull Request  →  main
```

### Ramas

- `main`: versión estable del proyecto.
- `develop`: integración del trabajo del equipo.
- `feature/HU-XX-nombre`: rama individual para cada historia o tarea (`fix/...` para correcciones).

No se debe hacer push directamente a `main` ni a `develop`.

### Convención de commits

Los commits deben ser claros, estar en español y relacionarse con la historia correspondiente.

```text
feat(cuentas): agregar creación de cuentas (HU-04)
```

## Seguridad

No subir archivos `.env`, contraseñas, claves privadas ni otros datos sensibles al repositorio. Utilizar los archivos `.env.example` como referencia para configurar el entorno local.

## Equipo

| Integrante | Rol |
| --- | --- |
| Edar Castillo | Product Owner |
| Kenneth Trochez | Scrum Master |
| Henry Viera | Desarrollo |
| Axel Flores | Desarrollo |
| Erick Mencia | Desarrollo |
| Oscar Sánchez | Desarrollo |
| Erick Martínez | Desarrollo |
