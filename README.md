# Panini — maqueta de tienda

Frontend de una tienda de manga hecho con **React + TypeScript + Vite** siguiendo `ESTANDAR_REACT.md`.
La tienda, existencias y compras son de demostración; el catálogo mezcla datos de ejemplo con
imágenes proporcionadas para la maqueta. No hay backend ni compras reales. Es una versión rediseñada
de la idea original, enfocada en la experiencia:

- Catálogo con filtros en acordeón (categoría, estado, precio, formato, presentación, series, autores),
  orden, etiquetas de filtros activos y paginación.
- **Los filtros viven en la URL**: se pueden compartir, recargar y usar con "atrás".
- Detalle con galería, existencias por sucursal, especificaciones y "Continúa con la serie".
- Carrito (panel lateral), lista de deseos y suscripción con validación; todo persiste en `localStorage`.
- Estados de **carga, vacío y error** en cada pantalla.

> La tienda, las compras y los datos transaccionales son de demostración; algunas imágenes y
> nombres de producto corresponden a recursos Panini proporcionados para la maqueta. Para cambiar
> el nombre visible de la tienda: `VITE_APP_NAME` (ver `.env.example`).

## Requisitos

- Node 22.23.5 y npm >=10.8.2 (`nvm install 22.23.5 && nvm use`; ver `.nvmrc`). Comprueba con `node -v` y `npm -v` antes de instalar.

## Primeros pasos

```bash
git init            # necesario para que Husky instale los hooks
npm install         # genera package-lock.json: súbelo a Git
npm run format      # una sola vez: normaliza el formato de los archivos iniciales
npm run verify      # lint + estilos + formato + tipos + pruebas + build + presupuesto
npm run dev         # http://localhost:5173 (DEV_PORT)
```

Para ver el estado de error, busca la palabra `error` en el buscador (el mock lo provoca a propósito).

## Scripts

| Script                       | Qué hace                                                           |
| ---------------------------- | ------------------------------------------------------------------ |
| `dev` / `build` / `preview`  | Servidor local, build (con `tsc -b`) y vista previa                |
| `check`                      | ESLint + Stylelint + Prettier (solo revisa) + `tsc`                |
| `test` / `test:coverage`     | Vitest + Testing Library, con umbrales de cobertura                |
| `perf:budget` / `perf:check` | Presupuesto de bundle sobre `dist/` (`perf:check` construye antes) |
| `verify`                     | Lo mismo que corre CI. No modifica archivos                        |
| `lint:fix` / `format`        | Corrigen archivos                                                  |

## Estructura (capas)

```text
src/
  app/       arranque, router (basename), providers y layout
  pages/     catalogo, detalle, deseos, no-encontrada
  widgets/   cabecera, pie, barra-social, rejilla-mangas (tarjetas), ficha-manga
  features/  catalogo (API mock, filtros, hooks), carrito, lista-deseos, suscripcion
  entities/  manga (tipos, etiquetas, precio, existencias)
  shared/    config (base, runtime, env), lib (texto, paginación), ui (botón, panel, portada…)
  styles/    CSS global (variables)
```

Dirección de dependencias: `app → pages → widgets → features → entities → shared`. ESLint lo hace cumplir
con `no-restricted-imports` y obliga a importar la frontera `index.ts` de cada slice. Las features no se
coordinan entre sí: lo hacen los widgets (por ejemplo, la tarjeta une carrito y deseos).

## Datos mock y cómo conectar una API real

Los productos de muestra se cargan desde `mock-catalogo.ejemplo.json`; las series generadas en
`src/features/catalogo/api/datos/` siguen como extras de demostración. Las imágenes del JSON se buscan
en `public/img/` usando los nombres indicados en `imagenes` (WebP o AVIF); mientras falten, se muestra
una portada temporal con “Imagen próximamente”. Las funciones de `src/features/catalogo/api/catalogoApi.ts` tienen la
forma de un servicio real (asíncronas, con latencia simulada `VITE_MOCK_LATENCY_MS`) y los hooks usan
TanStack Query. Para conectar un backend, reemplaza esas funciones por llamadas HTTP (cliente en
`shared/api`) y valida las respuestas en el borde (Zod).

## Base path y healthcheck

Funciona en `/` y bajo un subpath: `VITE_BASE_HREF=/tienda/ npm run build`. El router usa
`import.meta.env.BASE_URL` como `basename`. `GET {base}/health` devuelve 200 con `OK`.

Pruebas mínimas: `/`, `/health`, `/tienda/`, `/tienda/health` y refrescar una ruta interna (`/manga/...`).

## Configuración

`index.html` carga `config.js` **antes** de la app; `src/shared/config/env.ts` es el único lugar que lee
la configuración (`window.__APP_CONFIG__` con `import.meta.env` de respaldo). Todo es público: no pongas
secretos aquí.

| Variable               | Uso                                            |
| ---------------------- | ---------------------------------------------- |
| `VITE_BASE_HREF`       | Subpath de publicación (se hornea en el build) |
| `VITE_APP_NAME`        | Nombre de la tienda                            |
| `VITE_MOCK_LATENCY_MS` | Latencia simulada de la API mock               |

## Docker

```bash
docker build --build-arg VITE_BASE_HREF=/tienda/ -t panini-store-redesign:1.0.0 .
docker run --rm -p 8083:80 -e VITE_APP_NAME="Mi Tienda" panini-store-redesign:1.0.0   # http://localhost:8083/tienda/health
```

Con Compose: `docker compose -f docker-compose.prod.yml up --build` (producción, `http://localhost:8083`) o
`docker compose -f docker-compose.dev.yml up` (hot reload, `http://localhost:5173`).

Puertos (se cambian en `.env`, ver `.env.example`): `DEV_PORT=5173` para `npm run dev`/`preview` y
`APP_PORT=8083` para el contenedor de `docker-compose.prod.yml`. Son los asignados a este proyecto en la
tabla de puertos de los estándares, así que puede correr a la vez que los demás.

El contenedor regenera `config.js` al iniciar (`docker-entrypoint.sh`, que escribe exactamente las variables
que lee `env.ts`) y luego arranca nginx. Nginx tiene fallback de SPA, `config.js` sin caché y assets con hash
cacheados un año. `docker-compose.dev.yml` es para desarrollo y `docker-compose.prod.yml` para probar la
imagen de producción. Nota: el entrypoint original de nginx (que procesa plantillas) se conserva; el script
propio se instala como `/app-entrypoint.sh` y delega en él.

## Accesibilidad

HTML semántico, un `h1` por pantalla, diálogos nativos `<dialog>` (foco atrapado y Escape), botones de solo
icono con `aria-label`, mensajes de formulario con `role="alert"`, y animaciones solo si el usuario no pidió
reducir el movimiento. `eslint-plugin-jsx-a11y` está activo.

## Diseño de interfaz

Los temas, tokens, patrones de acción y estados, iconografía y validaciones visuales pendientes están
documentados en [`docs/diseno-interfaz.md`](docs/diseno-interfaz.md).
