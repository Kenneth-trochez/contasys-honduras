# ContaSys Honduras: frontend

Interfaz web del sistema contable ContaSys Honduras. Se conecta a la API REST del backend (`backend/`) con autenticación JWT.

## Tecnologías

| Herramienta | Para qué se usa |
| --- | --- |
| Vite 8 + React 19 | Servidor de desarrollo y compilación de la aplicación |
| TypeScript 7 (`strict`) | Tipado estricto de todo el código, sin `any` |
| React Router 7 | Rutas, rutas protegidas y carga diferida de pantallas (`React.lazy`) |
| Axios | Cliente HTTP único (`src/api/client.ts`) con el token y el manejo de errores |
| AdminLTE 4 + Bootstrap 5 + Bootstrap Icons | Diseño, componentes visuales y modo oscuro |
| React Hook Form + Zod | Formulario de Usuarios |
| oxlint | Revisión de código (`npm run lint`) |

## Puesta en marcha

Requiere el backend encendido en `http://localhost:4000` (ver el README de la raíz).

```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:4000/api
npm install
npm run dev               # http://localhost:5173
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Revisa los tipos (`tsc -b`) y genera `dist/` |
| `npm run lint` | Revisión con oxlint (debe quedar en 0 advertencias) |
| `npm run preview` | Sirve la versión compilada de `dist/` |

## Estructura

```text
src/
├── api/          Servicios: una función tipada por endpoint (client.ts, auth, usuarios, terceros,
│                 productos, inventario, facturas, cuentas, asientos, reportes)
├── types/        Tipos de datos compartidos (productos, inventario, facturas, usuarios, dashboard)
├── hooks/        Lógica reutilizable con estado (useDashboard, useProductos, useMovimientos,
│                 useFormularioProducto, useFormularioMovimiento, useDebounce…)
├── context/      Sesión: AuthContext (useAuth) y AuthProvider
├── components/   Componentes reutilizables
│   ├── layout/       Navbar, Sidebar y Footer
│   ├── dashboard/    Tarjetas, gráfico y tablas del Dashboard
│   ├── productos/    Tabla, filtros, formulario e imagen de productos
│   └── inventario/   Tabla, filtros y formulario de movimientos
├── layouts/      AdminLayout (menú + contenido)
├── pages/        Una carpeta por módulo: auth, dashboard, perfil, usuarios, terceros, productos,
│                 inventario, facturas, cuentas, asientos, reportes
├── routes/       AppRouter: rutas públicas, rutas protegidas y página 404
└── utils/        Funciones puras (permisos por rol, formatos, cálculos de la vista)
```

## Cómo funciona

**Sesión.** `AuthProvider` guarda el token en `localStorage` y, al abrir la aplicación, lo valida con `GET /auth/me`, así que la sesión se mantiene al recargar la página. `client.ts` agrega `Authorization: Bearer <token>` a cada petición. Si la API responde 401, se cierra la sesión y se vuelve al login. `RutaProtegida` no deja entrar sin sesión y, después del login, regresa a la pantalla que se quería abrir.

**Roles.** `utils/sesion.ts` decide qué ve cada rol. Administrador y contador pueden crear y editar. El auxiliar contable consulta y, además, puede crear terceros. Usuarios es solo para el administrador. Los botones que un rol no puede usar no se muestran, y el backend también bloquea esas acciones (403).

**Errores.** `client.ts` convierte todo error en un `ApiError` con un mensaje en español: el que envía el backend, o "No se pudo conectar con el servidor…" si no hay conexión.

**Estados de cada pantalla.** Cada pantalla muestra un indicador mientras carga y un aviso si no hay datos o si algo falla. Los botones se desactivan y cambian su texto mientras se envía un formulario ("Guardando…"). Al terminar, aparece un mensaje de éxito.

**Formularios.** Todos usan `noValidate`: la validación la hace el propio formulario, con mensajes en español debajo de cada campo (`is-invalid` / `invalid-feedback`) en vez de las burbujas del navegador. Los errores del backend (duplicados, stock insuficiente…) se muestran en una alerta dentro del formulario, que no se cierra.

**Cálculos.** Subtotales, ISV, totales, saldos y stock los calcula el backend; el frontend solo los muestra.

## Normas del equipo

- Una rama por cambio y Pull Request hacia `develop`.
- Antes del PR: `npm run build` y `npm run lint` sin errores ni advertencias.
- Las llamadas a la API van en `src/api` y usan el cliente compartido `client.ts`.
- El CSS de un módulo va bajo su propio prefijo (por ejemplo `.facturas-module`).
- Probar en modo claro y oscuro (AdminLTE sigue el tema del sistema operativo). Para textos secundarios usar `text-body-secondary`, no `text-secondary`.
- Las fechas viajan como texto `AAAA-MM-DD`; no convertirlas con `new Date('AAAA-MM-DD')`, que las toma en UTC y en Honduras muestra el día anterior.
