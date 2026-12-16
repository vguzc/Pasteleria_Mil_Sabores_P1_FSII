# Manual de Usuario — Pastelería Mil Sabores
**Versión:** 2.0 (Evaluación Final Transversal · AWS + API REST v1)  
**Asignatura:** DSY1104 – Desarrollo Fullstack II (Duoc UC)  
**Equipo Desarrollador:** Vicente Guzmán · Guillermo Manríquez · Daniel Parada  

> **Norma de evidencias (Duoc UC):** Al exportar este documento a PDF/Word, cada figura debe mantener su **Número**, **Título en cursiva**, **Imagen con borde negro de `1px`** y **Nota con ruta**.

---

## 1. Introducción

Este manual explica cómo desplegar, configurar y utilizar la plataforma de comercio electrónico **Pastelería Mil Sabores**, compuesta por dos repositorios públicos desacoplados:

- **Frontend (React 18 + Vite + Bootstrap 5):** https://github.com/vguzc/Pasteleria_Mil_Sabores_P1_FSII
- **Backend (Spring Boot 3.3 + Java 21 + MySQL + JWT + Swagger):** https://github.com/vguzc/Pasteleria_Mil_Sabores_Backend_FSII
- **Infraestructura Cloud:** **AWS Academy Learner Lab** (Amazon EC2 + Nginx Reverse Proxy + Amazon RDS MySQL 8 + Amazon S3).

---

## 2. Requisitos e Instalación

### 2.1 Acceso en la Nube (AWS Academy Learner Lab — Producción)
1. Abrir el navegador y acceder a la URL pública de la instancia EC2: `http://<IP-PUBLICA-EC2>/`
2. La API REST versionada opera en `http://<IP-PUBLICA-EC2>/api/v1/` y Swagger UI en `http://<IP-PUBLICA-EC2>/swagger-ui.html`.

**Figura 1**  
*Instancia Amazon RDS MySQL 8 y EC2 en ejecución en AWS Academy Learner Lab*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Consola de AWS mostrando RDS pasteleria_mil_sabores_db y EC2 en estado Available/Running]`  
*Nota: Infraestructura cloud desplegada en AWS Academy Learner Lab. Ruta: Consola AWS → EC2 / RDS.*

### 2.2 Ejecución Local (Respaldo Reproducible)
1. **Base de datos MySQL 8 (XAMPP o local):** importar `database/pasteleria_mil_sabores.sql` (o dejar que Hibernate + `DataSeeder` creen esquema y datos semilla automáticamente).
2. **Backend:** en `Pasteleria_Mil_Sabores_Backend_FSII`, ejecutar `mvn spring-boot:run` (puerto `8080`).
3. **Frontend:** en `Pasteleria_Mil_Sabores_P1_FSII`, ejecutar `npm install` y luego `npm run dev` (`http://localhost:3000/`).

**Figura 2**  
*Arranque del Backend Spring Boot 3.3 y Frontend Vite*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Consolas mostrando Tomcat started on port 8080 y VITE ready en http://localhost:3000/]`  
*Nota: Entorno local configurado mediante `.env.development` apuntando a `http://localhost:8080/api/v1`.*

---

## 3. Cuentas de Prueba y Matriz de Permisos

| Rol | Correo Electrónico | Contraseña | Permisos Habilitados (Frontend + Backend) |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@duoc.cl` | `admin123` | Acceso total: Dashboard, Órdenes/Boletas (cambio de estado), CRUD Productos (stock crítico y precio `0 = FREE`), CRUD Categorías, CRUD Usuarios (protegido contra borrado de admins), Reportes y Perfil. |
| **Vendedor** | `vendedor@milsabores.cl` | `venta123` | **Solo lectura operativa:** Listado y detalle de **Productos & Stock** y listado y detalle de **Órdenes / Boletas**. El resto de módulos permanece oculto y bloqueado (`403 Forbidden` en API). |
| **Cliente Senior (50+)** | `prueba1@gmail.com` | `clave123` | Tienda, carrito, checkout con autofill, cupón `FELICES50` (−50%), Mi Cuenta e historial. |
| **Cliente Duoc UC** | `alumno.ejemplo@duocuc.cl` | `clave123` | Tienda, carrito, checkout y convenio institucional `DUOC10` (−10% exclusivo dominios Duoc UC). |
| **Cliente General** | `pedro.hacker20@example.com` | `clave123` | Tienda, carrito, checkout y visualización de boleta oficial. |

---

## 4. Uso de la Tienda Pública (Cliente)

1. **Inicio (`/`):** carrusel artesanal, especialidades destacadas e historia de la pastelería.
2. **Catálogo (`/productos`) y Categorías (`/categorias`):** búsqueda en tiempo real, ordenamiento, agrupación por categorías y fichas con selector de porciones (`1P`, `8P`, `20P`), etiqueta `FREE` cuando el precio es `$0` y control de stock disponible.
3. **Ofertas (`/ofertas`), Nosotros (`/nosotros`), Blog & Recetas (`/blogs`):** incluye video tutorial embebido de YouTube en detalle de receta y sección **Equipo Desarrollador** en Nosotros.
4. **Contacto (`/contacto`):** validaciones en tiempo real de nombre (máx. 100), correo (máx. 100), teléfono chileno y mensaje (máx. 500 con contador).
5. **Registro (`/registro`) e Inicio de Sesión (`/login`):** registro abierto a cualquier correo válido, validación de RUN chileno (Módulo 11), contraseña entre 4 y 10 caracteres y persistencia de sesión JWT tras recargar la página (`F5`).
6. **Bolsa (`/carrito`), Checkout (`/checkout`) y Boleta (`/compra-exitosa`):**
   - Reglas de despacho: sobre `$30.000` gratis; `$20.000`–`$29.999` `$1.990`; bajo `$20.000` `$3.990`; retiro en sucursal siempre gratis (`$0`).
   - Cupones: `FELICES50` (−50%) y `DUOC10` (−10% para dominios Duoc UC).
   - Al confirmar compra se invoca `POST /api/v1/boletas`, se descuenta el stock en MySQL y se emite la Boleta Oficial SII (con opción de imprimir PDF).

**Figura 3**  
*Vista de Categorías y Catálogo con filtros activos*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Pantalla /categorias mostrando grilla de categorías y tarjetas de productos]`  
*Nota: Ruta: `http://<IP-PUBLICA-EC2>/#/categorias`.*

**Figura 4**  
*Página Nosotros con sección Equipo Desarrollador*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Sección Equipo Desarrollador en /nosotros con Vicente Guzmán, Guillermo Manríquez y Daniel Parada]`  
*Nota: Ruta: `http://<IP-PUBLICA-EC2>/#/nosotros`.*

---

## 5. Panel de Gestión (`/admin`)

### 5.1 Vista Administrador (`admin@duoc.cl`)
- **Dashboard (`/admin`):** métricas en vivo de boletas, monto facturado, productos con stock crítico y usuarios.
- **Órdenes y Boletas (`/admin/ordenes`):** búsqueda, filtros por estado, actualización de estado (`PATCH /api/v1/boletas/{id}/estado`) y modal **Mostrar Boleta**.
- **Productos & Stock (`/admin/productos`):** CRUD completo (`POST/PUT/DELETE /api/v1/productos`), filtro de stock crítico configurable por producto (`stockCritico`) y precio `0 = FREE`.
- **Categorías (`/admin/categorias`):** CRUD completo con protección ante eliminación si existen productos asignados.
- **Usuarios (`/admin/usuarios`):** CRUD completo con RUN Módulo 11, historial de compras por usuario y bloqueo contra eliminación de administradores.
- **Reportes (`/admin/reportes`) y Perfil (`/admin/perfil`):** facturación bruta, descuentos, IVA 19% y ranking Top 5 productos.

### 5.2 Vista Vendedor (`vendedor@milsabores.cl`)
Al iniciar sesión como vendedor el sistema redirige automáticamente a `/admin/productos`. El menú lateral muestra **únicamente** **Órdenes / Boletas** y **Productos & Stock** en modo solo lectura (con botón **Ver Detalle** y **Mostrar Boleta**). Cualquier intento de acceder por URL a `/admin/usuarios`, `/admin/categorias`, `/admin/reportes` o `/admin/perfil` redirige a `/admin/productos`, y cualquier intento directo de escritura a la API devuelve `403 Forbidden`.

**Figura 5**  
*Panel de Vendedor con accesos estrictamente restringidos*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Vista /admin/productos con sesión vendedor mostrando solo Órdenes y Productos en el menú lateral y botón Ver Detalle]`  
*Nota: Ruta: `http://<IP-PUBLICA-EC2>/#/admin/productos`.*

---

## 6. Uso de Swagger UI (`/swagger-ui.html`)

1. Abrir `http://<IP-PUBLICA-EC2>/swagger-ui.html` (o `http://localhost:8080/swagger-ui.html`).
2. Ejecutar `POST /api/v1/auth/login` con `admin@duoc.cl` / `admin123` y copiar el campo `token`.
3. Pulsar **Authorize**, pegar el token JWT (sin prefijo `Bearer`, Swagger lo agrega automáticamente) y confirmar.
4. Probar cualquier endpoint protegido con **Try it out**.

**Figura 6**  
*Interfaz interactiva de Swagger UI autenticada con JWT Bearer*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Swagger UI desplegando los 6 módulos /api/v1 y candado Authorize cerrado]`  
*Nota: Ruta: `http://<IP-PUBLICA-EC2>/swagger-ui.html`.*
