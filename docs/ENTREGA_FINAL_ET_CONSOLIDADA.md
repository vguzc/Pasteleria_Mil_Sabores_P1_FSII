# Entrega Final Transversal — Documentación Integral del Proyecto
## Pastelería Mil Sabores · Plataforma Web Fullstack de Comercio Electrónico

| Campo | Detalle |
| :--- | :--- |
| **Asignatura** | DSY1104 – Desarrollo Fullstack II |
| **Institución** | Duoc UC – Escuela de Informática y Telecomunicaciones |
| **Versión del Documento** | 3.0 (Versión Final Consolidada ET) |
| **Equipo Desarrollador** | Vicente Guzmán · Guillermo Manríquez · Daniel Parada |
| **Repositorio Frontend (Público)** | https://github.com/vguzc/Pasteleria_Mil_Sabores_P1_FSII |
| **Repositorio Backend (Público)** | https://github.com/vguzc/Pasteleria_Mil_Sabores_Backend_FSII |

---

# PARTE 1 · Especificación de Requisitos de Software (ERS)

## 1.1 Propósito y Alcance
**Pastelería Mil Sabores** es una aplicación web Fullstack de comercio electrónico desarrollada para una pastelería artesanal chilena con 50 años de trayectoria. El sistema se estructura en dos repositorios públicos desacoplados que resuelven dos grandes ámbitos:

1. **Tienda Online Pública (Frontend React 18 + Bootstrap 5):** catálogo con búsqueda y filtros, vista de categorías, sección de ofertas, fichas de producto con control de stock y porciones, blog editorial con video tutorial embebido, página institucional con equipo desarrollador, formulario de contacto validado, carrito persistente en `localStorage`, checkout con agendamiento y emisión de boleta electrónica.
2. **Sistema de Gestión y Backend API REST (`/api/v1` en Spring Boot 3.3 + MySQL 8):** administración de catálogo, categorías, órdenes/boletas, usuarios/roles y reportes financieros, protegido mediante autenticación stateless con **JWT (Access + Refresh Token)** y control de acceso basado en roles (**RBAC**).

## 1.2 Actores y Roles del Sistema

| Rol | Permisos y Restricciones Efectivas (Frontend y Backend) |
| :--- | :--- |
| **Administrador** | Acceso total al sistema: tienda pública, Dashboard con métricas en vivo, gestión de Órdenes/Boletas (incluyendo actualización de estado), CRUD de Productos (con precio `0 = FREE` y stock crítico configurable), CRUD de Categorías, CRUD de Usuarios e historial comercial (con bloqueo contra eliminación de administradores), Reportes Financieros y Perfil. |
| **Vendedor** | Acceso a la tienda pública y acceso restringido al panel `/admin`: visualiza únicamente el listado y detalle de **Productos & Stock** y el listado y detalle de **Órdenes / Boletas**. Todos los demás módulos permanecen ocultos en la interfaz, bloqueados por guardia de rutas y protegidos con `403 Forbidden` en la API REST. |
| **Cliente** | Acceso exclusivo a la tienda pública, carrito, checkout, `Mi Cuenta` e historial personal de compras. Cualquier intento de ingreso a `/admin` redirige automáticamente a `/mi-cuenta`. |

## 1.3 Requisitos Funcionales (RF)

| ID | Descripción del Requisito Funcional | Módulo |
| :--- | :--- | :--- |
| **RF-01** | Desplegar página de inicio con carrusel promocional, menú de navegación, productos destacados y pie de página informativo. | Tienda |
| **RF-02** | Listar el catálogo de productos con búsqueda en tiempo real, ordenamiento, filtro por categoría, vista dedicada `/categorias` y vista `/ofertas`. | Tienda |
| **RF-03** | Mostrar detalle de cada producto con imagen, categoría, descripción, precio vigente (o etiqueta `FREE` si precio es `$0`), selector de porciones, stock disponible y botón para añadir al carrito. | Tienda |
| **RF-04** | Administrar carrito de compras con persistencia en `localStorage`, control de stock máximo, agendamiento de fecha/franja horaria, dedicatoria opcional y modalidad de despacho a domicilio o retiro en sucursal. | Carrito |
| **RF-05** | Procesar checkout autocompletado para usuarios con sesión iniciada, aplicando cupones de descuento, validando y descontando stock de manera transaccional (`@Transactional`) y presentando vista de compra exitosa (con boleta imprimible) o compra con error. | Checkout |
| **RF-06** | Permitir el registro de clientes (abierto a cualquier correo válido) con validación de RUN chileno (Módulo 11), regiones y comunas dependientes de Chile, dirección obligatoria (máx. 300 caracteres) y contraseña de 4 a 10 caracteres. | Autenticación |
| **RF-07** | Permitir el inicio de sesión emitiendo Access Token y Refresh Token JWT, renovación automática ante expiración (`401`) y persistencia de sesión tras recargar la página (`F5`) vía `/api/v1/auth/me`. | Autenticación |
| **RF-08** | Incorporar vistas informativas: Nosotros (historia de la pastelería y sección de equipo desarrollador), Blogs con artículos detallados y video tutorial embebido, y Contacto con validaciones en tiempo real. | Tienda |
| **RF-09** | Proveer Dashboard administrativo con resumen de boletas emitidas, facturación acumulada, productos en inventario, alertas de stock crítico y total de usuarios. | Administración |
| **RF-10** | Proveer mantenedor CRUD de Productos con validaciones de código (mín. 3), nombre (máx. 100), descripción opcional (máx. 500), precio `>= 0` con soporte decimal (`0 = FREE`), stock entero `>= 0`, categoría obligatoria y stock crítico configurable con alerta visual. | Administración |
| **RF-11** | Proveer mantenedor CRUD de Categorías impidiendo eliminar categorías que mantengan productos asignados. | Administración |
| **RF-12** | Proveer mantenedor CRUD de Usuarios exclusivo para Administrador, con validación de RUN Módulo 11, asignación de rol, consulta de historial de compras por usuario y protección contra eliminación de cuentas administradoras. | Administración |
| **RF-13** | Proveer módulo de Órdenes y Boletas con filtros por estado, búsqueda, visualización de Boleta Oficial y actualización de estado (solo Administrador). | Administración |
| **RF-14** | Proveer módulo de Reportes con facturación bruta, descuentos aplicados, IVA débito fiscal (19%), resumen de inventario y ranking Top 5 de productos más vendidos. | Administración |
| **RF-15** | Exponer API REST versionada (`/api/v1`) documentada de forma interactiva con Swagger / OpenAPI 3 en `/swagger-ui.html`. | Backend |

## 1.4 Requisitos No Funcionales (RNF)

- **RNF-01 (Arquitectura Desacoplada):** Separación completa entre el repositorio Frontend (React 18 + Vite 5 + Bootstrap 5) y el repositorio Backend (Spring Boot 3.3.5 + Java 21 + MySQL 8).
- **RNF-02 (Diseño Responsivo y Semántico):** Maquetación HTML5 semántica (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), hoja de estilos externa (`src/index.css`) y adaptabilidad móvil/tablet/escritorio con Bootstrap 5.
- **RNF-03 (Seguridad):** Contraseñas cifradas con `BCryptPasswordEncoder`, autenticación stateless mediante JWT firmado con HMAC-SHA256, renovación de tokens, CORS configurable por variables de entorno y autorización RBAC en dos capas.
- **RNF-04 (Integridad de Datos):** Persistencia relacional en MySQL 8 mediante Spring Data JPA / Hibernate y control transaccional (`@Transactional`) en la emisión de boletas y descuento de inventario.
- **RNF-05 (Calidad y Pruebas):** Suite automatizada con Karma + Jasmine + Testing Library (`17/17 SUCCESS`) con instrumentación de cobertura Istanbul, complementada con pruebas unitarias JUnit 5 + Mockito en el backend.
- **RNF-06 (Configuración Externalizada):** Parámetros de conexión a base de datos, secreto JWT, orígenes CORS y URL base de la API externalizados mediante variables de entorno (`application.properties`, `.env.development`, `.env.production`), permitiendo desplegar tanto en entornos locales como en servidores productivos sin modificar código fuente.

## 1.5 Reglas de Negocio

1. **Validación RUN/RUT Chileno:** Implementada con el algoritmo matemático **Módulo 11** tanto en Frontend (`src/services/chileData.js`) como en Backend (`RutValidator.java`), aceptando formato con o sin puntos y guion.
2. **Regla de Correos y Cupones Comerciales:**
   - **Registro de cuentas:** Abierto a cualquier correo electrónico con formato válido (máx. 100 caracteres).
   - **Cupón `FELICES50`:** Aplica un **50% de descuento** sobre el subtotal de productos (beneficio aniversario / clientes mayores de 50 años).
   - **Cupón `DUOC10`:** Aplica un **10% de descuento** exclusivo para correos institucionales Duoc UC (`@duoc.cl`, `@profesor.duoc.cl`, `@duocuc.cl`).
3. **Tarifas de Despacho:**
   - Compras iguales o superiores a `$30.000`: despacho gratuito (`$0`).
   - Compras entre `$20.000` y `$29.999`: tarifa preferencial (`$1.990`).
   - Compras inferiores a `$20.000`: tarifa estándar (`$3.990`).
   - Retiro en sucursal (Chicureo, Providencia o Las Condes): siempre gratuito (`$0`).
4. **Stock Crítico y Productos Gratuitos:**
   - Cada producto admite un umbral `stockCritico` configurable (valor por defecto `6`). Cuando `stock <= stockCritico`, el sistema muestra alertas visuales y lo incluye en `/api/v1/productos/criticos`.
   - Un producto registrado con precio `0` se identifica y visualiza automáticamente como **`FREE`**.

## 1.6 Mapa de Rutas de la Aplicación

| Área | Ruta | Vista / Componente | Acceso |
| :--- | :--- | :--- | :--- |
| Tienda | `/` | `Home` (Inicio, carrusel y destacados) | Público |
| Tienda | `/productos`, `/producto/:id` | `Products`, `ProductDetail` | Público |
| Tienda | `/categorias`, `/categoria/:categoryName` | `Categories` | Público |
| Tienda | `/ofertas`, `/nosotros`, `/blogs`, `/blog/:id`, `/contacto` | `Offers`, `About`, `Blogs`, `BlogDetail`, `Contact` | Público |
| Compra | `/carrito`, `/checkout`, `/compra-exitosa/:orderId`, `/compra-error` | `Cart`, `Checkout`, `CheckoutSuccess`, `CheckoutError` | Público / Cliente |
| Cuenta | `/login`, `/registro`, `/mi-cuenta` | `Login`, `Register`, `MyAccount` | Público / Autenticado |
| Gestión | `/admin/productos`, `/admin/ordenes` | `AdminProducts`, `AdminOrders` | `Administrador` (CRUD) · `Vendedor` (Solo Lectura) |
| Gestión | `/admin`, `/admin/categorias`, `/admin/usuarios`, `/admin/reportes`, `/admin/perfil` | `AdminDashboard`, `AdminCategories`, `AdminUsers`, `AdminReports`, `AdminProfile` | Exclusivo `Administrador` |

---

# PARTE 2 · Manual de Usuario

## 2.1 Requisitos de Ejecución

| Componente | Requisito Mínimo | Requisito Recomendado |
| :--- | :--- | :--- |
| **Hardware** | CPU doble núcleo 2 GHz, 4 GB RAM, 2 GB disco | CPU 4 núcleos, 8 GB RAM, 5 GB disco |
| **Software Frontend** | Node.js 18+, npm, navegador moderno (Chrome) | Node.js 20/24 LTS, Google Chrome |
| **Software Backend** | Java JDK 21, Apache Maven 3.9+ | Java JDK 21 LTS, Apache Maven 3.9+ |
| **Base de Datos** | MySQL 8 / MariaDB (XAMPP o instalación local) | MySQL 8.0+ |

## 2.2 Instalación y Puesta en Marcha Paso a Paso

### Etapa 1 · Base de Datos (MySQL)
1. Iniciar el servicio de **MySQL** en el puerto `3306` (por ejemplo, desde XAMPP Control Panel o MySQL Server local).
2. Opcionalmente importar el script `database/pasteleria_mil_sabores.sql` incluido en el repositorio Backend para crear el esquema `pasteleria_mil_sabores_db` y sus 6 tablas. Si la base aún no existe, el backend la crea automáticamente al iniciar mediante `createDatabaseIfNotExist=true`, Hibernate y `DataSeeder`.

### Etapa 2 · Backend (Spring Boot 3.3)
1. Clonar el repositorio `Pasteleria_Mil_Sabores_Backend_FSII` y abrir una terminal en su raíz.
2. Verificar las credenciales de MySQL en `src/main/resources/application.properties` (por defecto `root` sin contraseña en `localhost:3306`, sobrescribibles con las variables `DB_URL`, `DB_USER` y `DB_PASS`).
3. Ejecutar:
   ```bash
   mvn spring-boot:run
   ```
4. El servidor queda activo en `http://localhost:8080`, con la API en `http://localhost:8080/api/v1` y Swagger UI en `http://localhost:8080/swagger-ui.html`. En el primer arranque, `DataSeeder` precarga 3 roles, 8 categorías, 20 productos, 5 cuentas de prueba (contraseñas cifradas con BCrypt) y 2 boletas de ejemplo.

### Etapa 3 · Frontend (React 18 + Vite)
1. Clonar el repositorio `Pasteleria_Mil_Sabores_P1_FSII` y abrir una terminal en su raíz.
2. Instalar dependencias y levantar el servidor de desarrollo:
   ```bash
   npm install
   npm run dev
   ```
3. Acceder a `http://localhost:3000/`. En modo desarrollo `.env.development` conecta automáticamente con `http://localhost:8080/api/v1`. Si el backend no se encuentra en ejecución, el frontend dispone de respaldo en `localStorage` para recorrer la interfaz.

## 2.3 Cuentas de Prueba Precargadas

| Rol | Correo Electrónico | Contraseña | Permisos Habilitados |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@duoc.cl` | `admin123` | Acceso completo al panel `/admin` (Dashboard, Órdenes, Productos, Categorías, Usuarios, Reportes y Perfil). |
| **Vendedor** | `vendedor@milsabores.cl` | `venta123` | Solo lectura de **Productos & Stock** (listado y modal Ver Detalle) y **Órdenes / Boletas** (listado y modal Mostrar Boleta). |
| **Cliente Senior (50+)** | `prueba1@gmail.com` | `clave123` | Tienda, carrito, checkout con autocompletado, cupón `FELICES50`, Mi Cuenta e historial. |
| **Cliente Duoc UC** | `alumno.ejemplo@duocuc.cl` | `clave123` | Tienda, carrito, checkout y convenio institucional `DUOC10`. |
| **Cliente General** | `pedro.hacker20@example.com` | `clave123` | Tienda, carrito, checkout y visualización de boletas en Mi Cuenta. |

## 2.4 Guía de Uso — Tienda Online (Cliente)

1. **Navegación principal:** Desde la barra superior el usuario accede a *Inicio*, *Catálogo*, *Categorías*, *Ofertas*, *Nosotros*, *Blog & Recetas*, *Contacto*, menú de cuenta y carrito deslizable.
2. **Exploración y detalle de producto:** En `/productos` y `/categorias` se filtran productos por familia, texto o precio. Al abrir un producto (`/producto/:id`) se visualiza su fotografía, precio (o `FREE`), stock disponible y selector de porciones (`1P`, `8P`, `20P`).
3. **Carrito y agendamiento (`/carrito`):** Permite ajustar cantidades respetando el stock máximo, elegir modalidad (*Despacho a domicilio* o *Retiro en pastelería*), seleccionar fecha, franja horaria, añadir dedicatoria en chocolate y aplicar cupones (`FELICES50` o `DUOC10`).
4. **Checkout y Boleta (`/checkout`):** Si el usuario inició sesión, sus datos de contacto y dirección se cargan automáticamente. Al confirmar el pago se envía `POST /api/v1/boletas`, se descuenta el stock real y se muestra `/compra-exitosa/:orderId` con acceso a la **Boleta Oficial SII** imprimible en PDF. El interruptor *Modo de prueba (Rechazo)* permite verificar el flujo `/compra-error` con reintento.
5. **Registro, Login y Mi Cuenta:** `/registro` valida RUN Módulo 11, región/comuna y contraseña de 4 a 10 caracteres. `/login` emite JWT y redirige según rol (`Administrador` → `/admin`, `Vendedor` → `/admin/productos`, `Cliente` → `/mi-cuenta`). En `/mi-cuenta` el cliente revisa su perfil y su historial de boletas.
6. **Páginas informativas:** `/nosotros` relata la historia de Pastelería Mil Sabores y presenta al equipo desarrollador; `/blogs` y `/blog/:id` incluyen recetas con ingredientes y video tutorial de YouTube embebido; `/contacto` valida nombre, correo, teléfono chileno y mensaje de hasta 500 caracteres.

## 2.5 Guía de Uso — Panel de Gestión (`/admin`)

- **Modo Administrador:** Cuenta con menú lateral completo (*Dashboard*, *Órdenes / Boletas*, *Productos & Stock*, *Categorías*, *Usuarios*, *Reportes & Ventas* y *Mi Perfil Admin*). Permite crear, editar y eliminar productos y categorías, cambiar el estado de órdenes (`Pagada` → `En preparación` → `En despacho` → `Entregada`), revisar reportes financieros y administrar cuentas de usuario sin poder eliminar administradores.
- **Modo Vendedor:** Al iniciar sesión accede directamente a `/admin/productos`. El menú lateral muestra exclusivamente **Órdenes / Boletas** y **Productos & Stock**. Los botones de creación, edición, eliminación y cambio de estado permanecen ocultos, habilitando únicamente las acciones **Ver Detalle** del producto y **Mostrar Boleta**.

## 2.6 Uso de Swagger UI (`/swagger-ui.html`)

1. Abrir `http://localhost:8080/swagger-ui.html`.
2. Desplegar el módulo **1. Autenticación**, ejecutar `POST /api/v1/auth/login` con `admin@duoc.cl` / `admin123` y copiar el valor del campo `token`.
3. Presionar el botón **Authorize** en la esquina superior derecha, pegar el token JWT y confirmar.
4. Ejecutar cualquier endpoint protegido con **Try it out**.

## 2.7 Solución de Problemas Frecuentes

| Problema | Causa Probable | Solución |
| :--- | :--- | :--- |
| Error de conexión al iniciar el backend | Servicio MySQL detenido o credenciales distintas | Iniciar MySQL en el puerto `3306` y verificar `spring.datasource.username` y `password`. |
| Error `403 Forbidden` al editar un producto | Token perteneciente a un rol `VENDEDOR` o `CLIENTE` | Iniciar sesión con una cuenta `ADMINISTRADOR` (`admin@duoc.cl`). |
| Cupón `DUOC10` rechazado | El correo de contacto no pertenece a Duoc UC | Utilizar un correo `@duoc.cl`, `@profesor.duoc.cl` o `@duocuc.cl`. |
| No se puede eliminar una categoría o un usuario | La categoría tiene productos asignados o el usuario es administrador | Reasignar/eliminar primero los productos de la categoría; las cuentas administradoras están protegidas por regla de negocio. |

---

# PARTE 3 · Documento de Cobertura del Testing

## 3.1 Estrategia y Herramientas

- **Pruebas Unitarias Frontend:** Desarrolladas con **Jasmine 5.1.2**, ejecutadas con **Karma 6.4.4** sobre **ChromeHeadless**, renderizado de componentes reales mediante **@testing-library/react 16.3.3** e instrumentación de cobertura con **karma-coverage 2.2.1** + **istanbul-lib-instrument** (`test/istanbul-loader.cjs`).
- **Pruebas Unitarias Backend:** Desarrolladas con **JUnit 5** y **Mockito** (`spring-boot-starter-test`) sobre las capas de servicio críticas (`BoletaServiceTest`, `UsuarioServiceTest`).

## 3.2 Matriz Consolidada de Pruebas Unitarias Frontend (17/17 Aprobadas)

| N° | Criterio de Evaluación | Archivo de Especificación | Componente / Módulo Real | Validación Efectuada | Estado |
| :-: | :--- | :--- | :--- | :--- | :-: |
| **01** | Renderizado de listas | `test/1_render_list.spec.jsx` | `Categories` | Recorrido `.map()` de categorías y productos desde los servicios | Aprobado |
| **02** | Renderizado condicional | `test/2_render_conditional.spec.jsx` | `AlertMessage` | No renderiza nodos con mensaje vacío y despliega `role="alert"` cuando hay error | Aprobado |
| **03** | Props simples | `test/3_button_props.spec.jsx` | `Button` | Recepción de `label`, clase `btn-primary` e invocación de callback `onClick` | Aprobado |
| **04** | Props complejas | `test/4_product_card_props.spec.jsx` | `ProductCard` | Desestructuración del modelo producto, formato CLP (`$24.990`) y badge `OFERTA` | Aprobado |
| **05** | Gestión de estado | `test/5_form_state.spec.jsx` | `Login` | Actualización de inputs controlados `correo`/`clave` y accesos rápidos demo | Aprobado |
| **06** | Gestión de estado | `test/6_quantity_selector_state.spec.jsx` | `QuantitySelector` | Incremento y decremento numérico controlado respetando `min` y `max` | Aprobado |
| **07** | Simulación de eventos | `test/7_event_add_cart.spec.jsx` | `ProductCard` | `fireEvent.click` en `+ Agregar` disparando callback con el objeto producto | Aprobado |
| **08** | Simulación de eventos | `test/8_event_form_submit.spec.jsx` | `Contact` | Validación completa (incluyendo teléfono chileno) y mensaje de confirmación tras envío | Aprobado |
| **09** | Aislamiento con Spies | `test/9_mock_crud_service.spec.jsx` | `productService` | Mock con `jasmine.spyOn` sobre operaciones `getAll` y `create` | Aprobado |
| **10** | Lógica comercial | `test/10_mock_checkout_totals.spec.jsx` | `cartService` | Cálculo de subtotal, descuento `FELICES50` (−50%), despacho gratis `>= $30.000` y total | Aprobado |
| **11** | Convenio Duoc UC | `test/10_mock_checkout_totals.spec.jsx` | `isDuocEmail` / `cartService` | Validación de dominios institucionales y cálculo del 10% con `DUOC10` | Aprobado |
| **12** | RBAC en navegación | `test/11_roles_and_validations.spec.jsx` | `AdminSidebar` | Verifica que el rol `vendedor` solo vea Productos y Órdenes | Aprobado |
| **13** | Guardia de rutas | `test/11_roles_and_validations.spec.jsx` | `AdminLayout` | Verifica redirección a `/admin/productos` si `vendedor` intenta abrir `/admin/usuarios` | Aprobado |
| **14** | Validación de producto | `test/11_roles_and_validations.spec.jsx` | `ProductModal` | Código mín. 3, precio `0` (`FREE`) permitido y alerta visual de stock crítico | Aprobado |
| **15** | Algoritmo Módulo 11 | `test/11_roles_and_validations.spec.jsx` | `validarRutChileno` | Validación de RUN chileno válido e inválido con y sin puntos/guion | Aprobado |
| **16** | Versionado API y JWT | `test/12_api_rest_jwt.spec.jsx` | `api.js` / `tokenStorage` | Prefijo `/api/v1` y almacenamiento/limpieza de `token` y `refreshToken` | Aprobado |
| **17** | Renovación JWT (`401`) | `test/12_api_rest_jwt.spec.jsx` | `productosApi` / `request` | Inyección `Bearer`, captura de `401`, llamada a `/auth/refresh` y reintento exitoso `200` | Aprobado |

## 3.3 Resultado de Ejecución y Métricas de Cobertura (Istanbul)

Ejecución verificada mediante `npm run test:coverage` (respaldada en `resultado-testing.txt`):

```text
Chrome Headless 158.0.0.0 (Windows 10): Executed 17 of 17 SUCCESS (0.243 secs / 0.207 secs)
TOTAL: 17 SUCCESS

=============================== Coverage summary ===============================
Statements   : 39.68% ( 350/882 )
Branches     : 40.00% ( 272/680 )
Functions    : 30.86% ( 71/230 )
Lines        : 40.62% ( 325/800 )
================================================================================
```

### Análisis Técnico de Cobertura
- **Efectividad:** 100% de las pruebas aprobadas (`17/17 SUCCESS`) en `243 ms`.
- **Áreas críticas cubiertas:** Validaciones de negocio (`chileData.js`), cálculos de totales y cupones (`db.js`), cliente HTTP REST y renovación JWT (`api.js`), guardias RBAC (`AdminLayout.jsx`, `AdminSidebar.jsx`) y componentes reutilizables (`ProductCard`, `QuantitySelector`, `Button`, `AlertMessage`, `ProductModal`, `Login`, `Contact`, `Categories`).
- **Distribución del porcentaje global:** El porcentaje restante corresponde principalmente a vistas informativas estáticas (`About`, `Blogs`, `Home`) y contenedores de presentación sin lógica crítica compleja.

## 3.4 Pruebas Unitarias Backend (JUnit 5 + Mockito)

| Clase de Prueba | Casos Verificados |
| :--- | :--- |
| `BoletaServiceTest.java` | Creación exitosa de boleta con cupón `FELICES50` (−50%), envío gratis `>= $30.000` y descuento atómico de stock; rechazo de `DUOC10` con correo externo (`BusinessException`); rechazo por stock insuficiente. |
| `UsuarioServiceTest.java` | Bloqueo de eliminación de cuentas con rol `ADMINISTRADOR` (`BusinessException`); validación Módulo 11 de RUN chileno y verificación de dominios Duoc UC. |

---

# PARTE 4 · Documentación de APIs REST v1 (Swagger / OpenAPI 3)

La API REST se expone bajo el prefijo versionado **`/api/v1`** y se documenta mediante **Springdoc OpenAPI 3** en `/swagger-ui.html` y `/v3/api-docs`, utilizando esquema de seguridad HTTP `BearerAuth` (`JWT`).

## 4.1 Tabla Consolidada de Endpoints

### Módulo 1 · Autenticación (`/api/v1/auth`)
| Método | Endpoint | Acceso | Códigos HTTP | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Público | `200`, `400`, `401` | Autentica correo/clave con BCrypt y retorna `token`, `refreshToken` y `usuario`. |
| `POST` | `/api/v1/auth/register` | Público | `201`, `400` | Registra un nuevo cliente (RUN Módulo 11) y retorna sesión JWT activa. |
| `POST` | `/api/v1/auth/refresh` | Público | `200`, `400` | Valida el `refreshToken` y emite un nuevo par de tokens JWT. |
| `GET` | `/api/v1/auth/me` | Autenticado | `200`, `401` | Devuelve el perfil actualizado del usuario autenticado. |
| `PUT` | `/api/v1/auth/me` | Autenticado | `200`, `400`, `401` | Actualiza datos personales del usuario autenticado (sin permitir cambio de rol). |

### Módulo 2 · Productos (`/api/v1/productos`)
| Método | Endpoint | Acceso | Códigos HTTP | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/productos` | Público | `200` | Lista productos del catálogo (parámetro opcional `?categoria=...`). |
| `GET` | `/api/v1/productos/ofertas` | Público | `200` | Lista productos con `enOferta = true`. |
| `GET` | `/api/v1/productos/criticos` | Público | `200` | Lista productos con `stock <= stockCritico`. |
| `GET` | `/api/v1/productos/{codigo}` | Público | `200`, `404` | Retorna la ficha técnica completa del producto. |
| `POST` | `/api/v1/productos` | `ADMINISTRADOR` | `201`, `400`, `403` | Crea un nuevo producto validando código, precio `>= 0` y stock entero. |
| `PUT` | `/api/v1/productos/{codigo}` | `ADMINISTRADOR` | `200`, `400`, `403`, `404` | Actualiza datos, precio, stock o estado de oferta del producto. |
| `DELETE` | `/api/v1/productos/{codigo}` | `ADMINISTRADOR` | `204`, `403`, `404` | Elimina el producto del catálogo. |

### Módulo 3 · Categorías (`/api/v1/categorias`)
| Método | Endpoint | Acceso | Códigos HTTP | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/categorias` | Público | `200` | Lista todas las categorías con conteo de productos asignados. |
| `GET` | `/api/v1/categorias/{id}` | Público | `200`, `404` | Obtiene detalle de una categoría. |
| `POST` | `/api/v1/categorias` | `ADMINISTRADOR` | `201`, `400`, `403` | Crea una nueva categoría. |
| `PUT` | `/api/v1/categorias/{id}` | `ADMINISTRADOR` | `200`, `400`, `403`, `404` | Modifica nombre, descripción o imagen de la categoría. |
| `DELETE` | `/api/v1/categorias/{id}` | `ADMINISTRADOR` | `204`, `400`, `403`, `404` | Elimina la categoría si no tiene productos asociados. |

### Módulo 4 · Órdenes y Boletas (`/api/v1/boletas`)
| Método | Endpoint | Acceso | Códigos HTTP | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/boletas` | Público / Cliente | `201`, `400`, `404` | Registra boleta `@Transactional`, valida cupones, calcula totales y descuenta stock. |
| `GET` | `/api/v1/boletas/mias` | Autenticado | `200`, `401` | Lista el historial de boletas del usuario autenticado. |
| `GET` | `/api/v1/boletas` | `ADMIN` / `VENDEDOR` | `200`, `403` | Lista todas las boletas ordenadas por fecha descendente. |
| `GET` | `/api/v1/boletas/{id}` | `ADMIN` / `VENDEDOR` | `200`, `403`, `404` | Obtiene el detalle completo de una boleta por ID o número de orden. |
| `PATCH` | `/api/v1/boletas/{id}/estado` | `ADMINISTRADOR` | `200`, `400`, `403`, `404` | Actualiza el estado (`Pagada`, `En preparación`, `En despacho`, `Entregada`). |

### Módulo 5 · Usuarios y Reportes (`/api/v1/usuarios`, `/api/v1/reportes`)
| Método | Endpoint | Acceso | Códigos HTTP | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/v1/usuarios` | `ADMINISTRADOR` | `200`, `201`, `204`, `400`, `403` | Mantenedor completo de usuarios (bloquea eliminación de administradores). |
| `GET` | `/api/v1/usuarios/{id}/boletas` | `ADMINISTRADOR` | `200`, `403`, `404` | Historial de compras de un usuario específico. |
| `GET` | `/api/v1/reportes/resumen` | `ADMINISTRADOR` | `200`, `403` | Facturación bruta, descuentos, IVA 19%, stock crítico y ranking Top 5. |

## 4.2 Ejemplos de Contratos JSON

**Request `POST /api/v1/auth/login`:**
```json
{
  "correo": "admin@duoc.cl",
  "clave": "admin123"
}
```

**Response `200 OK`:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiJ9...",
  "type": "Bearer",
  "usuario": {
    "id": 1,
    "rut": "12.345.678-5",
    "nombre": "Administrador",
    "apellidos": "Duoc UC",
    "correo": "admin@duoc.cl",
    "rol": "administrador"
  }
}
```

**Request `POST /api/v1/boletas`:**
```json
{
  "cliente": {
    "nombre": "Camila",
    "apellidos": "González",
    "correo": "prueba1@gmail.com",
    "direccion": "Los Leones 890",
    "departamento": "Depto 304",
    "region": "Región Metropolitana de Santiago",
    "comuna": "Providencia"
  },
  "agendamiento": {
    "modalidad": "despacho",
    "fecha": "2026-12-20",
    "franjaHoraria": "tarde",
    "dedicatoria": "Feliz Cumpleaños"
  },
  "items": [
    { "id": "TC001", "cantidad": 1 }
  ],
  "cupon": "FELICES50"
}
```

---

# PARTE 5 · Documento de Integración Técnica (Frontend ↔ Backend ↔ MySQL)

## 5.1 Arquitectura en Capas

1. **Capa de Presentación (Frontend React 18):** Organizada en layouts (`StoreLayout`, `AdminLayout`), páginas, componentes reutilizables, contextos globales (`AuthContext`, `CartContext`) y capa de servicios (`src/services/api.js`, `src/services/db.js`, `src/services/chileData.js`).
2. **Capa de API y Lógica de Negocio (Backend Spring Boot 3.3):** Estructurada en paquetes `controller`, `service`, `repository`, `model`, `dto`, `security`, `config` y `exception` (`GlobalExceptionHandler` devolviendo errores JSON estandarizados para `400`, `401`, `403`, `404` y `500`).
3. **Capa de Persistencia (MySQL 8):** Esquema relacional `pasteleria_mil_sabores_db` gestionado por Spring Data JPA e Hibernate.

## 5.2 Modelo Relacional de Base de Datos (`pasteleria_mil_sabores_db`)

| Tabla | Clave Primaria | Claves Foráneas y Relaciones | Campos Principales |
| :--- | :--- | :--- | :--- |
| **`roles`** | `id` (BIGINT AI) | 1:N con `usuarios` | `nombre` (`ADMINISTRADOR`, `VENDEDOR`, `CLIENTE`, único) |
| **`usuarios`** | `id` (BIGINT AI) | `rol_id` → `roles(id)` · 1:N con `boletas` | `run` (UK), `nombre`, `apellidos`, `correo` (UK), `password_hash`, `fecha_nacimiento`, `region`, `comuna`, `direccion`, `departamento` |
| **`categorias`** | `id` (BIGINT AI) | 1:N con `productos` | `nombre` (UK), `descripcion`, `imagen` |
| **`productos`** | `codigo` (VARCHAR 50) | `categoria_id` → `categorias(id)` · 1:N con `detalle_boletas` | `nombre`, `descripcion`, `precio`, `precio_anterior`, `stock`, `stock_critico`, `imagen`, `destacado`, `en_oferta` |
| **`boletas`** | `id` (BIGINT AI) | `usuario_id` → `usuarios(id)` · 1:N con `detalle_boletas` (CASCADE) | `numero_orden` (UK), `fecha`, datos de cliente y entrega, `subtotal`, `descuento`, `cupon_aplicado`, `iva`, `envio`, `total`, `estado` |
| **`detalle_boletas`** | `id` (BIGINT AI) | `boleta_id` → `boletas(id)` · `producto_codigo` → `productos(codigo)` | `producto_codigo_snap`, `producto_nombre`, `producto_imagen`, `precio_unitario`, `cantidad`, `subtotal` |

## 5.3 Comunicación REST, Persistencia de Sesión y Renovación JWT

- **Inyección automática de credenciales:** El módulo `src/services/api.js` encapsula todas las peticiones HTTP `fetch`, agregando `Content-Type: application/json` y `Authorization: Bearer <token>` cuando existe sesión activa.
- **Renovación automática en `401 Unauthorized`:** Cuando el access token caduca y el servidor devuelve `401`, `api.js` invoca automáticamente `POST /api/v1/auth/refresh` usando el `refreshToken` almacenado, actualiza ambos tokens en `localStorage` y reintenta de forma transparente la solicitud original.
- **Persistencia de sesión al recargar (`F5`):** Al montarse la aplicación, `AuthContext.jsx` detecta el token almacenado y consulta `GET /api/v1/auth/me` para revalidar la vigencia del usuario y mantener su sesión activa de manera segura. Si el servidor confirma expiración (`401`) y el refresh falla, se limpia la sesión automáticamente.
- **Control de acceso en doble capa (RBAC):**
  - *Frontend:* `AdminLayout.jsx` y `AdminSidebar.jsx` restringen vistas y controles según rol (`vendedor` solo accede a `/admin/productos` y `/admin/ordenes` en solo lectura).
  - *Backend:* `SecurityConfig.java` y `JwtAuthenticationFilter.java` validan firma, expiración y `ROLE_*` en cada petición HTTP stateless, garantizando que cualquier acceso no autorizado reciba `403 Forbidden`.
- **Política CORS:** Configurada en `SecurityConfig.java` mediante `app.cors.allowed-origins` para permitir orígenes de desarrollo y producción, métodos `GET, POST, PUT, PATCH, DELETE, OPTIONS` y cabeceras `Authorization, Content-Type, Accept, Origin`.
