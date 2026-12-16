# Documento de APIs e Integración Técnica
**Proyecto:** Pastelería Mil Sabores  
**Asignatura:** DSY1104 – Desarrollo Fullstack II (Duoc UC)  
**Instancia:** Evaluación Parcial 3 & Evaluación Final Transversal (ET)  
**Equipo:** Vicente Guzmán · Guillermo Manríquez · Daniel Parada  

- **Repositorio Frontend:** https://github.com/vguzc/Pasteleria_Mil_Sabores_P1_FSII  
- **Repositorio Backend:** https://github.com/vguzc/Pasteleria_Mil_Sabores_Backend_FSII  

---

## 1. Arquitectura Fullstack y Despliegue en AWS Academy Learner Lab

La solución separa completamente el cliente React del servidor API REST Spring Boot, desplegándolos sobre **AWS Academy Learner Lab** mediante **Amazon EC2 + Nginx Reverse Proxy** conectado de forma privada a **Amazon RDS (MySQL 8)**:

```mermaid
flowchart LR
    Browser["Navegador Cliente"] -->|"HTTP :80"| Nginx["Amazon EC2 + Nginx Reverse Proxy"]
    Nginx -->|"/* (SPA dist/)"| SPA["Frontend React 18 + Bootstrap 5"]
    Nginx -->|"/api/v1/* y /swagger-ui/*"| API["Spring Boot 3.3 (Java 21 :8080)"]
    API -->|"JDBC :3306 (SG Privado)"| RDS[("Amazon RDS MySQL 8\npasteleria_mil_sabores_db")]
    API -.->|"Respaldo / Assets"| S3["Amazon S3"]
```

### Ventajas de esta arquitectura en AWS Academy
- **Mismo origen (sin errores de CORS ni Mixed Content):** Nginx sirve el build estático de React (`dist/`) en `/` y redirige `/api/v1/` y `/swagger-ui` al puerto interno `127.0.0.1:8080`.
- **Seguridad de base de datos:** Amazon RDS (`3306`) solo acepta conexiones desde el **Security Group** de la instancia EC2 (sin acceso público directo desde Internet).
- **Resiliencia ante reinicios del Lab:** El backend corre como servicio `systemd` (`mil-sabores-backend.service`) leyendo secretos desde `/etc/mil-sabores/backend.env` (fuera de Git).

---

## 2. Modelo Relacional de Base de Datos (`pasteleria_mil_sabores_db`)

El esquema implementa las 5 tablas base solicitadas (`USUARIOS`, `BOLETAS`, `DETALLE_BOLETAS`, `PRODUCTOS`, `CATEGORIAS`) normalizadas con la tabla `ROLES` (6 tablas en total):

```mermaid
erDiagram
    ROLES ||--o{ USUARIOS : "asigna"
    CATEGORIAS ||--o{ PRODUCTOS : "clasifica"
    USUARIOS ||--o{ BOLETAS : "realiza"
    BOLETAS ||--|{ DETALLE_BOLETAS : "contiene"
    PRODUCTOS ||--o{ DETALLE_BOLETAS : "incluye"

    ROLES {
        bigint id PK
        varchar nombre UK
    }
    USUARIOS {
        bigint id PK
        varchar run UK
        varchar nombre
        varchar apellidos
        varchar correo UK
        varchar password_hash
        date fecha_nacimiento
        varchar region
        varchar comuna
        varchar direccion
        varchar departamento
        bigint rol_id FK
    }
    CATEGORIAS {
        bigint id PK
        varchar nombre UK
        varchar descripcion
        varchar imagen
    }
    PRODUCTOS {
        varchar codigo PK
        varchar nombre
        varchar descripcion
        decimal precio
        decimal precio_anterior
        int stock
        int stock_critico
        varchar imagen
        boolean destacado
        boolean en_oferta
        bigint categoria_id FK
    }
    BOLETAS {
        bigint id PK
        varchar numero_orden UK
        datetime fecha
        bigint usuario_id FK
        varchar cliente_nombre
        varchar cliente_correo
        varchar modalidad_entrega
        varchar direccion_entrega
        decimal subtotal
        decimal descuento
        varchar cupon_aplicado
        decimal iva
        decimal envio
        decimal total
        varchar estado
    }
    DETALLE_BOLETAS {
        bigint id PK
        bigint boleta_id FK
        varchar producto_codigo FK
        varchar producto_nombre
        decimal precio_unitario
        int cantidad
        decimal subtotal
    }
```

---

## 3. Documentación de API REST Versionada (`/api/v1`)

Swagger UI interactivo: `http://<IP-EC2>/swagger-ui.html` (local: `http://localhost:8080/swagger-ui.html`).

### 3.1 Autenticación (`/api/v1/auth`)
| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Público | Valida credenciales con `BCrypt`, devuelve `token` (Access JWT 24h), `refreshToken` (7 días) y `usuario`. |
| `POST` | `/api/v1/auth/register` | Público | Registra cliente (cualquier correo válido, RUN Módulo 11, clave 4–10 car.), encripta clave y retorna JWT. |
| `POST` | `/api/v1/auth/refresh` | Público | Valida `refreshToken` y emite un nuevo par `token` + `refreshToken`. |
| `GET` | `/api/v1/auth/me` | Autenticado | Retorna perfil vigente del usuario dueño del Bearer JWT (usado al recargar con `F5`). |
| `PUT` | `/api/v1/auth/me` | Autenticado | Actualiza datos propios sin permitir escalamiento de rol. |

### 3.2 Productos (`/api/v1/productos`)
| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/productos` | Público | Lista productos (parámetro opcional `?categoria=...`). |
| `GET` | `/api/v1/productos/ofertas` | Público | Lista productos con `enOferta = true`. |
| `GET` | `/api/v1/productos/criticos` | Público | Lista productos con `stock <= stockCritico`. |
| `GET` | `/api/v1/productos/{codigo}` | Público | Obtiene ficha técnica completa de un producto. |
| `POST` | `/api/v1/productos` | `ADMINISTRADOR` | Crea producto (código mín. 3, precio `>= 0` con `0 = FREE`, `stockCritico` opcional). |
| `PUT` | `/api/v1/productos/{codigo}` | `ADMINISTRADOR` | Actualiza atributos, stock o estado de oferta. |
| `DELETE` | `/api/v1/productos/{codigo}` | `ADMINISTRADOR` | Elimina producto del catálogo. |

### 3.3 Categorías (`/api/v1/categorias`)
| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/categorias` | Público | Lista categorías con conteo de productos asignados. |
| `GET` | `/api/v1/categorias/{id}` | Público | Detalle de una categoría. |
| `POST` / `PUT` / `DELETE` | `/api/v1/categorias` | `ADMINISTRADOR` | CRUD completo (impide eliminar si tiene productos asociados). |

### 3.4 Órdenes / Boletas (`/api/v1/boletas`)
| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/boletas` | Público / Cliente | Crea boleta `@Transactional`, valida cupones (`FELICES50`, `DUOC10`), calcula envío/IVA/total y descuenta stock. |
| `GET` | `/api/v1/boletas/mias` | Autenticado | Historial de compras del usuario autenticado. |
| `GET` | `/api/v1/boletas` | `ADMIN` / `VENDEDOR` | Listado global de boletas ordenadas por fecha descendente. |
| `GET` | `/api/v1/boletas/{id}` | `ADMIN` / `VENDEDOR` | Detalle completo de una boleta por ID o número de orden. |
| `PATCH` | `/api/v1/boletas/{id}/estado` | `ADMINISTRADOR` | Actualiza estado (`Pagada`, `En preparación`, `En despacho`, `Entregada`). |

### 3.5 Usuarios y Reportes (`/api/v1/usuarios`, `/api/v1/reportes`)
| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/v1/usuarios` | `ADMINISTRADOR` | Mantenedor de cuentas y roles (bloquea borrado de cuentas `ADMINISTRADOR`). |
| `GET` | `/api/v1/usuarios/{id}/boletas` | `ADMINISTRADOR` | Historial comercial de un usuario específico. |
| `GET` | `/api/v1/reportes/resumen` | `ADMINISTRADOR` | Facturación bruta, descuentos, IVA 19%, stock crítico y Top 5 productos. |

---

## 4. Seguridad JWT, Renovación y Integración Frontend ↔ Backend

1. **Cliente centralizado (`src/services/api.js`):**
   - Resuelve `API_BASE_URL` automáticamente según entorno: `http://localhost:8080/api/v1` (`.env.development`) o `/api/v1` (`.env.production` en AWS).
   - Adjunta `Authorization: Bearer <token>` en todas las solicitudes.
   - Ante una respuesta `401 Unauthorized`, intenta automáticamente renovar el token invocando `POST /api/v1/auth/refresh` y reintenta la petición original de forma transparente.
2. **Persistencia de sesión (`src/context/AuthContext.jsx`):**
   - Al recargar el navegador (`F5`), `AuthContext` detecta el token almacenado y consulta `GET /api/v1/auth/me` para validar y mantener activa la sesión del usuario.
3. **Doble capa RBAC (Frontend + Backend):**
   - **Frontend (`AdminLayout.jsx` + `AdminSidebar.jsx`):** oculta y bloquea rutas según rol (`vendedor` solo accede a `/admin/productos` y `/admin/ordenes` en solo lectura).
   - **Backend (`SecurityConfig.java`):** refuerza las mismas reglas en servidor devolviendo `403 Forbidden` ante cualquier intento no autorizado.

---

## 5. Evidencia de Pruebas de Integración

**Figura 1**  
*Prueba de autenticación JWT (`POST /api/v1/auth/login`) y autorización en Swagger UI*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Respuesta HTTP 200 con token, refreshToken y usuario en Swagger UI]`  
*Nota: Ruta: `http://<IP-EC2>/swagger-ui.html`.*

**Figura 2**  
*Prueba de restricción de rol `Vendedor` (`403 Forbidden`) en endpoint exclusivo de Administrador*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Llamada a GET /api/v1/usuarios o POST /api/v1/productos con token de vendedor respondiendo HTTP 403]`  
*Nota: Demuestra control RBAC real en Spring Security.*

**Figura 3**  
*Verificación de persistencia en Amazon RDS MySQL tras compra en Checkout*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Consulta SQL SELECT sobre boletas, detalle_boletas y productos mostrando el descuento de stock]`  
*Nota: Esquema `pasteleria_mil_sabores_db` en Amazon RDS.*
