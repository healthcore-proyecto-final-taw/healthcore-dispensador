# Health-Core: dispensador automatizado de farmacia

Nodo 3 del sistema distribuido de telemedicina Health-Core. Simula la máquina de una farmacia donde el paciente escribe el folio y el código de su receta digital, el dispensador revisa su inventario local y le pide al núcleo central surtirla. Cada receta se surte una sola vez: el núcleo decide si es válida y el dispensador solo entrega.

**Demo:** https://healthcore-dispensador.onrender.com

## Arquitectura

```mermaid
flowchart LR
    P[Paciente] --> D[Dispensador<br/>Express + EJS]
    D --> I[(Inventario local<br/>SQLite)]
    D -- X-API-KEY --> N[Núcleo central<br/>Laravel]
    C[Centro clínico<br/>Laravel] -- X-API-KEY --> N
    N --> S[(Supabase<br/>PostgreSQL)]
```

El dispensador solo conoce la API del núcleo y su propio inventario. Nunca se conecta a Supabase.

| Repositorio | Nodo |
|---|---|
| [healthcore-core](https://github.com/healthcore-proyecto-final-taw/healthcore-core) | Núcleo central |
| [healthcore-clinico](https://github.com/healthcore-proyecto-final-taw/healthcore-clinico) | Centro clínico |
| healthcore-dispensador | Dispensador (este repositorio) |

## Tecnologías

| Tecnología | Uso |
|---|---|
| Node.js 22 y Express | Servidor y rutas |
| EJS | Pantallas renderizadas en el servidor |
| better-sqlite3 | Inventario local de los anaqueles |
| dotenv | Variables de entorno |
| Render | Despliegue continuo desde `main` |

## Funcionalidades

- Identificar una receta con su folio y código.
- Mostrar los medicamentos de la receta con la existencia local de cada uno.
- Surtir la receta en el núcleo con una `Idempotency-Key` y descontar el inventario.
- Avisos a pantalla completa: receta no encontrada, ya surtida, vencida, medicamento agotado y núcleo no disponible.
- Interfaz de kiosco con pasos y bandeja de entrega.
- Modo técnico protegido con PIN: anaqueles con su existencia y reabastecimiento.
- Cambio de la API Key desde el modo técnico, con prueba de conexión antes de guardarla.
- Núcleo simulado para trabajar sin conexión al núcleo real.

## Rutas del dispensador

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/` | Pantalla para escribir folio y código |
| POST | `/receta` | Consulta la receta y muestra la existencia local |
| POST | `/surtir` | Surte la receta, descuenta el inventario y muestra la entrega |
| GET | `/tecnico/acceso` | Pantalla del PIN del técnico |
| POST | `/tecnico/acceso` | Valida el PIN y abre la sesión |
| GET | `/tecnico` | Anaqueles (requiere PIN) |
| POST | `/tecnico/reabastecer` | Agrega piezas a un anaquel (requiere PIN) |
| POST | `/tecnico/conexion` | Prueba y guarda una API Key nueva (requiere PIN) |
| POST | `/tecnico/salir` | Cierra la sesión del técnico |
| GET | `/healthz` | Estado del servicio |

## Endpoints del núcleo que usa

Todos con el header `X-API-KEY` de tipo dispensador.

| Método | Ruta | Uso |
|---|---|---|
| GET | `/api/recetas/{folio}?codigo=` | Valida la receta y regresa sus medicamentos |
| POST | `/api/recetas/{folio}/surtir` | Marca la receta como surtida. Header `Idempotency-Key` |

| Código | Aviso que muestra el dispensador |
|---|---|
| 404 | Receta no encontrada |
| 409 | Receta ya surtida o vencida |
| 422 | Medicamento agotado o cobertura insuficiente |
| 502 | El servidor central no está disponible |

## Instalación local

```bash
git clone https://github.com/healthcore-proyecto-final-taw/healthcore-dispensador.git
cd healthcore-dispensador
npm install
cp .env.example .env
npm run dev
```

Abre http://localhost:3000. El inventario se crea en `db/inventario.sqlite` al arrancar. Para reiniciarlo, borra ese archivo y vuelve a correr el servidor.

## Variables de entorno

| Variable | Descripción |
|---|---|
| `PORT` | Puerto local (en Render lo asigna la plataforma) |
| `CORE_URL` | URL del núcleo, sin `/api`. Vacía activa el núcleo simulado |
| `CORE_API_KEY` | API Key de tipo dispensador generada en el núcleo. Se puede reemplazar desde el modo técnico |
| `TECNICO_PIN` | PIN para entrar al modo técnico |

`.env` no se sube al repositorio. Los nombres de las variables están en `.env.example`.

## Modo simulado

Con `CORE_URL` vacía, el dispensador usa dos recetas de prueba:

| Folio | Código | Caso |
|---|---|---|
| `1001` | `A7F3K2` | Se puede surtir |
| `1002` | `B9X4M1` | Tiene un medicamento agotado |

Las recetas simuladas vuelven a estar vigentes al reiniciar el servidor.

## Estructura

```
app.js                  servidor y rutas
routes/web.js           rutas del dispensador
controllers/            receta y modo técnico
services/coreApi.js     llamadas al núcleo con la API Key
services/recetas.js     núcleo real o simulado y adaptación de respuestas
services/mockCore.js    núcleo simulado
middlewares/tecnico.js  PIN y sesión del técnico
db/inventario.js        inventario SQLite
views/                  pantallas EJS
public/estilos.css      estilo de kiosco
```

## Capturas

| Pantalla | |
|---|---|
| Folio y código | ![Inicio](docs/capturas/inicio.png) |
| Receta con existencia | ![Receta](docs/capturas/receta.png) |
| Entrega | ![Entrega](docs/capturas/entrega.png) |
| Receta ya surtida | ![Ya surtida](docs/capturas/ya-surtida.png) |
| Modo técnico | ![Modo técnico](docs/capturas/tecnico.png) |
