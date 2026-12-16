# Especificación de Requisitos de Software (ERS) — Versión Final 3.0
**Proyecto:** Tienda Online **Pastelería Mil Sabores**  
**Asignatura:** DSY1104 – Desarrollo Fullstack II (Duoc UC)  
**Evaluación:** Evaluación Final Transversal (ET)  
**Equipo Desarrollador:** Vicente Guzmán · Guillermo Manríquez · Daniel Parada  

- **Repositorio Frontend (público):** https://github.com/vguzc/Pasteleria_Mil_Sabores_P1_FSII  
- **Repositorio Backend (público):** https://github.com/vguzc/Pasteleria_Mil_Sabores_Backend_FSII  

---

## 1. Propósito y Alcance del Sistema

**Pastelería Mil Sabores** es una plataforma web Fullstack de comercio electrónico para una pastelería artesanal chilena con 50 años de historia. El sistema resuelve dos ámbitos integrados:
1. **Tienda Online Pública:** navegación de catálogo por categorías y ofertas, ficha técnica con control de stock, blog editorial con video tutorial embebido, contacto validado, carrito persistente, checkout con agendamiento y emisión de boleta electrónica.
2. **Sistema Administrativo (`/admin`):** gestión centralizada de productos (con alerta de stock crítico), categorías, órdenes/boletas, usuarios/roles y reportes financieros, protegido mediante autenticación JWT y control de acceso por roles (RBAC).

---

## 2. Actores y Roles del Sistema

| Rol | Permisos y Restricciones |
| :--- | :--- |
| **Administrador** | Acceso total a la tienda y al panel `/admin`: Dashboard, Órdenes/Boletas (incluyendo cambio de estado), CRUD de Productos, CRUD de Categorías, CRUD de Usuarios (sin poder eliminar cuentas de rol administrador), Reportes y Perfil. |
| **Vendedor** | Acceso a la tienda y acceso restringido al panel `/admin`: **solo puede visualizar** el listado y detalle de **Productos & Stock** y el listado y detalle de **Órdenes / Boletas**. El resto de módulos permanece oculto y bloqueado tanto en React como en Spring Security (`403 Forbidden`). |
| **Cliente** | Acceso exclusivo a la tienda pública, carrito, checkout, `Mi Cuenta` e historial personal de compras. No puede acceder a `/admin`. |

---

## 3. Requisitos Funcionales (RF)

| ID | Requisito Funcional | Módulo |
| :--- | :--- | :--- |
| **RF-01** | Mostrar página de inicio con carrusel, navegación principal, productos destacados y pie de página informativo. | Tienda |
| **RF-02** | Listar catálogo de productos con buscador en tiempo real, filtro por categoría, vista dedicada `/categorias`, ordenamiento y vista `/ofertas`. | Tienda |
| **RF-03** | Mostrar ficha de detalle del producto con precio (o `FREE` si precio = `0`), selector de porciones, stock disponible y botón para agregar al carrito. | Tienda |
| **RF-04** | Gestionar carrito de compras persistente en `localStorage` con modificación de cantidades, validación de stock máximo, agendamiento de fecha/franja y modalidad despacho/retiro. | Carrito |
| **RF-05** | Procesar checkout autocompletado para usuarios autenticados, validando cupones (`FELICES50` y `DUOC10`), descontando stock de forma transaccional en MySQL y mostrando vista de compra exitosa (boleta) o compra con error. | Checkout |
| **RF-06** | Permitir registro de nuevos clientes (abierto a cualquier correo válido) con validación RUN chileno Módulo 11, regiones/comunas dependientes de Chile y contraseña de 4 a 10 caracteres. | Auth |
| **RF-07** | Permitir inicio de sesión con emisión de Access Token y Refresh Token JWT, renovación automática ante `401` y persistencia de sesión tras recargar la página (`F5`). | Auth |
| **RF-08** | Mostrar páginas informativas: Nosotros (historia + equipo desarrollador), Blogs con al menos 2 artículos detallados (incluyendo video embebido de YouTube) y Contacto validado. | Tienda |
| **RF-09** | Proveer panel administrativo con Dashboard de métricas en vivo (boletas, monto facturado, productos, stock crítico y usuarios). | Admin |
| **RF-10** | Proveer mantenedor CRUD de Productos con código mín. 3, nombre máx. 100, descripción opc. máx. 500, precio `>= 0` (`0 = FREE`, decimales permitidos), stock entero `>= 0` y stock crítico configurable con alerta visual. | Admin |
| **RF-11** | Proveer mantenedor CRUD de Categorías impidiendo borrar categorías con productos asignados. | Admin |
| **RF-12** | Proveer mantenedor CRUD de Usuarios (solo Administrador) con asignación de rol, historial de compras y bloqueo de borrado de administradores. | Admin |
| **RF-13** | Proveer gestión de Órdenes/Boletas con filtro por estado, visualización de Boleta Oficial y actualización de estado (solo Administrador). | Admin |
| **RF-14** | Proveer vista de Reportes con facturación bruta, descuentos aplicados, IVA débito fiscal (19%), inventario crítico y ranking de productos más vendidos. | Admin |
| **RF-15** | Exponer API REST versionada (`/api/v1`) documentada interactivamente mediante Swagger / OpenAPI 3 (`/swagger-ui.html`). | Backend |

---

## 4. Requisitos No Funcionales (RNF)

- **RNF-01 (Arquitectura):** Separación total en dos repositorios públicos (Frontend React 18 + Bootstrap 5; Backend Spring Boot 3.3 + Java 21 + MySQL 8).
- **RNF-02 (Responsividad):** Diseño adaptable a móviles, tablets y escritorio mediante Bootstrap 5 y hoja de estilos externa (`src/index.css`).
- **RNF-03 (Seguridad):** Contraseñas hasheadas con `BCrypt`, API stateless con JWT HS256 (Access + Refresh Token), CORS restringido por entorno y RBAC en doble capa (React + Spring Security).
- **RNF-04 (Integridad transaccional):** Registro de boletas y descuento de stock ejecutados bajo `@Transactional` en Spring Data JPA.
- **RNF-05 (Calidad y Testeo):** Suite automatizada en Karma + Jasmine (`17/17 SUCCESS`) con cobertura Istanbul real y pruebas unitarias JUnit 5 + Mockito en backend.
- **RNF-06 (Infraestructura Cloud):** Despliegue en **AWS Academy Learner Lab** usando Amazon EC2 (Nginx Reverse Proxy + `systemd`) conectado de manera privada (puerto `3306` por Security Group) a Amazon RDS MySQL 8.

---

## 5. Reglas de Negocio Principales

1. **Validación RUN/RUT:** Algoritmo chileno **Módulo 11** en Frontend y Backend.
2. **Cupones comerciales:**
   - `FELICES50`: 50% de descuento sobre el subtotal de productos (beneficio aniversario / clientes 50+ años).
   - `DUOC10`: 10% de descuento exclusivo para correos institucionales Duoc UC (`@duoc.cl`, `@profesor.duoc.cl`, `@duocuc.cl`). El registro de cuentas permanece abierto a cualquier correo válido.
3. **Tarifas de despacho:** Compras `>= $30.000` despacho gratis (`$0`); entre `$20.000` y `$29.999` tarifa preferencial (`$1.990`); bajo `$20.000` tarifa estándar (`$3.990`); retiro en sucursal siempre gratis (`$0`).
4. **Stock crítico y productos gratuitos:** Si `stock <= stockCritico` (por defecto `6`, configurable por producto) se despliega alerta visual y aparece en el filtro/endpoint `/api/v1/productos/criticos`. Si `precio == 0`, el producto se presenta con etiqueta **`FREE`**.

---

## 6. Diagrama de Navegación Final

```mermaid
flowchart LR
    subgraph Tienda["Tienda Pública (React Router)"]
        H["Home /"] --> P["Catálogo /productos"]
        P --> PD["Detalle /producto/:id"]
        H --> CAT["Categorías /categorias"]
        H --> OF["Ofertas /ofertas"]
        H --> NOS["Nosotros /nosotros"]
        H --> BL["Blogs /blogs"] --> BD["Detalle Blog /blog/:id"]
        H --> CON["Contacto /contacto"]
        H --> LOG["Login /login"] --> REG["Registro /registro"]
        LOG --> MC["Mi Cuenta /mi-cuenta"]
        P --> CAR["Carrito /carrito"] --> CHK["Checkout /checkout"]
        CHK --> OK["Compra Exitosa /compra-exitosa"]
        CHK --> ERR["Compra Error /compra-error"]
    end

    subgraph Admin["Panel Gestión /admin (RBAC)"]
        LOG -->|"ADMIN"| DASH["Dashboard /admin"]
        LOG -->|"VENDEDOR"| AP["Productos /admin/productos (Solo Lectura)"]
        DASH --> AO["Órdenes /admin/ordenes"]
        DASH --> AP2["Productos CRUD /admin/productos"]
        DASH --> AC["Categorías CRUD /admin/categorias"]
        DASH --> AU["Usuarios CRUD /admin/usuarios"]
        DASH --> AR["Reportes /admin/reportes"]
        DASH --> APR["Perfil /admin/perfil"]
        AP --> AO
    end
```

---

## 7. Stack Tecnológico y Herramientas

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React 18.3, Vite 5.4, React Router v6, Bootstrap 5.3, Bootstrap Icons |
| **Testing Frontend** | Karma 6.4, Jasmine 5.1, Testing Library React 16, `karma-coverage` + Istanbul |
| **Backend** | Java 21, Spring Boot 3.3.5, Spring Data JPA, Spring Security 6, JJWT 0.12.6, Springdoc OpenAPI 2.6 |
| **Base de Datos** | MySQL 8 (Amazon RDS en AWS / XAMPP en local) |
| **Despliegue & DevOps** | AWS Academy Learner Lab (EC2 Ubuntu, Nginx, RDS MySQL, S3), Git, GitHub, GitHub Actions |
