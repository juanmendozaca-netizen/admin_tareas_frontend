# Administrador de tareas — Frontend (Laravel + Inertia + Vue 3 + TailwindCSS)

SPA construida con **Laravel 12** como servidor de enrutamiento/renderizado vía **Inertia.js**, con **Vue 3** en el cliente y **TailwindCSS** para estilos.

Este proyecto **no tiene lógica de negocio propia ni base de datos de tareas/usuarios**: es un cliente que consume exclusivamente la API del proyecto `backend/` mediante Axios, usando un token **JWT** almacenado en `LocalStorage`.

---

## Requisitos

- PHP >= 8.2
- Composer >= 2.x
- Node.js >= 18 (requerido por Vite para compilar Vue 3 y TailwindCSS)
- SQLite (viene incluido en PHP; no requiere instalar un servidor de base de datos aparte)
- El proyecto `backend/` debe estar corriendo (por defecto en `http://localhost:8000`)

---

## Pasos de instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/juanmendozaca-netizen/admin_tareas_frontend.git frontend
cd frontend

# 2. Instalar dependencias de PHP
composer install

# 3. Instalar dependencias de Node
npm install

# 4. Copiar el archivo de entorno
cp .env.example .env

# 5. Generar la key de la aplicación
php artisan key:generate

# 6. Configurar la base de datos y la URL del backend en .env
#    (ver sección "Variables de entorno necesarias")

# 7. Crear la base de datos en MySQL
mysql -u root -p -e "CREATE DATABASE task_manager_frontend;"

# 8. Ejecutar las migraciones (tablas internas de Laravel, no de negocio)
php artisan migrate
```

---

## Variables de entorno necesarias

| Variable | Descripción | Ejemplo |
|---|---|---|
| `APP_NAME` | Nombre de la aplicación | `Task Manager Frontend` |
| `APP_ENV` | Entorno de ejecución | `local` |
| `APP_KEY` | Key generada por `php artisan key:generate` | *(auto-generada)* |
| `APP_DEBUG` | Modo debug | `true` (solo en desarrollo) |
| `APP_URL` | URL base del frontend | `http://localhost:8001` |
| `DB_CONNECTION` | Driver de base de datos | `mysql` |
| `VITE_API_URL` | URL base de la API del backend, consumida desde Vue/Axios | `http://localhost:8000/api` |

> **Importante:** cualquier variable que deba ser leída desde el navegador (Vue) necesita el prefijo `VITE_`, ya que Vite solo expone al cliente las variables con ese prefijo. Las variables `DB_*` y `APP_*` solo viven en el servidor de Laravel.

---

## Cómo ejecutar el servicio

Se requieren **dos procesos corriendo en paralelo**, en dos terminales distintas:

```bash
# Terminal 1: compilador de assets (Vite)
npm run dev

# Terminal 2: servidor de Laravel
php artisan serve --port=8001
```

> Se usa el puerto `8001` para no chocar con el backend, que corre por defecto en el puerto `8000`.

El frontend queda disponible en `http://localhost:8001`. Asegúrate de que el backend (`http://localhost:8000`) esté corriendo simultáneamente, ya que el frontend no funciona de forma aislada.

Para compilar los assets para producción:

```bash
npm run build
```

---

## Rutas de la aplicación

| Ruta | Protegida | Descripción |
|---|---|---|
| `/login` | No | Formulario de inicio de sesión |
| `/register` | No | Formulario de registro de usuario |
| `/dashboard` | Sí | Métricas de tareas del usuario autenticado |
| `/tasks` | Sí | Listado de tareas con filtros, creación, edición, cambio de estado y eliminación |

La protección de rutas protegidas se realiza mediante un **guard del lado del cliente** (ver "Decisiones Técnicas"), no mediante middleware de servidor, ya que la sesión no vive en Laravel sino en el `LocalStorage` del navegador.

---

## Estructura del proyecto (carpetas relevantes)

```
resources/js/
├── Services/       # Llamadas HTTP puras a la API del backend (sin estado ni lógica de UI)
├── Composables/    # Estado reactivo y lógica de negocio del cliente (equivalente a "hooks" en react)
├── Layouts/        # AppLayout.vue: navbar con usuario autenticado y logout
└── Pages/          # Vistas Inertia: Login, Register, Dashboard, Tasks/Index
```

---

## Decisiones Técnicas

1. **Separación en capas `Services/` y `Composables/` (equivalente a `services/hooks` de React).**
   Los archivos en `Services/` (`authService.js`, `taskService.js`, `dashboardService.js`) contienen únicamente llamadas HTTP puras con Axios, sin estado reactivo. Los archivos en `Composables/` (`useAuth.js`, `useTasks.js`, `useDashboard.js`, `useAuthUser.js`) consumen esos servicios y exponen estado reactivo (`ref`) listo para usarse en los componentes o paginas. Esto mantiene una única responsabilidad por capa: si cambia un endpoint, solo se toca el `Service`; si cambia el comportamiento de la UI, solo se toca el `Composable`.

2. **Autenticación stateless con JWT en LocalStorage, sin usar el sistema de sesiones de Laravel.**
   Aunque el proyecto usa Laravel como base, se eliminó por completo el sistema de autenticación por defecto de Breeze (rutas, controladores y páginas basadas en sesión/cookies). El login real ocurre contra el backend vía Axios, y el token JWT se guarda en `LocalStorage`. Esta decisión implica que la protección de rutas no puede delegarse a un middleware de servidor (`auth`), ya que Laravel-frontend no tiene visibilidad del token. En su lugar, se implementó un **guard global del lado del cliente** mediante el hook `router.on('before', ...)` de Inertia, centralizado en `app.js`, que verifica la existencia del token antes de permitir la navegación a una ruta protegida.

3. **Rutas web sin controladores (closures directas en `routes/web.php`).**
   Dado que las rutas Inertia de este proyecto no ejecutan lógica de negocio ni consultan base de datos (solo entregan el componente Vue correspondiente, y es el propio Vue quien obtiene los datos reales del backend), se optó por closures en vez de crear controladores vacíos. Esto evita archivos sin propósito real y refleja honestamente que el "backend" de este proyecto frontend no tiene responsabilidad sobre los datos de negocio.

4. **Interceptores globales de Axios en `bootstrap.js`.**
   En vez de adjuntar el header `Authorization` manualmente en cada llamada, se configuró un interceptor de request que adjunta el token JWT automáticamente a toda petición saliente, y un interceptor de response que detecta respuestas `401` (token inválido o expirado), limpia el `LocalStorage` y redirige a `/login`. Esto centraliza el manejo de sesión expirada en un solo lugar, evitando repetir esa lógica en cada composable o página.




