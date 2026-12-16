# Documento de Cobertura del Testing
**Proyecto:** Pastelería Mil Sabores  
**Asignatura:** DSY1104 – Desarrollo Fullstack II (Duoc UC)  
**Instancia:** Evaluación Parcial 2 & Evaluación Final Transversal (ET)  
**Equipo:** Vicente Guzmán · Guillermo Manríquez · Daniel Parada  

> **Norma de evidencias (Duoc UC):** Cada figura debe incluir **Número**, **Título en cursiva**, **Imagen con borde negro de `1px`** y **Nota explicativa**.

---

## 1. Estrategia y Herramientas de Testing

El aseguramiento de calidad abarca dos niveles complementarios:

1. **Pruebas Unitarias Frontend (Obligatorio `IE2.3.1` / `IE2.3.2`):**
   - **Framework de aserciones:** Jasmine `5.1.2`
   - **Test Runner:** Karma `6.4.4` sobre `ChromeHeadlessNoSandbox`
   - **Renderizado y eventos DOM:** `@testing-library/react` `16.3.3` + `fireEvent`
   - **Instrumentación y cobertura:** `karma-coverage` `2.2.1` + `istanbul-lib-instrument` (`test/istanbul-loader.cjs`), generando reporte en terminal (`text-summary`) y reporte interactivo HTML en `coverage/index.html`.
2. **Pruebas Unitarias Backend (Lógica de Negocio — `IE3.1.1`):**
   - **Framework:** JUnit 5 + Mockito (`spring-boot-starter-test`) sobre servicios de negocio (`BoletaServiceTest`, `UsuarioServiceTest`).

---

## 2. Matriz Consolidada de Pruebas Unitarias Frontend (17/17 Aprobadas)

| N° | Categoría de la Pauta | Archivo | Componente / Módulo Real | Qué Valida | Estado |
| :-: | :--- | :--- | :--- | :--- | :-: |
| **01** | Renderizado de listas | `test/1_render_list.spec.jsx` | `Categories` | Renderizado iterativo `.map()` de categorías y productos obtenidos de servicios reales | Aprobado |
| **02** | Renderizado condicional | `test/2_render_conditional.spec.jsx` | `AlertMessage` | No renderiza nodos cuando `message=""` y muestra `role="alert"` cuando hay error | Aprobado |
| **03** | Props simples | `test/3_button_props.spec.jsx` | `Button` | Recepción de `label`, variante Bootstrap `btn-primary` y disparo de callback `onClick` | Aprobado |
| **04** | Props complejas | `test/4_product_card_props.spec.jsx` | `ProductCard` | Desestructuración de producto, formato CLP (`$24.990`) y badge `OFERTA` | Aprobado |
| **05** | Gestión de estado | `test/5_form_state.spec.jsx` | `Login` | Control de inputs `correo`/`clave` y botones de acceso rápido demo | Aprobado |
| **06** | Gestión de estado | `test/6_quantity_selector_state.spec.jsx` | `QuantitySelector` | Incremento y decremento controlado respetando límites `min`/`max` | Aprobado |
| **07** | Simulación de eventos | `test/7_event_add_cart.spec.jsx` | `ProductCard` | `fireEvent.click` en `+ Agregar` invocando callback con el objeto producto | Aprobado |
| **08** | Simulación de eventos | `test/8_event_form_submit.spec.jsx` | `Contact` | Validación de campos (incluyendo teléfono chileno) y confirmación al enviar formulario | Aprobado |
| **09** | Mocks y Spies | `test/9_mock_crud_service.spec.jsx` | `productService` | Aislamiento de operaciones CRUD `getAll` y `create` con `spyOn` de Jasmine | Aprobado |
| **10** | Lógica comercial | `test/10_mock_checkout_totals.spec.jsx` | `cartService` | Cálculo de subtotal, cupón `FELICES50` (−50%), envío gratis `>= $30.000` y total | Aprobado |
| **11** | Convenio Duoc UC | `test/10_mock_checkout_totals.spec.jsx` | `isDuocEmail` / `cartService` | Restricción de `DUOC10` a dominios Duoc UC y cálculo del 10% | Aprobado |
| **12** | Seguridad por roles | `test/11_roles_and_validations.spec.jsx` | `AdminSidebar` | Ocultamiento de Dashboard, Categorías, Usuarios, Reportes y Perfil para `vendedor` | Aprobado |
| **13** | Guardia de rutas | `test/11_roles_and_validations.spec.jsx` | `AdminLayout` | Redirección automática a `/admin/productos` si un `vendedor` intenta entrar a `/admin/usuarios` | Aprobado |
| **14** | Reglas de producto | `test/11_roles_and_validations.spec.jsx` | `ProductModal` | Validación de código mín. 3, precio `0` (`FREE`) y alerta visual de stock crítico | Aprobado |
| **15** | Validación RUN | `test/11_roles_and_validations.spec.jsx` | `validarRutChileno` | Algoritmo Módulo 11 válido e inválido (con y sin puntos/guion) | Aprobado |
| **16** | Versionado API y JWT | `test/12_api_rest_jwt.spec.jsx` | `api.js` / `tokenStorage` | Verifica prefijo `/api/v1` y persistencia/limpieza de `token` + `refreshToken` | Aprobado |
| **17** | Renovación JWT (401) | `test/12_api_rest_jwt.spec.jsx` | `productosApi` / `request` | Inyección `Bearer`, captura de `401`, renovación vía `/auth/refresh` y reintento `200` | Aprobado |

---

## 3. Resultados de Ejecución y Reporte de Cobertura (Istanbul)

Comando ejecutado: `npm run test:coverage`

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

### Análisis de Cobertura
- **Tasa de aprobación:** **100% (`17/17 SUCCESS`)** en `0.243s`.
- **Cobertura sobre código crítico:** Los módulos críticos de negocio y seguridad (`src/services/api.js`, `src/services/db.js`, `src/services/chileData.js`, `src/layouts/AdminLayout.jsx`, `src/components/layout/AdminSidebar.jsx`, `src/components/admin/ProductModal.jsx`, `src/components/store/ProductCard.jsx`, `src/components/common/*`) están ejercitados directamente por la suite.
- **Oportunidades de mejora futura:** Incrementar cobertura sobre páginas puramente editoriales (`Home.jsx`, `About.jsx`, `Blogs.jsx`) e integrar pruebas E2E con Playwright/Cypress sobre la instancia AWS desplegada.

**Figura 1**  
*Ejecución de la suite Karma + Jasmine (17/17 SUCCESS) y resumen de cobertura Istanbul*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Terminal mostrando npm run test:coverage con TOTAL: 17 SUCCESS y tabla Coverage summary]`  
*Nota: Evidencia también respaldada en `resultado-testing.txt`.*

**Figura 2**  
*Reporte HTML interactivo de cobertura generado por `karma-coverage`*  
> `[INSERTAR CAPTURA CON BORDE NEGRO 1px: Navegador abriendo coverage/index.html con detalle por carpeta y archivo]`  
*Nota: Ruta local generada tras `npm run test:coverage`: `coverage/index.html`.*

---

## 4. Pruebas Unitarias del Backend (JUnit 5 + Mockito)

Repositorio `Pasteleria_Mil_Sabores_Backend_FSII` (`mvn test`):

| Archivo de Prueba | Casos Verificados |
| :--- | :--- |
| `BoletaServiceTest.java` | 1) Creación de boleta con cupón `FELICES50` (−50%), envío gratis `>= $30.000` y descuento atómico de stock. 2) Rechazo de cupón `DUOC10` con correo no institucional (`BusinessException`). 3) Rechazo de compra cuando la cantidad supera el stock disponible. |
| `UsuarioServiceTest.java` | 1) Bloqueo de eliminación de cuentas con rol `ADMINISTRADOR`. 2) Validación de RUN chileno Módulo 11 y verificación de dominios Duoc UC. |
