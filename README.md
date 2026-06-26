# Sistema Web para Centro Odontológico
### Arquitectura de microservicios con asistente virtual inteligente

Proyecto final académico. Sistema de gestión para un centro odontológico construido con
arquitectura de microservicios, autenticación JWT, API Gateway, mensajería asíncrona,
dashboard estadístico y un chatbot de atención al paciente.

---

## 1. Arquitectura general

```
                        ┌──────────────────────┐
                        │   Cliente (Postman/   │
                        │   Frontend opcional)   │
                        └──────────┬─────────────┘
                                   │
                        ┌──────────▼─────────────┐
                        │      API GATEWAY        │
                        │   (puerto 3000)         │
                        │  - Enrutamiento         │
                        │  - Verificación JWT     │
                        │  - Rate limiting        │
                        └──────────┬─────────────┘
           ┌───────────┬───────────┼───────────┬──────────┬─────────┐
           ▼           ▼           ▼           ▼          ▼         ▼
        Auth       Pacientes     Citas      Historial  Notifi-   Dashboard
       (3001)        (3002)     (3003)     Clínico    caciones   (3006)
                                            (3004)      (3005)
                                               │           ▲
                                               │           │
                                          (cifrado AES)  RabbitMQ
                                                          (eventos)
                                                              ▲
                                                          Chatbot
                                                           (3007)
```

Cada microservicio:
- Tiene su **propia base de datos PostgreSQL** (patrón *Database per Service*).
- Expone su propia documentación **Swagger** en `/api/docs`.
- Valida el **JWT de forma independiente** (defensa en profundidad), además de que
  el API Gateway también lo valida antes de reenviar la petición.

La comunicación entre servicios es:
- **Síncrona (HTTP/REST)** cuando se necesita una respuesta inmediata (ej. citas-service
  verificando que un paciente existe antes de agendar).
- **Asíncrona (RabbitMQ)** para eventos que no necesitan respuesta inmediata (ej. cuando se
  crea una cita, se publica un evento que notificaciones-service consume para enviar el
  recordatorio, sin que citas-service tenga que esperar ni saber que notificaciones-service
  existe).

---

## 2. Requisitos previos

Instalar en tu computadora antes de empezar:

| Herramienta | Versión recomendada | Link |
|---|---|---|
| Node.js | 20 LTS o superior | https://nodejs.org |
| Docker Desktop | Última estable | https://www.docker.com/products/docker-desktop |
| Visual Studio Code | Última estable | https://code.visualstudio.com |
| Extensión REST Client o Thunder Client (VS Code) | — | Buscar en el Marketplace de VS Code |

No necesitas instalar PostgreSQL ni RabbitMQ manualmente — Docker se encarga de eso.

---

## 3. Cómo correr el proyecto completo (modo recomendado: Docker)

Esta es la forma más simple: un solo comando levanta las 7 bases de datos, RabbitMQ,
los 7 microservicios y el API Gateway.

### Paso 1 — Abrir el proyecto en VS Code
```
File > Open Folder... > selecciona la carpeta "odontologico-app"
```

### Paso 2 — Abrir una terminal integrada
```
Terminal > New Terminal
```

### Paso 3 — Levantar todo el sistema
```bash
docker-compose up --build
```

La primera vez tardará varios minutos (descarga imágenes y construye cada servicio).
Verás los logs de los 15 contenedores (7 bases de datos + RabbitMQ + 7 microservicios +
gateway) en la misma terminal.

### Paso 4 — Verificar que todo esté corriendo
Abre otra terminal y ejecuta:
```bash
docker ps
```
Deberías ver 15 contenedores con estado `Up`.

### Paso 5 — Probar el sistema
Abre tu navegador en:
- **API Gateway**: http://localhost:3000 (debería mostrar un JSON con las rutas disponibles)
- **Swagger de Auth**: http://localhost:3001/api/docs
- **Swagger de Pacientes**: http://localhost:3002/api/docs
- **Swagger de Citas**: http://localhost:3003/api/docs
- **Swagger de Historial**: http://localhost:3004/api/docs
- **Swagger de Notificaciones**: http://localhost:3005/api/docs
- **Swagger de Dashboard**: http://localhost:3006/api/docs
- **Swagger de Chatbot**: http://localhost:3007/api/docs
- **Panel de administración de RabbitMQ**: http://localhost:15672 (usuario: `guest`, clave: `guest`)

### Para detener todo
```bash
docker-compose down
```

### Para borrar también los datos guardados (reiniciar de cero)
```bash
docker-compose down -v
```

---

## 4. Cómo correr el proyecto SIN Docker (modo desarrollo local)

Si prefieres correr los servicios directamente con Node.js (más rápido para programar,
pero requiere más pasos manuales):

### Paso 1 — Instalar PostgreSQL localmente
Descarga e instala PostgreSQL desde https://www.postgresql.org/download/ y crea una
base de datos por cada servicio (revisa el archivo `.env` de cada servicio en
`services/<nombre>/.env` para ver el nombre de base de datos, usuario y contraseña
que espera cada uno).

### Paso 2 — Instalar RabbitMQ localmente (opcional)
Si no instalas RabbitMQ, el sistema sigue funcionando: simplemente las notificaciones
automáticas no se enviarán (el código detecta la falla de conexión y continúa sin
interrumpir el flujo principal).

### Paso 3 — Instalar dependencias de cada servicio
Desde la raíz del proyecto:
```bash
cd api-gateway && npm install && cd ..
cd services/auth-service && npm install && cd ../..
cd services/pacientes-service && npm install && cd ../..
cd services/citas-service && npm install && cd ../..
cd services/historial-service && npm install && cd ../..
cd services/notificaciones-service && npm install && cd ../..
cd services/dashboard-service && npm install && cd ../..
cd services/chatbot-service && npm install && cd ../..
```

### Paso 4 — Ajustar las variables de entorno
Cada servicio tiene un archivo `.env` (ya viene creado a partir de `.env.example`).
Si corres todo en `localhost` en vez de Docker, cambia `DB_HOST` de cada `.env` de
`db-auth`, `db-pacientes`, etc. a `localhost`, y ajusta los puertos según corresponda
(ver tabla de puertos abajo).

### Paso 5 — Levantar cada servicio en una terminal distinta
VS Code permite abrir varias terminales en paralelo (icono `+` en el panel de terminal):
```bash
# Terminal 1
cd services/auth-service && npm run start:dev

# Terminal 2
cd services/pacientes-service && npm run start:dev

# Terminal 3
cd services/citas-service && npm run start:dev

# ... y así con cada servicio, terminando con el gateway:
cd api-gateway && npm run start:dev
```

---

## 5. Tabla de puertos

| Servicio | Puerto HTTP | Puerto PostgreSQL (host) |
|---|---|---|
| API Gateway | 3000 | — |
| Auth Service | 3001 | 5433 |
| Pacientes Service | 3002 | 5434 |
| Citas Service | 3003 | 5435 |
| Historial Service | 3004 | 5436 |
| Notificaciones Service | 3005 | 5437 |
| Dashboard Service | 3006 | — (sin BD propia) |
| Chatbot Service | 3007 | — (sin BD propia) |
| RabbitMQ (AMQP) | 5672 | — |
| RabbitMQ (panel web) | 15672 | — |

---

## 6. Flujo de prueba recomendado (paso a paso)

Usa Swagger (`/api/docs` de cada servicio) o la extensión REST Client de VS Code
(ver carpeta `docs/peticiones-ejemplo.http`) para probar este flujo:

1. **Registrar un usuario administrador**
   `POST http://localhost:3001/auth/register`
   ```json
   { "email": "admin@clinica.com", "password": "Admin12345", "nombre": "Admin", "apellido": "Sistema", "role": "admin" }
   ```

2. **Iniciar sesión y copiar el token**
   `POST http://localhost:3001/auth/login`
   ```json
   { "email": "admin@clinica.com", "password": "Admin12345" }
   ```
   Copia el valor de `access_token` de la respuesta.

3. **Registrar un paciente** (usando el token como Bearer en el header `Authorization`)
   `POST http://localhost:3002/pacientes`

4. **Registrar un usuario con rol paciente**, vinculado al paciente creado en el paso 3
   `POST http://localhost:3001/auth/register` con `"role": "paciente"` y `"pacienteId": "<id-del-paso-3>"`

5. **Agendar una cita**
   `POST http://localhost:3003/citas`

6. **Revisar el panel de RabbitMQ** (http://localhost:15672) y verificar que el evento
   `cita.creada` fue publicado.

7. **Revisar las notificaciones generadas**
   `GET http://localhost:3005/notificaciones` (verás el registro de la notificación
   simulada en los logs del contenedor `notificaciones-service`)

8. **Crear un registro en el historial clínico** (requiere rol `doctor` o `admin`)
   `POST http://localhost:3004/historial`

9. **Ver el dashboard estadístico**
   `GET http://localhost:3006/dashboard/resumen`

10. **Conversar con el chatbot**
    `POST http://localhost:3007/chatbot/mensaje`
    ```json
    { "mensaje": "Hola, quiero agendar una cita" }
    ```

---

## 7. Roles del sistema

| Rol | Permisos generales |
|---|---|
| `admin` | Acceso total a todos los servicios |
| `doctor` | Ver pacientes, gestionar citas propias, crear/editar historial clínico |
| `recepcionista` | Registrar pacientes, agendar citas, ver dashboard |
| `paciente` | Ver su propio historial, agendar/ver sus citas, usar el chatbot |

---

## 8. Seguridad implementada

- **JWT** firmado con secreto compartido (`JWT_SECRET`), expira en 8 horas.
- **Verificación de roles** (`@Roles()` + `RolesGuard`) en cada endpoint sensible.
- **Cifrado en reposo (AES-256-GCM)** de los campos sensibles del historial clínico
  (diagnóstico, tratamiento, observaciones, medicamentos) — ver
  `services/historial-service/src/common/encryption.util.ts`.
- **Auditoría de accesos** al historial clínico: cada lectura/creación/actualización
  queda registrada en la tabla `auditoria_accesos`, consultable solo por `admin`
  en `GET /historial/auditoria`.
- **Control de propiedad**: un usuario con rol `paciente` solo puede ver su propio
  historial clínico, nunca el de otro paciente.
- **Clave interna de servicio** (`INTERNAL_API_KEY`) para proteger endpoints de uso
  exclusivo entre microservicios (ej. verificación de existencia de paciente).
- **Rate limiting** en el API Gateway (100 peticiones por minuto por defecto).

> Nota para la tesis/documentación: en un sistema en producción real, se recomendaría
> además TLS/HTTPS entre todos los servicios, rotación periódica de `JWT_SECRET` y
> `ENCRYPTION_KEY`, y el uso de un gestor de secretos (Vault, AWS Secrets Manager, etc.)
> en vez de archivos `.env` planos.

---

## 9. Estructura de carpetas

```
odontologico-app/
├── docker-compose.yml          # Orquesta todo el sistema
├── api-gateway/                # Punto de entrada único
├── services/
│   ├── auth-service/           # Login, registro, JWT
│   ├── pacientes-service/      # CRUD de pacientes
│   ├── citas-service/          # Agendamiento, disponibilidad
│   ├── historial-service/      # Historial clínico cifrado + auditoría
│   ├── notificaciones-service/ # Consumidor de eventos RabbitMQ
│   ├── dashboard-service/      # Agregación de estadísticas
│   └── chatbot-service/        # Chatbot por reglas
└── docs/
    └── peticiones-ejemplo.http # Colección de pruebas para REST Client
```

---

## 10. Próximos pasos sugeridos (para extender el proyecto)

- Agregar un frontend (React/Angular/Vue) que consuma el API Gateway.
- Sustituir el envío simulado de notificaciones por un proveedor real
  (Nodemailer + SMTP para email, Twilio para SMS).
- Migrar el estado del chatbot (actualmente en memoria) a Redis para que
  sobreviva reinicios del servicio.
- Agregar tests automatizados (Jest, ya incluido por NestJS) por servicio.
- Agregar un pipeline CI/CD (GitHub Actions) que compile y testee cada servicio.
