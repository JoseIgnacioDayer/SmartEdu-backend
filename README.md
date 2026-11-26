# SmartEdu - Backend API

Backend desarrollado en **Node.js + TypeScript + Express**, con **Prisma ORM** y base de datos **PostgreSQL**, completamente contenedorizado con **Docker** para levantar el entorno sin configuraciones manuales.

---

## Requisitos previos

* **Git**
* **Docker Desktop** instalado y abierto *(no necesitás instalar Node.js, PostgreSQL ni pgAdmin en tu PC).*

---

## Instalación y puesta en marcha

1. **Clonar el repositorio e ingresar a la carpeta:**
   ```bash
   git clone [https://github.com/JoseIgnacioDayer/SmartEdu-backend.git](https://github.com/JoseIgnacioDayer/SmartEdu-backend.git)
   cd SmartEdu-backend

```

2. **Crear el archivo de variables de entorno:**
```bash
cp .env.example .env

```


*(Ya viene configurado con las credenciales de desarrollo que usa Docker, así que no hace falta modificar la contraseña).*
3. **Construir y levantar los contenedores:**
```bash
docker compose up --build

```


Este comando descarga PostgreSQL, crea la base `smartedu_db`, genera las 33 tablas con Prisma, carga los datos iniciales (`seed`) y levanta el servidor en modo desarrollo.
4. **Verificar que esté corriendo:**
Abrí `http://localhost:3000/api/health` en tu navegador. Deberías ver:

{
  "ok": true,
  "service": "SmartEdu Backend",
  "database": "connected",
  "planesCargados": 3
}


---

## Flujo de trabajo luego de un `git pull`

Dependiendo de qué archivos hayan cambiado en el repositorio, aplicá la acción correspondiente:

| Qué cambió después de un `git pull` | Qué tenés que hacer |
| --- | --- |
| **Código en `src/**` (nuevos endpoints, servicios, rutas) | **Nada.** Si el contenedor está corriendo, se reinicia solo en 1 segundo. Si estaba apagado, ejecutá `docker compose up`. |
| **Cambios en `prisma/schema.prisma` o `prisma/seed.ts**` | Reiniciar el contenedor (`docker compose restart api` o `docker compose up`) para que actualice las tablas. |
| **Nuevas librerías en `package.json**` | Reconstruir la imagen una vez con `docker compose up --build` para instalar los paquetes nuevos. |

---

## Comandos útiles

* **Apagar los contenedores:** `Ctrl + C` en la terminal (o `docker compose down`). Los datos de la base no se pierden.
* **Volver a levantar en el día a día:** `docker compose up`
* **Solución si el puerto `5432` está ocupado:** Si ya tenés un PostgreSQL local corriendo en Windows, cambiá en `docker-compose.yml` la línea `"5432:5432"` por `"5433:5432"`.
