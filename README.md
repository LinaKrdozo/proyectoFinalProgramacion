# Hoteles del Eje — Sistema de gestión para una cadena de hoteles

Aplicación web full stack (cliente/servidor) para administrar los hoteles, habitaciones, clientes y reservas de una cadena hotelera.

**Trabajo final de Programación II — Cliente/Servidor**
Universidad Libre, Seccional Pereira · Facultad de Ingeniería · Semestre 2026-2
Grupo 3: **Lina Margarita Cardozo Rosas**

---

## Vista previa

### Inicio de sesión
Carrusel de fotos a pantalla completa con el formulario en una caja flotante.

![Inicio de sesión](docs/capturas/img1.png)

### Dashboard
Bienvenida con carrusel, tarjetas de resumen, tarjetas por hotel con su ocupación, próximas reservas y habitaciones por tipo.

![Dashboard](docs/capturas/img2.png)

### Gestión de reservas
Tabla con búsqueda, filtro por estado y paginación.

![Reservas](docs/capturas/img3.png)

### Formulario de reserva
Varias habitaciones por reserva, con el total calculado en vivo y la regla de huésped obligatorio para agencias.

![Formulario de reserva](docs/capturas/img4.png)

### Confirmaciones con SweetAlert2
Todas las operaciones que modifican o eliminan datos piden confirmación.

![Confirmación de eliminación](docs/capturas/img5.png)

---

## Tabla de contenido

1. [Tecnologías](#tecnologías)
2. [Funcionalidades](#funcionalidades)
3. [Requisitos previos](#requisitos-previos)
4. [Instalación paso a paso](#instalación-paso-a-paso)
5. [Usuarios de prueba](#usuarios-de-prueba)
6. [Estructura del proyecto](#estructura-del-proyecto)
7. [API REST (resumen)](#api-rest-resumen)
8. [Pruebas con Postman](#pruebas-con-postman)
9. [Solución de problemas](#solución-de-problemas)

---

## Tecnologías

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 18, Vite, TailwindCSS 3, React Router 6, Axios, SweetAlert2, Lucide React |
| **Backend** | Node.js, Express 4, mysql2, bcrypt, jsonwebtoken (JWT), cors, dotenv, nodemon |
| **Base de datos** | MySQL 8 (modelo relacional en 3FN) |

Arquitectura de tres capas:

```
React (Vite) :5173  ──HTTP/JSON (Axios + JWT)──►  Express :3001  ──SQL (mysql2)──►  MySQL :3306
```

---

## Funcionalidades

- **Login seguro** con contraseñas hasheadas con **bcrypt** (10 rounds) y sesión con **JWT** (8 horas).
- **Dashboard** con foto o avatar del usuario, rol, tarjetas de resumen, tarjetas por hotel (ocupación, reservas e ingresos) y próximas reservas.
- **7 módulos CRUD** con tabla paginada, búsqueda, filtros y confirmaciones con **SweetAlert2**:
  hoteles, categorías, tipos de habitación, habitaciones, clientes, usuarios y reservas.
- **Reservas con varias habitaciones**, total calculado en vivo, control de **disponibilidad** (no permite reservar una habitación ocupada en esas fechas) y regla de negocio: **si el cliente es una agencia, el nombre del huésped es obligatorio**.
- **Control de acceso por rol (RBAC)** en el backend (middleware) y en el frontend (menú, botones y rutas):

| Rol | Permisos |
|---|---|
| `admin` | Acceso completo, incluida la gestión de usuarios, categorías y tipos |
| `usuario` | Consulta todo; crea y edita clientes y reservas; no elimina ni configura |

### Registro de usuarios: solo por el administrador

Por la naturaleza del proyecto, **la aplicación no tiene registro público**: no existe una pantalla de "Crear cuenta" en el login. Es un **sistema interno** para el personal de la cadena hotelera, y maneja datos de clientes (documentos de identidad, teléfonos y direcciones) y de reservas que no deben quedar expuestos a cualquier persona.

Por eso, **las cuentas las crea únicamente el usuario administrador**, desde el módulo **Usuarios** (`POST /api/usuarios`, protegido con JWT y rol `admin`):

1. El administrador ingresa el nombre de usuario, la contraseña, el rol y, opcionalmente, la foto de perfil.
2. El backend valida los datos y **hashea la contraseña con bcrypt** (10 rounds) antes de guardarla; nunca se almacena en texto plano.
3. El nuevo usuario ya puede iniciar sesión con sus credenciales.

Así se cumple el registro con hash de contraseña que pide el RF-01 y la gestión de usuarios exclusiva del administrador que pide el RF-05, sin abrir el sistema a personas externas. La pantalla de login lo indica con el aviso *"Acceso exclusivo para personal autorizado"*.

---

## Requisitos previos

Instala lo siguiente antes de empezar:

| Programa | Versión | Comprobar con |
|---|---|---|
| [Node.js](https://nodejs.org/) | 18 o superior | `node -v` |
| npm | viene con Node.js | `npm -v` |
| [Git](https://git-scm.com/) | cualquiera reciente | `git --version` |
| **MySQL 8** | 8.0.16 o superior | `mysql --version` |

Para MySQL puedes usar una instalación local **o** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (recomendado, ver paso 2).

---

## Instalación paso a paso

### 1. Clonar el repositorio

```bash
git clone https://github.com/LinaKrdozo/proyectoFinalProgramacion.git
cd NOMBRE-DEL-REPOSITORIO
```

### 2. Preparar MySQL

**Opción A — Con Docker (recomendado).** Crea un contenedor de MySQL 8 con la contraseña `password` en el puerto 3306:

```bash
docker run -d --name mysql-hoteles -e MYSQL_ROOT_PASSWORD=password -p 3306:3306 mysql:8.0
```

Espera unos 20 segundos a que MySQL termine de arrancar antes del paso 3.

**Opción B — MySQL instalado en el equipo.** Solo asegúrate de que el servicio esté encendido y de conocer la contraseña del usuario `root`.

### 3. Crear la base de datos y cargar los datos de prueba

Desde la carpeta raíz del proyecto. **Es importante incluir `--default-character-set=utf8mb4`**; sin esa opción, las tildes y la ñ se guardan mal (por ejemplo, "OtÃºn" en vez de "Otún").

**Con Docker:**

```bash
docker exec -i mysql-hoteles mysql --default-character-set=utf8mb4 -uroot -ppassword < database/schema.sql
docker exec -i mysql-hoteles mysql --default-character-set=utf8mb4 -uroot -ppassword < database/seeds.sql
```

**Con MySQL local:**

```bash
mysql --default-character-set=utf8mb4 -u root -p < database/schema.sql
mysql --default-character-set=utf8mb4 -u root -p < database/seeds.sql
```

> `schema.sql` borra y vuelve a crear la base `cadena_hoteles_db`, así que también sirve para reiniciar los datos. Ejecuta siempre primero `schema.sql` y después `seeds.sql`, una sola vez cada uno.

### 4. Configurar y arrancar el backend

```bash
cd backend
npm install
cp .env.example .env
```

Abre `backend/.env` y completa los valores:

```env
PORT=3001

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=cadena_hoteles_db

JWT_SECRET=escribe-aqui-una-frase-larga-y-secreta
JWT_EXPIRES_IN=8h

FRONTEND_URL=http://localhost:5173
```

- `DB_PASSWORD`: la contraseña de `root` de tu MySQL (con la opción A del paso 2 es `password`).
- `DB_PORT`: el puerto de tu MySQL (normalmente `3306`).
- `JWT_SECRET`: cualquier frase larga; el servidor no arranca si está vacía.

Arranca el servidor:

```bash
npm run dev
```

Debe mostrar:

```
API escuchando en http://localhost:3001
Conectado a MySQL (cadena_hoteles_db)
```

Comprobación rápida: abre http://localhost:3001/api/health en el navegador.

### 5. Configurar y arrancar el frontend

En **otra terminal**, desde la raíz del proyecto:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

El archivo `frontend/.env` solo contiene la dirección del backend:

```env
VITE_API_URL=http://localhost:3001/api
```

### 6. Abrir la aplicación

Entra a **http://localhost:5173** e inicia sesión con uno de los usuarios de prueba.

> El backend y el frontend deben estar encendidos al mismo tiempo, cada uno en su propia terminal.

---

## Usuarios de prueba

Creados por `database/seeds.sql` (las contraseñas están guardadas en la base como hash bcrypt). Para crear más usuarios, entra como `admin` y usa el módulo **Usuarios**: no hay registro público.

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | admin |
| `lina` | `usuario123` | usuario |

Los datos de prueba incluyen 3 hoteles, 5 categorías, 4 tipos de habitación, 12 habitaciones, 5 clientes (particulares y agencias) y 5 reservas, una de ellas con varias habitaciones.

---

## Estructura del proyecto

```
├── frontend/                  Proyecto React + Vite
│   ├── public/img/            Fotos del carrusel
│   └── src/
│       ├── components/        Componentes reutilizables (Navbar, Layout, Modal, Carrusel, Paginacion...)
│       ├── pages/             Páginas (Login, Dashboard y los 7 CRUD)
│       ├── hooks/             Hooks propios (useAuth)
│       ├── context/           Estado global de la sesión (AuthContext)
│       ├── services/          Axios: api.js (interceptores), authService.js, crudService.js
│       ├── utils/             Formato de moneda y fecha, alertas de SweetAlert2
│       └── App.jsx            Rutas con React Router
│
├── backend/                   Servidor Node.js + Express
│   ├── config/db.js           Conexión a MySQL
│   ├── routes/                Endpoints de la API
│   ├── middleware/            verifyToken, validacionRol y validaciones de datos
│   ├── controllers/           Manejo de peticiones y respuestas HTTP
│   ├── services/              Lógica de negocio (bcrypt, JWT, reglas de reservas)
│   ├── models/                Consultas SQL con mysql2
│   ├── .env.example           Plantilla de variables de entorno
│   └── server.js              Punto de entrada
│
├── database/
│   ├── schema.sql             Creación de la base y las tablas
│   ├── seeds.sql              Datos de prueba
│   ├── modelo.dbml            Modelo en DBML (dbdiagram.io)
│   └── er_diagram.png         Diagrama entidad-relación
│
└── docs/
    ├── capturas/              Imágenes de la aplicación para este README
    ├── arquitectura.pdf       Documento de arquitectura
    ├── manual_usuario.pdf     Guía de uso
    └── cadena-hoteles.postman_collection.json
```

**Flujo de una petición en el backend:**

```
routes → middleware (token, rol, validación) → controllers → services → models → MySQL
```

---

## API REST (resumen)

URL base: `http://localhost:3001/api`. Todas las rutas, salvo el login y `/health`, requieren el header:

```
Authorization: Bearer <token>
```

Todas las respuestas tienen el formato `{ "success": true|false, "data": ..., "message": "..." }`.

| Recurso | Endpoints | Permisos |
|---|---|---|
| Autenticación | `POST /auth/login` · `GET /auth/perfil` | Login público; perfil con token |
| Estadísticas | `GET /estadisticas` | Con token |
| Hoteles | `GET /hoteles` · `GET /hoteles/:id` · `POST` · `PUT /:id` · `DELETE /:id` | Leer: todos · Escribir: admin |
| Categorías | `/categorias` (mismos 5 endpoints) | Leer: todos · Escribir: admin |
| Tipos de habitación | `/tipos-habitacion` (mismos 5 endpoints) | Leer: todos · Escribir: admin |
| Habitaciones | `/habitaciones` (mismos 5) · filtro `?id_hotel=` | Leer: todos · Escribir: admin |
| Clientes | `/clientes` (mismos 5 endpoints) | Leer: todos · Crear/editar: admin y usuario · Eliminar: admin |
| Reservas | `/reservas` (mismos 5 endpoints) | Leer: todos · Crear/editar: admin y usuario · Eliminar: admin |
| Usuarios | `/usuarios` (mismos 5 endpoints) | Solo admin |

Códigos HTTP usados: `200` OK · `201` creado · `400` datos inválidos · `401` sin token o token inválido · `403` sin permiso · `404` no encontrado · `409` conflicto (dato repetido, registro en uso o habitación ocupada) · `500` error del servidor.

La documentación completa de cada endpoint (body y respuestas) está en `docs/arquitectura.pdf`.

---

## Pruebas con Postman

La colección `docs/cadena-hoteles.postman_collection.json` tiene más de 110 peticiones con pruebas automáticas (login, roles, los 7 CRUD, validaciones y errores esperados).

1. En Postman: **Import** → selecciona el archivo.
2. Con el backend encendido: clic derecho en la colección → **Run collection** → **Run**.

Las peticiones de login guardan los tokens automáticamente y las de creación guardan los id, así que la colección se puede ejecutar completa varias veces: crea y elimina sus propios datos de prueba.

---

## Solución de problemas

| Problema | Causa y solución |
|---|---|
| `ECONNREFUSED` al arrancar el backend | MySQL está apagado o el puerto de `DB_PORT` no es el correcto. Enciende MySQL o el contenedor de Docker. |
| `Access denied for user 'root'` | La contraseña de `DB_PASSWORD` en `backend/.env` es incorrecta. |
| `Unknown database 'cadena_hoteles_db'` | Falta ejecutar `database/schema.sql` (paso 3). |
| `caching_sha2_password ... RSA public key` | Ya está resuelto en `config/db.js` con `allowPublicKeyRetrieval: true` (aplica solo en desarrollo local). |
| El login dice "No se pudo conectar con el servidor" | El backend está apagado, o falta `frontend/.env`. Después de crear o cambiar un `.env`, reinicia Vite. |
| Aparecen caracteres raros como "Ã³" en lugar de tildes | Los scripts se cargaron sin `--default-character-set=utf8mb4`. Repite el paso 3 con esa opción. |
| `Duplicate entry 'admin'` al cargar `seeds.sql` | Ya se habían cargado los datos. Ejecuta de nuevo `schema.sql` y después `seeds.sql`. |