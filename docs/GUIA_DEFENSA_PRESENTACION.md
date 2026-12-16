# Guía de Defensa Oral — Evaluación Final Transversal (ET)
**Asignatura:** DSY1104 – Desarrollo Fullstack II (Duoc UC)  
**Ponderación Situación Evaluativa 2 (Presentación Individual):** 60% del Examen  
**Duración:** 15 minutos de exposición + 5 minutos de ronda de preguntas abiertas  
**Equipo:** Vicente Guzmán · Guillermo Manríquez · Daniel Parada  

---

## 1. Distribución Sugerida de la Presentación (15 minutos)

| Bloque | Tiempo | Responsable Sugerido | Indicadores que Cubre |
| :--- | :---: | :--- | :--- |
| **1. Frontend, Diseño, Validaciones y Git** | 4 min | **Guillermo Manríquez** | `IE1.1.2` (5%), `IE1.2.2` (5%), `IE1.3.2` (7%), `IE2.1.2` (9%) |
| **2. Testing Automatizado y Lógica Comercial** | 4 min | **Daniel Parada** | `IE2.3.2` (7%), `IE3.1.2` (10% — BD, Boletas, Stock, Cupones) |
| **3. Arquitectura AWS, API REST v1 y Seguridad JWT** | 5 min | **Vicente Guzmán** | `IE3.2.2` (9%), `IE3.3.2` (8%), Demo en vivo en AWS |
| **4. Demo Integrada End-to-End** | 2 min | **Los 3 integrantes** | Flujo completo Cliente → Compra → Vendedor (solo lectura) → Admin → Swagger |

> **Importante:** La calificación de la presentación es **individual**, por lo que **los 3 integrantes deben dominar los 8 indicadores** para la ronda de preguntas abiertas.

---

## 2. Guion Técnico por Indicador de la Rúbrica ET (60%)

### 1. `IE1.1.2` (5%) — HTML5 semántico y CSS externo
- **Qué explicar:** Estructura semántica con `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` y `<footer>`, enlaces funcionales, imágenes optimizadas, **video tutorial de YouTube embebido** (`src/pages/BlogDetail.jsx`) y hoja de estilos externa unificada (`src/index.css`) con paleta artesanal responsiva.

### 2. `IE1.2.2` (5%) — Validación de formularios en JavaScript
- **Qué explicar:** Validación en tiempo real y al enviar en Registro, Login, Contacto y modales Admin:
  - Algoritmo **Módulo 11** para RUN chileno (`src/services/chileData.js`), regiones y comunas dependientes de las 16 regiones de Chile.
  - Contraseñas de 4 a 10 caracteres, largos máximos (nombre 50/100, dirección 300, comentario 500 con contador), precio `>= 0` (`0 = FREE`), stock entero y alerta en vivo cuando `stock <= stockCritico`.

### 3. `IE1.3.2` (7%) — Operaciones en repositorio colaborativo GitHub
- **Qué explicar:** Mostrar ambos repositorios públicos (`Pasteleria_Mil_Sabores_P1_FSII` y `Pasteleria_Mil_Sabores_Backend_FSII`), flujo de ramas (`main`, `develop`, `feature/*`), Pull Requests, mensajes de commit semánticos (`feat:`, `fix:`, `docs:`, `style:`) y división equitativa de módulos entre Vicente, Guillermo y Daniel.

### 4. `IE2.1.2` (9%) — Frontend React 18 + Bootstrap 5 responsivo
- **Qué explicar:** Componentes funcionales bajo el principio **Single Responsibility** (`ProductCard`, `QuantitySelector`, `AlertMessage`, `Button`, `ProductModal`, `UserModal`, `ReceiptModal`), manejo de estado local (`useState`) y global (`AuthContext`, `CartContext`), enrutamiento declarativo con React Router v6 (incluyendo `/categorias`, `/ofertas`, `/checkout`, `/compra-exitosa`, `/compra-error` y `/admin/*`) y grilla responsiva Bootstrap 5.

### 5. `IE2.3.2` (7%) — Proceso de testeo unitario (Jasmine + Karma + Cobertura)
- **Qué explicar:** Suite automatizada de **17 pruebas unitarias (`17/17 SUCCESS`)** ejecutadas en `ChromeHeadless` con Karma + Jasmine + Testing Library, cubriendo renderizado de listas (`Categories`), condicional (`AlertMessage`), props (`Button`, `ProductCard`), estado (`Login`, `QuantitySelector`), eventos (`Contact`, agregar al carro), mocks/spies (`productService`, totales y `DUOC10`), roles (`AdminSidebar`, `AdminLayout`), validaciones (`ProductModal`, RUN Módulo 11) e integración REST/JWT (`12_api_rest_jwt.spec.jsx`), más reporte real de cobertura **Istanbul** (`karma-coverage`).

### 6. `IE3.1.2` (10%) — Backend Spring Boot 3.3 + Base de Datos MySQL (AWS RDS)
- **Qué explicar:** Arquitectura en capas (`controller`, `service`, `repository`, `model`, `dto`, `security`, `exception`), conexión JDBC/Hibernate a **Amazon RDS MySQL 8** con 6 tablas (`roles`, `usuarios`, `categorias`, `productos`, `boletas`, `detalle_boletas`), carga inicial automática (`DataSeeder`), pruebas JUnit 5/Mockito y lógica `@Transactional` en `BoletaService` para garantizar que nunca se venda sin stock.

### 7. `IE3.2.2` (9%) — Integración REST CRUD (`/api/v1`) y Swagger
- **Qué explicar:** Rutas versionadas `/api/v1/...`, cliente centralizado `src/services/api.js` con `fetch` + variables de entorno (`VITE_API_URL`), Nginx como reverse proxy en EC2 sirviendo frontend y API bajo el mismo origen sin errores de CORS, y pruebas en vivo en `/swagger-ui.html`.

### 8. `IE3.3.2` (8%) — Seguridad JWT, Roles y Persistencia de Sesión
- **Qué explicar:** Contraseñas hasheadas con `BCrypt`, tokens JWT HS256 (**Access Token + Refresh Token** con renovación automática ante `401` vía `/api/v1/auth/refresh`), validación de sesión en recargas `F5` mediante `GET /api/v1/auth/me` en `AuthContext.jsx`, y control RBAC en dos capas (Frontend oculta/redirige al `Vendedor` solo a Productos y Órdenes; Backend devuelve `403 Forbidden` y bloquea eliminación de cuentas `ADMINISTRADOR`).

---

## 3. Preguntas Frecuentes del Docente (y Respuestas Clave)

1. **¿Qué pasa si un vendedor intenta borrar un producto usando Postman o curl con su token?**  
   *Respuesta:* `SecurityConfig.java` exige `hasRole("ADMINISTRADOR")` en `DELETE /api/v1/productos/**`, por lo que Spring Security rechaza la petición con **HTTP 403 Forbidden** antes de llegar al controlador.
2. **¿Cómo garantizan que el stock no quede negativo si falla la creación de una boleta?**  
   *Respuesta:* El método `BoletaService.create()` está anotado con `@Transactional`; si un ítem no tiene stock suficiente o falla un paso posterior, Hibernate hace **rollback** completo de toda la transacción.
3. **¿Cómo se mantiene la sesión al presionar F5 y cómo funciona la renovación JWT?**  
   *Respuesta:* Guardamos `token` y `refreshToken` en `localStorage`. Al recargar, `AuthContext` llama a `GET /api/v1/auth/me`. Si el access token venció y el servidor responde `401`, `api.js` invoca automáticamente `POST /api/v1/auth/refresh`, renueva ambos tokens y reintenta la solicitud sin cerrar la sesión del usuario.
4. **¿Por qué su arquitectura en AWS conecta EC2 con RDS mediante Security Groups privados?**  
   *Respuesta:* Para evitar exponer el puerto `3306` de MySQL a Internet. Solo el Security Group de nuestra instancia EC2 tiene permiso de entrada al puerto `3306` de RDS, y el público solo accede al puerto `80` de Nginx.
