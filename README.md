# Payu — Guía de ejecución

Este repositorio incluye el **Pedido 1** (CRUD de alumnos con API Node.js + front React en `api/` y `web/`) y el **Pedido 2** (consulta y captura de calificaciones con **PHP**, **API en C# .NET** y **MySQL** mediante **stored procedures**).

Esta guía explica **cómo levantar el Pedido 1** (Node + React), **cómo levantar el Pedido 2** (C# + PHP) y **cómo encaja la base de datos** compartida.

---

## 1. Pedido 1 — API Node.js (`api/`) y React (`web/`)

Necesitas **MySQL** con la base `alumnos_db`, `schema.sql` y (opcional) `seed.sql` aplicados. Puedes usar solo MySQL en Docker (`docker compose up -d mysql`) o una instancia local.

### 1.1 API Express (Node.js)

```powershell
cd api
copy .env.example .env
# Edita .env: MYSQL_HOST, MYSQL_USER, MYSQL_PASSWORD, MYSQL_DATABASE, JWT_SECRET, MOCK_AUTH_*
npm install
npm run dev
```

Por defecto la API escucha en **http://localhost:4000**. Comprueba salud con `GET http://localhost:4000/health`.

- **Login mock:** `POST http://localhost:4000/api/auth/login` con `{"username":"demo","password":"demo123"}` (o los valores de `MOCK_AUTH_*` en `.env`).
- **CRUD alumnos:** rutas bajo `/api/alumnos` con cabecera `Authorization: Bearer <token>`.
- **Prueba rápida de endpoints:** con la API en marcha, `npm run smoke` desde `api/` (opcional: `API_URL`, `MOCK_AUTH_USER`, `MOCK_AUTH_PASS`).

### 1.2 Front React (Vite)

En **otra terminal**:

```powershell
cd web
copy .env.example .env
# Asegúrate de que VITE_API_URL apunte a la API (ej. http://localhost:4000)
npm install
npm run dev
```

Abre la URL que muestra Vite (suele ser **http://localhost:5173**). Inicia sesión con las mismas credenciales mock que la API.

### 1.3 Docker (API + MySQL)

Para levantar MySQL y la API en contenedores (según `docker-compose.yml` en la raíz):

```powershell
docker compose up --build
```

Ajusta variables en `.env` del compose si hace falta. El front **no** va en ese compose: ejecútalo localmente con `npm run dev` en `web/` apuntando al puerto publicado de la API.


---

## 2. Idea general del Pedido 2

| Capa | Tecnología | Rol |
|------|------------|-----|
| Base de datos | MySQL 8 | Tablas normalizadas, **solo SPs** para lectura/escritura de negocio del pedido 2 |
| API | `calificaciones-api` (C# / ASP.NET Core) | JWT, expone REST; el repositorio ejecuta procedimientos almacenados (Dapper) |
| Front | `calificaciones-php` | PHP sirve HTML; **JavaScript** llama a la API con `fetch` (sin recargar página al guardar notas) |

La tabla **`Alumnos`** del Pedido 1 es la **misma** que usa el Pedido 2 (clave de negocio `id_alumno`, PK interna `id`). El Pedido 2 añade **`Grados`**, **`Materias`**, **`Alumno_Grados`** (inscripción alumno ↔ grado) y **`Calificaciones`**.

---

## 3. Base de datos compartida (`alumnos_db`)

Todo debe apuntar a la **misma** base (por ejemplo la que crea Docker: `alumnos_db`).

### 3.1 Instalación manual (orden único recomendado)

Ejecuta los scripts **en este orden** sobre `alumnos_db` (coincide con Docker):

1. `schema.sql` — Pedido 1: tabla `Alumnos` y SPs del CRUD alumnos  
2. `schema_pedido2.sql` — **Único** script de esquema del Pedido 2: tablas `Grados`, `Materias`, `Alumno_Grados`, `Calificaciones` y **todos** los procedimientos almacenados  
3. `seed.sql` — Alumnos de prueba (`ALU-001` … `ALU-004`)  
4. `seed_pedido2.sql` — **Único** seed del Pedido 2: grados, materias, inscripciones y calificaciones de ejemplo  

```bash
mysql -h 127.0.0.1 -P 3306 -u root -p alumnos_db < schema.sql
mysql -h 127.0.0.1 -P 3306 -u root -p alumnos_db < schema_pedido2.sql
mysql -h 127.0.0.1 -P 3306 -u root -p alumnos_db < seed.sql
mysql -h 127.0.0.1 -P 3306 -u root -p alumnos_db < seed_pedido2.sql
```

### 3.2 Actualizar una base que ya tenía un Pedido 2 antiguo

Vuelve a ejecutar **`schema_pedido2.sql`**: hace `DROP` de las tablas del Pedido 2 y recrea esquema + SPs. **Se pierden los datos** de `Calificaciones`, `Alumno_Grados`, `Materias` y `Grados` (no se toca `Alumnos`). Después ejecuta de nuevo `seed_pedido2.sql` si quieres datos de demostración.

Ya no hay un archivo de migración separado: todo el esquema vive en `schema_pedido2.sql`.

### 3.3 Docker Compose (MySQL)

Al **crear el volumen por primera vez**, la imagen oficial de MySQL ejecuta los `.sh` de `docker-entrypoint-initdb.d` en orden alfabético:

| Script | Acción |
|--------|--------|
| `docker/init/z-load-schema.sh` | `schema.sql` |
| `docker/init/z-schema-pedido2.sh` | `schema_pedido2.sql` |
| `docker/init/zz-seed.sh` | `seed.sql` |
| `docker/init/zzz-seed-pedido2.sh` | `seed_pedido2.sql` |

Los SQL se montan en la raíz del contenedor como `/schema.sql`, `/schema_pedido2.sql`, etc. (`docker-compose.yml`).

**Nota:** estos pasos **solo corren en la inicialización del volumen**. Si el volumen `mysql_data` ya existía antes de añadir el Pedido 2, o quieres regenerar todo:

```bash
docker compose down -v
docker compose up -d mysql
```

(`-v` elimina el volumen; en entornos reales con datos importantes, no uses `-v` sin copia de seguridad.)

---

## 4. API C# (`calificaciones-api`)

### 4.1 Configuración

- Valores por defecto: `calificaciones-api/appsettings.json` (JWT, usuario demo, cadena de conexión de ejemplo).  
- Entorno **Development:** `appsettings.Development.json` (merge sobre el anterior; en el repo va un ejemplo de cadena local). **Plantilla / referencia:** `appsettings.Development.json.example` (misma idea que `api/.env.example` frente a `.env`). Si tu MySQL usa otra contraseña, edita `appsettings.Development.json` o usa `appsettings.Local.json` (en `.gitignore`) para no tocar archivos versionados.  
- La cadena `ConnectionStrings:Default` debe coincidir con tu MySQL (`Database=alumnos_db`). Con Docker por defecto suele ser usuario `root` y la contraseña de `MYSQL_ROOT_PASSWORD` (`rootsecret` si no defines otra).  
- JWT: sección `Jwt` (`Issuer`, `Audience`, `SigningKey` de **al menos 32 caracteres**, `ExpiresMinutes`). En producción usa **User Secrets**, variables de entorno o un vault; no subas claves reales.  
- Login de prueba: sección `Auth` (`DemoUser`, `DemoPassword`).

### 4.2 Arranque

```powershell
cd calificaciones-api
dotnet run
```

Por defecto el perfil HTTP suele publicar en `http://localhost:5049` (revisa `Properties/launchSettings.json`).

**Importante:** si cambias código, **detén** el proceso (`Ctrl+C`) y vuelve a ejecutar `dotnet build` / `dotnet run`. Si el `.exe` está bloqueado por un proceso anterior, el binario no se actualiza y puedes ver rutas en **404** aunque existan en el código fuente.

### 4.3 Endpoints útiles (todos los de calificaciones e inscripciones requieren `Authorization: Bearer <token>` salvo login)

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/login` | Obtiene JWT (demo según `Auth`) |
| GET | `/api/alumnos-grado/catalogos` | Listas para formulario: grados y alumnos **activos** |
| GET | `/api/alumnos-grado` | Inscripciones alumno ↔ grado |
| POST o PUT | `/api/alumnos-grado` | Alta o actualización de inscripción (`idAlumno`, `idGrado`, `activo`) |
| DELETE | `/api/alumnos-grado/{id}` | Elimina inscripción por `id` de fila en `Alumno_Grados` |
| GET | `/api/calificaciones/reticula?idAlumno=&mes=` | Materias del **grado asignado** al alumno y notas del mes |
| PUT o POST | `/api/calificaciones` | Upsert de calificación (`idAlumno`, `idMateria`, `mes`, `calificacion`) — **sin** `idGrado` en el cuerpo |

Ejemplos en `calificaciones-api/CalificacionesApi.http`.

---

## 5. Front PHP (`calificaciones-php`)

### 5.1 Configuración

- `calificaciones-php/config.php`: URL base de la API (`api_base_url`). Puedes sobreescribir con la variable de entorno `CALIFICACIONES_API_URL` (por ejemplo `http://127.0.0.1:5049`).

### 5.2 Arranque

```powershell
cd calificaciones-php/public
php -S 127.0.0.1:8080
```

Páginas:

- `http://127.0.0.1:8080/login.php` — obtiene JWT y lo guarda en `sessionStorage`  
- `http://127.0.0.1:8080/index.php` — calificaciones: **ID alumno + mes** (el grado lo define la inscripción en BD)  
- `http://127.0.0.1:8080/inscripciones.php` — alta/edición/baja de **inscripción a grado** (solo alumnos activos)

---

## 6. Cómo interactúan PHP y C#

1. El navegador carga HTML generado por **PHP** (sin lógica de negocio en servidor PHP hacia MySQL en este pedido).  
2. El **JavaScript** del front usa `fetch` contra la API **C#** (origen distinto → CORS en la API está abierto para desarrollo).  
3. Cada petición protegida lleva cabecera `Authorization: Bearer <token>`. El token se obtiene con `POST /api/auth/login` y se guarda en `sessionStorage`.  
4. La API **C#** valida el JWT, ejecuta **solo stored procedures** en MySQL y devuelve JSON.  
5. **PHP no se conecta a MySQL** para el Pedido 2: la única capa que habla con la BD es la API, cumpliendo el aislamiento por procedimientos.

---

## 7. Reglas de negocio resumidas

- **Inscripción:** un alumno tiene como máximo **una** fila en `Alumno_Grados` (inscripción actual). Solo se pueden inscribir alumnos con `estatus = activo` en `Alumnos`.  
- **Retícula de calificaciones:** exige alumno **activo**, inscripción **activa** a un grado y mes 1–12. Las materias mostradas son **solo las de ese grado**.  
- **Calificaciones:** rango **0–10** validado en front, API y BD (CHECK + SP).  
- Los identificadores de columnas en los `SELECT` de los SP usan **alias en PascalCase** para que **Dapper** mapee bien a los DTO en C#.

---

## 8. Orden práctico “de cero”

**Solo Pedido 1 (CRUD alumnos):**  
1. MySQL con `schema.sql` (+ `seed.sql` opcional) en `alumnos_db`.  
2. `api/`: `.env`, `npm install`, `npm run dev`.  
3. `web/`: `.env` con `VITE_API_URL`, `npm install`, `npm run dev`.

**Pedido 2 (calificaciones):**  
1. Levantar MySQL (`docker compose up -d mysql` con volumen nuevo, o los cuatro `mysql <` de la sección 3.1).  
2. Configurar y ejecutar `calificaciones-api` (`dotnet run`).  
3. Configurar `calificaciones-php/config.php` con la URL de la API.  
4. `php -S` en `calificaciones-php/public`.  
5. Abrir `login.php` → entrar con usuario/contraseña demo → `inscripciones.php` (si hace falta asignar grado) → `index.php` para cargar materias y capturar notas.

---

## 9. Referencia rápida de archivos

| Archivo / carpeta | Contenido |
|-------------------|-----------|
| `api/` | Pedido 1 — API Node.js (Express, JWT, `npm run dev`) |
| `web/` | Pedido 1 — front React + Vite (`npm run dev`) |
| `schema.sql` | Pedido 1 — `Alumnos` + SPs CRUD |
| `schema_pedido2.sql` | Pedido 2 — esquema completo (tablas + SPs; sustituye migraciones sueltas) |
| `seed.sql` | Alumnos de prueba (Pedido 1) |
| `seed_pedido2.sql` | Seed único del Pedido 2 (grados, materias, inscripciones, calificaciones demo) |
| `docker/init/z-schema-pedido2.sh` | Carga `schema_pedido2.sql` en Docker |
| `docker/init/zzz-seed-pedido2.sh` | Carga `seed_pedido2.sql` en Docker |
| `calificaciones-api/` | Web API .NET |
| `calificaciones-php/public/` | Entrada del sitio PHP |

