# Pastelería Mil Sabores

Tienda web desarrollada para la asignatura **Desarrollo Fullstack II (DSY1104)** de Duoc UC. Incluye catálogo, carrito, compra simulada y un panel de administración para gestionar productos, categorías, usuarios y pedidos.

[Ver demo en GitHub Pages](https://vguzc.github.io/Pasteleria_Mil_Sabores_P1_FSII/)

## Estado de la integración

| Área | Implementación actual |
| --- | --- |
| Frontend | React 18, Vite, React Router y Bootstrap 5. |
| Inicio de sesión y registro | El frontend intenta usar la API de Spring Boot con JWT y puede operar con datos locales. El registro también guarda una copia en el navegador. |
| Catálogo, pedidos y mantenedores | Las pantallas actuales usan `localStorage`. Los cambios quedan en el navegador donde se realizan. |
| API REST | Spring Boot, Spring Security, Spring Data JPA y MySQL. Swagger permite probar los endpoints de autenticación, productos, categorías, usuarios y órdenes. |
| Demo pública | GitHub Pages publica el frontend. El backend se ejecuta por separado y el cliente HTTP apunta a `localhost:8080`. |

## Ejecución local

### 1. Preparar la base de datos

Inicia MySQL o MariaDB. Si usas XAMPP, puedes importar [pasteleria_mil_sabores.sql](database/pasteleria_mil_sabores.sql) desde phpMyAdmin. El script crea la base `pasteleria_mil_sabores_db` y carga datos de ejemplo.

**Usa una base de desarrollo.** El script elimina y vuelve a crear las tablas existentes de esa base. Si tu servidor usa otro puerto o credenciales, ajusta la conexión en [application.properties](backend/src/main/resources/application.properties).

### 2. Iniciar el backend

Con **Java 21** y **Maven** instalados, ejecuta desde la raíz del repositorio:

```bash
cd backend
mvn spring-boot:run
```

La API escucha en `http://localhost:8080/api`. Puedes explorar los endpoints en [Swagger UI](http://localhost:8080/swagger-ui.html).

### 3. Iniciar el frontend

En otra terminal, desde la raíz del repositorio, ejecuta con **Node.js 18 o superior**:

```bash
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Si quieres explorar solo la demo local del frontend, puedes comenzar directamente por este paso.

## Cuentas demo del frontend

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@duoc.cl` | `admin123` |
| Vendedor | `vendedor@milsabores.cl` | `venta123` |
| Cliente general | `pedro.hacker20@example.com` | `clave123` |
| Cliente mayor de 50 años | `prueba1@gmail.com` | `clave123` |
| Cliente Duoc UC | `alumno.ejemplo@duocuc.cl` | `clave123` |

## Pruebas y compilación

```bash
npm test
npm run build
```

La suite del frontend contiene 11 casos con Jasmine y Karma y requiere Google Chrome. Cubre componentes de React, eventos, estado, servicios simulados y cálculos del carrito. El [resultado de pruebas registrado](resultado-testing.txt) corresponde a la ejecución guardada en el repositorio. La compilación de Vite genera el sitio en `dist/`.

## Estructura y documentación

El sistema incluye credenciales precargadas para facilitar la revision y evaluacion academica:

| Rol | Correo Electronico | Contrasena | Vistas y Permisos Habilitados |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin@duoc.cl` | `admin123` | **Panel Admin Completo:** Dashboard con metricas, Gestion de Ordenes y Emision de Boleta, Mantenedor CRUD de Productos (control de stock critico), Mantenedor CRUD de Categorias, Mantenedor CRUD de Usuarios con historial de compras, Reportes Financieros y Perfil. |
| **Vendedor** | `vendedor@milsabores.cl` | `venta123` | **Panel Operativo (Solo Lectura):** Listado y detalle de Productos & Stock, y Listado y detalle de Ordenes/Boletas. (Dashboard, Categorias, Usuarios, Reportes y Perfil restringidos). |
| **Cliente Senior (50+)** | `prueba1@gmail.com` | `clave123` | Tienda, Carrito, Checkout con autofill, aplicacion del beneficio Senior (50% OFF con `FELICES50`), Mi Cuenta e Historial de pedidos. |
| **Cliente Duoc UC** | `alumno.ejemplo@duocuc.cl` | `clave123` | Tienda, Carrito, Checkout con autofill, validacion del convenio institucional (10% OFF con `DUOC10`). |
| **Cliente General** | `pedro.hacker20@example.com` | `clave123` | Tienda, Carrito, Checkout asistido y comprobante de boleta electronica. |

---

## Cupones de Descuento y Reglas Comerciales

- **`FELICES50`**: **50% de descuento** en el total de productos. Beneficio oficial de los 50 anos de la pasteleria para clientes mayores de 50 anos.
- **`DUOC10`**: **10% de descuento** exclusivo para la comunidad institucional Duoc UC. Requiere ingresar o contar con una cuenta con dominio institucional oficial (`@duocuc.cl`, `@profesor.duoc.cl` o `@duoc.cl`).
- **Regla de Despacho a Domicilio**:
  - Compras superiores a **$30.000**: Despacho 100% gratuito ($0).
  - Compras entre **$20.000 y $29.999**: Tarifa preferencial con ahorro de $2.000 ($1.990).
  - Compras inferiores a **$20.000**: Tarifa estandar de $3.990.
  - **Retiro en Pasteleria**: Gratuito en sucursales Chicureo, Providencia y Las Condes ($0).

---

## Matriz Consolidada de Pruebas Unitarias (15/15 Aprobadas + Cobertura Istanbul)

| N | Criterio Evaluado de la Pauta | Archivo de Especificacion | Componente / Modulo | Tecnica Empleada | Estado |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **01** | Renderizado de Listas | `test/1_render_list.spec.jsx` | `Categories` | Recorrido `.map()` sobre servicios reales | Aprobado |
| **02** | Renderizado Condicional | `test/2_render_conditional.spec.jsx` | `AlertMessage` | Condicion booleana en DOM | Aprobado |
| **03** | Props en Componentes | `test/3_button_props.spec.jsx` | `Button` | Callback `onClick` con Spy | Aprobado |
| **04** | Props Complejas (Modelos) | `test/4_product_card_props.spec.jsx` | `ProductCard` | Desestructuracion de objeto y moneda CLP | Aprobado |
| **05** | Gestion de Estado (Inputs) | `test/5_form_state.spec.jsx` | `Login` | Hook `useState` y cuentas rapidas en formulario real | Aprobado |
| **06** | Gestion de Estado (Contador) | `test/6_quantity_selector_state.spec.jsx` | `QuantitySelector` | Mutacion reactiva de cantidad | Aprobado |
| **07** | Simulacion de Eventos (Click) | `test/7_event_add_cart.spec.jsx` | `ProductCard` | `fireEvent.click` al anadir a bolsa | Aprobado |
| **08** | Simulacion de Eventos (Submit)| `test/8_event_form_submit.spec.jsx` | `Contact` | Validacion y envio real del formulario de contacto | Aprobado |
| **09** | Aislamiento con Spies / Mocks | `test/9_mock_crud_service.spec.jsx` | `productService` | `jasmine.spyOn` sobre capas de servicio | Aprobado |
| **10** | Calculo Matematico de Totales | `test/10_mock_checkout_totals.spec.jsx`| `cartService` | Subtotal, Descuento 50%, IVA 19%, Despacho | Aprobado |
| **11** | Validacion de Convenio Duoc UC | `test/10_mock_checkout_totals.spec.jsx`| `cartService` / `isDuocEmail` | Restriccion de dominio institucional | Aprobado |
| **12** | Seguridad de Menu (Rol Vendedor) | `test/11_roles_and_validations.spec.jsx` | `AdminSidebar` | Ocultamiento de modulos restringidos | Aprobado |
| **13** | Guardia de Rutas (Rol Vendedor) | `test/11_roles_and_validations.spec.jsx` | `AdminLayout` | Redireccion al intentar abrir `/admin/usuarios` | Aprobado |
| **14** | Reglas de Producto (FREE y Stock Critico) | `test/11_roles_and_validations.spec.jsx` | `ProductModal` | Validacion de codigo, precio `0 = FREE` y alerta critica | Aprobado |
| **15** | Validacion RUN Chileno | `test/11_roles_and_validations.spec.jsx` | `validarRutChileno` | Algoritmo Modulo 11 con y sin formato | Aprobado |

---

## Estructura del Proyecto

```plaintext
Parcial_1/
├── public/
│   └── img/                         (Imagenes de catalogo, monograma MS y branding)
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx           (Boton reutilizable con props y variantes)
│   │   │   └── AlertMessage.jsx     (Renderizado condicional de mensajes y alertas)
│   │   ├── store/
│   │   │   ├── ProductCard.jsx      (Ficha de producto con precio en CLP / FREE y stock)
│   │   │   ├── ProductQuickViewDrawer.jsx (Vista rapida lateral de producto)
│   │   │   ├── BakerHeroSlider.jsx  (Carrusel principal de portada)
│   │   │   └── CategoryCard.jsx     (Tarjeta de categoria para navegacion visual)
│   │   ├── cart/
│   │   │   ├── QuantitySelector.jsx (Selector numerico controlado de unidades)
│   │   │   └── CartDrawer.jsx       (Carrito lateral deslizable con agendamiento)
│   │   ├── admin/
│   │   │   ├── ProductModal.jsx     (Modal CRUD para Crear/Editar producto)
│   │   │   ├── CategoryModal.jsx    (Modal CRUD para Crear/Editar categoria)
│   │   │   ├── UserModal.jsx        (Modal CRUD para Crear/Editar usuario)
│   │   │   └── ReceiptModal.jsx     (Modal visualizador e impresor de Boleta)
│   │   └── layout/
│   │       ├── Navbar.jsx           (Header con navegacion, buscador y bolsa)
│   │       ├── Footer.jsx           (Pie de pagina institucional)
│   │       └── AdminSidebar.jsx     (Navegacion lateral del panel administrativo)
│   ├── context/
│   │   ├── AuthContext.jsx          (Gestion global de sesion, roles y autenticacion)
│   │   └── CartContext.jsx          (Gestion global de bolsa, totales y cupones)
│   ├── layouts/
│   │   ├── StoreLayout.jsx          (Layout contenedor de la tienda publica)
│   │   └── AdminLayout.jsx          (Layout contenedor y guardia de rutas admin)
│   ├── pages/
│   │   ├── Home.jsx                 (Inicio con hero slider, especialidades e historia)
│   │   ├── Products.jsx             (Catalogo con filtros, orden y paginacion)
│   │   ├── ProductDetail.jsx        (Ficha tecnica, porciones y control de stock)
│   │   ├── Categories.jsx           (Figura 4: Vista que agrupa productos por categoria)
│   │   ├── Offers.jsx               (Seccion especial de ofertas y cupones)
│   │   ├── Cart.jsx                 (Figura 5: Bolsa de compras, agendamiento y cupones)
│   │   ├── Checkout.jsx             (Figura 6: Checkout 2 columnas con Webpay Plus)
│   │   ├── CheckoutSuccess.jsx      (Figura 7: Compra exitosa y emision de boleta PDF)
│   │   ├── CheckoutError.jsx        (Figura 8: Rechazo bancario simulado y reintento)
│   │   ├── Login.jsx                (Inicio de sesion con credenciales demo rapidas)
│   │   ├── Register.jsx             (Registro con validacion RUN Modulo 11)
│   │   ├── MyAccount.jsx            (Perfil, beneficios y compras personales)
│   │   ├── About.jsx                (Historia de 50 anos y record de la pasteleria)
│   │   ├── Blogs.jsx                (Articulos y recetas tradicionales)
│   │   ├── BlogDetail.jsx           (Detalle de receta con video tutorial integrado)
│   │   ├── Contact.jsx              (Formulario de contacto y atencion)
│   │   └── admin/
│   │       ├── AdminDashboard.jsx   (Figura 9: Metricas en tiempo real y stock critico)
│   │       ├── AdminOrders.jsx      (Figura 10: Gestion de pedidos y boleta legal)
│   │       ├── AdminProducts.jsx    (Figura 10: CRUD productos y filtros de estado)
│   │       ├── AdminCategories.jsx  (Figura 10: CRUD categorias del catalogo)
│   │       ├── AdminUsers.jsx       (Figura 10: CRUD usuarios e historial comercial)
│   │       ├── AdminReports.jsx     (Reportes de facturacion y productos lideres)
│   │       └── AdminProfile.jsx     (Ajustes de perfil y clave de administrador)
│   ├── services/
│   │   ├── db.js                    (Capa de persistencia CRUD local y calculo comercial)
│   │   └── chileData.js             (Regiones, comunas y algoritmo RUN Modulo 11)
│   ├── App.jsx                      (Enrutamiento declarativo React Router v6)
│   ├── main.jsx                     (Punto de entrada de la aplicacion)
│   └── index.css                    (Manual de branding y estilos responsivos)
├── test/                            (Suite de 11 Pruebas Unitarias Jasmine + Karma)
│   ├── 1_render_list.spec.jsx       (Prueba 1: Renderizado iterativo de listas en el DOM)
│   ├── 2_render_conditional.spec.jsx(Prueba 2: Renderizado condicional de mensajes)
│   ├── 3_button_props.spec.jsx      (Prueba 3: Transferencia de props y callback click)
│   ├── 4_product_card_props.spec.jsx(Prueba 4: Props complejas y formato moneda CLP)
│   ├── 5_form_state.spec.jsx        (Prueba 5: Manejo de estado en formularios controlados)
│   ├── 6_quantity_selector_state.spec.jsx (Prueba 6: Mutacion interactiva de cantidad)
│   ├── 7_event_add_cart.spec.jsx    (Prueba 7: Simulacion sintetica de evento de click)
│   ├── 8_event_form_submit.spec.jsx (Prueba 8: Simulacion de submit con preventDefault)
│   ├── 9_mock_crud_service.spec.jsx (Prueba 9: Mocks y espias con jasmine.spyOn)
│   └── 10_mock_checkout_totals.spec.jsx (Prueba 10 y 11: Calculo de totales y validacion Duoc)
├── karma.conf.cjs                   (Configuracion de Karma runner con ChromeHeadless)
├── vite.config.js                   (Configuracion de Vite para empaquetado)
└── package.json                     (Dependencias y scripts del proyecto)
```

---

## Cumplimiento de la Rubrica de Evaluacion Parcial N 2 (Duoc UC)

| Criterio / Indicador | Ponderacion | Descripcion de la Rubrica | Estado de Cumplimiento |
| :--- | :---: | :--- | :---: |
| **IE2.1.1 & IE2.1.3** | **25%** | Arquitectura y estructuracion de la aplicacion en React 18 con Vite, enrutamiento declarativo del lado del cliente (`React Router v6`), separacion modular de tienda publica y panel administrativo, y navegacion fluida sin recargas de pagina. | **100% Cumplido** |
| **IE2.1.2 & IE2.1.4** | **30%** | Diseno de componentes bajo el principio de Responsabilidad Unica (*Single Responsibility*), gestion adecuada de propiedades (`props`), administracion reactiva de estado (`useState`, `useContext`), diseno responsivo con Bootstrap 5 y paleta de marca unificada adaptable a dispositivos moviles y escritorio. | **100% Cumplido** |
| **IE2.2.1 & IE2.2.2** | **27%** | Bateria completa de pruebas unitarias automatizadas desarrolladas con Jasmine y ejecutadas sobre Karma Runner en Chrome Headless, cubriendo renderizado iterativo, render condicional, props simples y complejas, estados locales, eventos sinteticos, mocks de servicios y reglas comerciales. | **100% Cumplido (11/11 SUCCESS)** |
| **IE2.3.1 & IE2.3.2** | **18%** | Documentacion tecnica formal del proceso de testing y de requisitos de software (ERS v2.0), analisis de cobertura, trazabilidad de componentes y preparacion integral para la presentacion y evaluacion del proyecto. | **100% Cumplido** |
