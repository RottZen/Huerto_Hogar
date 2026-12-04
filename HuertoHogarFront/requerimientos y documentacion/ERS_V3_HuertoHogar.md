# Especificacion de Requisitos de Software (ERS)
## Proyecto: Tienda Online "HuertoHogar" (Version 3.1 - Examen Final Transversal)

**Asignatura:** DSY1104 - Desarrollo Fullstack II  
**Evaluacion:** Examen Final Transversal (EFT)  
**Seccion:** 011D  
**Equipo de Trabajo:** Traiganmen al JSON  
**Integrantes:** Valentina Vera, David Zapata y Diego Gajardo  
**Fecha:** 04 de Diciembre de 2026  
**Version:** 3.1 (Final — Fullstack Spring Boot + AWS RDS MySQL + JWT + NGINX + Vitest)

---

## 1. Introduccion

### 1.1 Proposito
El presente documento formaliza la Especificacion de Requisitos de Software (ERS) en su version final 3.1 para la plataforma e-commerce **HuertoHogar**, detallando la integracion completa entre el frontend desarrollado en **React + Vite** y el backend distribuido en tres microservicios **Spring Boot 3.5** conectados a **MySQL en AWS RDS**, con comunicacion via **API REST versionada (`/api/v1/...`)**, proxy inverso **NGINX** (incluyendo `location /swagger-ui/`), documentacion interactiva **Swagger / OpenAPI** y seguridad basada en **Spring Security + JWT**.

### 1.2 Alcance del Sistema
La version final consolida la arquitectura cliente-servidor y las correcciones del Examen Final Transversal:
- Tres microservicios independientes: `producto-service` (puerto 8080), `usuario-service` (puerto 8081) y `pedido-service` (puerto 8082).
- Persistencia relacional en AWS RDS MySQL (`huertohogar_productos`, `huertohogar_usuarios`, `huertohogar_pedidos`) gestionada con Spring Data JPA / Hibernate.
- Autenticacion stateless con tokens JWT firmados con HMAC-SHA256, encriptacion de contrasenas con BCrypt y renovacion de sesion (`/api/v1/auth/refresh`).
- Control de acceso basado en roles en backend y frontend para tres perfiles: **Administrador**, **Vendedor** y **Cliente**, incluyendo bloqueo estricto de rutas de tienda para el rol **Vendedor** (`StoreRoute`) y validacion de propietario en el historial de pedidos (`GET /api/v1/pedidos?usuarioId=`).
- Edicion completa de productos desde el panel administrativo, actualizacion automatica de stock tras confirmar compra, validacion de stock maximo en carrito y feedback inline sin dialogos bloqueantes.
- Configuracion de proxy inverso NGINX (`nginx/huertohogar.conf`) con `location /swagger-ui/`, `/v3/api-docs` y prefijos por microservicio (`/productos/swagger-ui/`, `/usuarios/swagger-ui/`, `/pedidos/swagger-ui/`), respaldada por `server.forward-headers-strategy=framework`.
- Pruebas unitarias automatizadas en frontend (**28 casos `PU-001` a `PU-028`** en Vitest + React Testing Library) y backend (**11 pruebas** en JUnit 5 + Mockito).

### 1.3 Referencias Normativas
- Estandar IEEE 830-1998 para la Especificacion de Requisitos de Software.
- Pauta y Rubrica DSY1104 - Evaluacion Final Transversal (EFT).
- Anexo 1: Instrucciones del Examen Final Transversal.

---

## 2. Descripcion General del Sistema

### 2.1 Arquitectura General
1. **Frontend SPA (`HuertoHogarFront`):** Aplicacion React 19 + Vite + Bootstrap 5. Consume los microservicios mediante `fetch` usando configuracion centralizada en `src/config/api.js`.
2. **Proxy Inverso (`NGINX`):** Sirve el compilado estatico de React (`dist/`), enruta `/api/v1/*` a los tres microservicios y expone Swagger UI bajo `location /swagger-ui/` y prefijos dedicados por servicio.
3. **Microservicio de Productos (`producto-service`, puerto 8080):** Gestiona el catalogo, filtros por categoria/nombre, CRUD administrativo y control transaccional de stock.
4. **Microservicio de Usuarios y Seguridad (`usuario-service`, puerto 8081):** Gestiona registro, autenticacion, emision/renovacion de JWT, perfil de usuario y programa HuertoPuntos.
5. **Microservicio de Pedidos (`pedido-service`, puerto 8082):** Orquesta la confirmacion de compras consultando precios reales en `producto-service`, validando usuario en `usuario-service`, descontando stock (con compensacion ante fallos), calculando puntos (10%) y exponiendo seguimiento e historial protegido.

### 2.2 Modelo de Datos y Decision de Diseno
- Tablas implementadas en MySQL RDS: `productos`, `usuarios`, `pedidos` y `detalle_pedido` (relacion 1:N con `pedidos`).
- **Nota sobre `categoria`:** En lugar de mantener una tabla separada `CATEGORIA`, el campo `categoria` se modela en `productos` con validacion de dominio en `ProductoService` (`frutas`, `verduras`, `organicos`, `lacteos`), simplificando consultas y filtros de la API manteniendo la integridad de categorias permitidas.

### 2.3 Perfiles y Roles de Usuario
- **Administrador (`admin`):** Acceso total al sistema. Puede crear, editar todos los campos y eliminar productos, ver detalle de productos y ordenes, y cambiar el estado de los pedidos.
- **Vendedor (`vendedor`):** Acceso restringido exclusivamente al panel de gestion en modo solo lectura. Visualiza el listado y detalle de productos y el listado y detalle de ordenes; las rutas de tienda (`/`, `/catalogo`, `/carrito`, `/seguimiento`, `/perfil`) redirigen automaticamente a `/admin`.
- **Cliente (`user`):** Accede a la tienda, catalogo, carrito, confirmacion de compras (con actualizacion automatica de stock y puntos), seguimiento de pedidos, actualizacion de perfil e historial real de compras (validado por propietario en backend).
- **Visitante:** Navega por inicio, catalogo, seguimiento por codigo, login y registro.

---

## 3. Requerimientos Funcionales (RF)

| ID | Nombre | Descripcion | Prioridad |
|---|---|---|---|
| **RF-01** | **Catalogo y Filtros REST** | El frontend consulta `GET /api/v1/productos` con filtros opcionales por categoria y texto, validando disponibilidad de stock. | Alta |
| **RF-02** | **CRUD Completo Protegido** | Solo usuarios autenticados con rol `ADMIN` pueden crear, editar (todos los campos) o eliminar productos en `/api/v1/productos` con manejo de errores HTTP. | Critica |
| **RF-03** | **Autenticacion y Registro JWT** | `POST /api/v1/auth/register` crea clientes con 50 puntos; `POST /api/v1/auth/login` valida BCrypt y emite JWT con rol. | Critica |
| **RF-04** | **Persistencia y Renovacion de Sesion** | El frontend persiste el token en `localStorage` y lo valida/renueva al recargar mediante `POST /api/v1/auth/refresh`. | Alta |
| **RF-05** | **Restriccion de Vistas y Rutas por Rol** | `ProtectedRoute`, `StoreRoute` y `Navbar` restringen enlaces y rutas directas segun rol (`admin`, `vendedor`, `user`). | Critica |
| **RF-06** | **Confirmacion de Pedido Distribuida** | `POST /api/v1/pedidos` valida stock y precios reales, descuenta inventario, suma 10% en HuertoPuntos y refresca catalogo y sesion en frontend. | Alta |
| **RF-07** | **Seguimiento e Historial Protegido** | `Seguimiento.jsx` consulta `GET /api/v1/pedidos/{codigo}` (soportando `?codigo=` en URL) y `Perfil.jsx` consulta `GET /api/v1/pedidos?usuarioId={id}` validado en backend. | Alta |
| **RF-08** | **Gestion de Estados de Orden** | El administrador puede actualizar el estado de una orden (0 a 3) mediante `PUT /api/v1/pedidos/{codigo}/estado`. | Media |
| **RF-09** | **Swagger OpenAPI y Proxy NGINX** | Cada microservicio expone `/swagger-ui/index.html` con Bearer JWT y NGINX publica `location /swagger-ui/` y `/v3/api-docs` en `nginx/huertohogar.conf`. | Alta |

---

## 4. Requerimientos No Funcionales (RNF)

| ID | Nombre | Descripcion |
|---|---|---|
| **RNF-01** | **Arquitectura Stateless** | Los tres microservicios operan en modo `SessionCreationPolicy.STATELESS`, validando cada peticion privada mediante token JWT en cabecera `Authorization: Bearer`. |
| **RNF-02** | **Versionado de API REST** | Todos los controladores utilizan el prefijo `/api/v1/` siguiendo buenas practicas RESTful. |
| **RNF-03** | **Persistencia en la Nube (RDS)** | Los tres servicios se conectan a MySQL en AWS RDS (`huertohogar.cyr0rif3v4m6.us-east-1.rds.amazonaws.com`) con credenciales configurables por variables de entorno. |
| **RNF-04** | **Manejo Uniforme de Errores** | Los microservicios usan `GlobalExceptionHandler` y propagacion fiel de codigos HTTP (400, 401, 403, 404, 409) en `UsuarioClient` y `ProductoClient`. |
| **RNF-05** | **Calidad y Mantenibilidad** | Codigo modular separado por capas, pruebas unitarias documentadas con ubicacion exacta (`PU-001`..`PU-028`) y estandar HTML5/CSS3/Bootstrap 5 sin elementos `<main>` anidados. |

---

## 5. Verificacion y Pruebas
- **Backend:** 11 pruebas unitarias con JUnit 5 y Mockito en `ProductoServiceTest` (4), `UsuarioServiceTest` (4) y `PedidoServiceTest` (3).
- **Frontend:** 28 pruebas unitarias en español (`PU-001` a `PU-028`) con Vitest y React Testing Library en `HuertoHogarFront/src/test/` (`App.test.jsx`, `Components.test.jsx`, `Pages.test.jsx`), registradas con su ubicacion exacta (carpeta, archivo y linea) en `Registro_Pruebas_Unitarias.xlsx`.
