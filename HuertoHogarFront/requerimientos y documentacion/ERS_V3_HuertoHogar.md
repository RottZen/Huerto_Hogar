# Especificacion de Requisitos de Software (ERS)
## Proyecto: Tienda Online "HuertoHogar" (Version 3.0 - Integracion Fullstack)

**Asignatura:** DSY1104 - Desarrollo Fullstack II  
**Evaluacion:** Evaluacion Parcial N 3 (40%)  
**Equipo de Trabajo:** Traiganmen al JSON  
**Fecha:** Noviembre 2026  
**Version:** 3.0 (Backend Spring Boot + AWS RDS MySQL + Seguridad JWT + Integracion REST)

---

## 1. Introduccion

### 1.1 Proposito
El presente documento formaliza la Especificacion de Requisitos de Software (ERS) en su version 3.0 para la plataforma e-commerce **HuertoHogar**, detallando la integracion completa entre el frontend desarrollado en **React + Vite** y el backend distribuido en tres microservicios **Spring Boot 3.5** conectados a **MySQL en AWS RDS**, con comunicacion via **API REST versionada (`/api/v1/...`)**, documentacion interactiva **Swagger / OpenAPI** y seguridad basada en **Spring Security + JWT**.

### 1.2 Alcance del Sistema
La version 3.0 evoluciona desde la persistencia local (`localStorage`) hacia una arquitectura cliente-servidor completa:
- Tres microservicios independientes: `producto-service` (puerto 8080), `usuario-service` (puerto 8081) y `pedido-service` (puerto 8082).
- Persistencia relacional en AWS RDS MySQL (`huertohogar_productos`, `huertohogar_usuarios`, `huertohogar_pedidos`) gestionada con Spring Data JPA / Hibernate.
- Autenticacion stateless con tokens JWT firmados con HMAC-SHA256, encriptacion de contrasenas con BCrypt y renovacion de sesion (`/api/v1/auth/refresh`).
- Control de acceso basado en roles tanto en backend como en frontend para tres perfiles: **Administrador**, **Vendedor** y **Cliente**.
- Documentacion de todos los endpoints en Swagger UI (`/swagger-ui/index.html`) con soporte Bearer JWT.
- Pruebas unitarias automatizadas en frontend (Vitest + React Testing Library) y backend (JUnit 5 + Mockito).

### 1.3 Referencias Normativas
- Estandar IEEE 830-1998 para la Especificacion de Requisitos de Software.
- Pauta de Evaluacion y Rubrica DSY1104 - Evaluacion Parcial N 3.
- Anexo 1: Instrucciones para el desarrollo de la Evaluacion 3 (40%).

---

## 2. Descripcion General del Sistema

### 2.1 Arquitectura General
1. **Frontend SPA (`HuertoHogarFront`):** Aplicacion React 19 + Vite + Bootstrap 5. Consume los microservicios mediante `fetch` usando configuracion centralizada en `src/config/api.js`.
2. **Microservicio de Productos (`producto-service`, puerto 8080):** Gestiona el catalogo, filtros por categoria/nombre, CRUD administrativo y control transaccional de stock.
3. **Microservicio de Usuarios y Seguridad (`usuario-service`, puerto 8081):** Gestiona registro, autenticacion, emision/renovacion de JWT, perfil de usuario y programa HuertoPuntos.
4. **Microservicio de Pedidos (`pedido-service`, puerto 8082):** Orquesta la confirmacion de compras consultando precios reales en `producto-service`, validando usuario en `usuario-service`, descontando stock (con compensacion ante fallos), calculando puntos (10%) y exponiendo seguimiento e historial.

### 2.2 Modelo de Datos y Decision de Diseno
- Tablas implementadas en MySQL RDS: `productos`, `usuarios`, `pedidos` y `detalle_pedido` (relacion 1:N con `pedidos`).
- **Nota sobre `categoria`:** En lugar de mantener una tabla separada `CATEGORIA`, el campo `categoria` se modela en `productos` con validacion de dominio en `ProductoService` (`frutas`, `verduras`, `organicos`, `lacteos`), simplificando consultas y filtros de la API manteniendo la integridad de categorias permitidas.

### 2.3 Perfiles y Roles de Usuario
- **Administrador (`admin`):** Acceso total al sistema. Puede crear, editar y eliminar productos, ver detalle de productos y ordenes, y cambiar el estado de los pedidos.
- **Vendedor (`vendedor`):** Acceso restringido exclusivamente al panel de gestion en modo solo lectura. Visualiza el listado y detalle de productos y el listado y detalle de ordenes; el resto de enlaces de tienda (Inicio, Catalogo, Seguimiento, Carrito) se ocultan en la navegacion.
- **Cliente (`user`):** Accede a la tienda, catalogo, carrito, confirmacion de compras, seguimiento de pedidos, actualizacion de perfil e historial real de compras.
- **Visitante:** Navega por inicio, catalogo, seguimiento por codigo, login y registro.

---

## 3. Requerimientos Funcionales (RF)

| ID | Nombre | Descripcion | Prioridad |
|---|---|---|---|
| **RF-01** | **Catalogo y Filtros REST** | El frontend consulta `GET /api/v1/productos` con filtros opcionales por categoria y texto. | Alta |
| **RF-02** | **CRUD de Productos Protegido** | Solo usuarios autenticados con rol `ADMIN` pueden crear, editar o eliminar productos en `/api/v1/productos`. | Critica |
| **RF-03** | **Autenticacion y Registro JWT** | `POST /api/v1/auth/register` crea clientes con 50 puntos; `POST /api/v1/auth/login` valida BCrypt y emite JWT con rol. | Critica |
| **RF-04** | **Persistencia y Renovacion de Sesion** | El frontend persiste el token en `localStorage` y lo valida/renueva al recargar mediante `POST /api/v1/auth/refresh`. | Alta |
| **RF-05** | **Restriccion de Vistas por Rol** | `ProtectedRoute` y `Navbar` restringen rutas y accesos segun rol (`admin`, `vendedor`, `user`). El vendedor solo ve su panel de lectura. | Critica |
| **RF-06** | **Confirmacion de Pedido Distribuida** | `POST /api/v1/pedidos` valida stock y precios reales en `producto-service`, descuenta inventario, guarda `pedidos` + `detalle_pedido` y suma 10% en HuertoPuntos. | Alta |
| **RF-07** | **Seguimiento e Historial Real** | `Seguimiento.jsx` consulta `GET /api/v1/pedidos/{codigo}` y `Perfil.jsx` carga el historial real desde `GET /api/v1/pedidos?usuarioId={id}`. | Alta |
| **RF-08** | **Gestion de Estados de Orden** | El administrador puede actualizar el estado de una orden (0 a 3) mediante `PUT /api/v1/pedidos/{codigo}/estado`. | Media |
| **RF-09** | **Documentacion Swagger OpenAPI** | Cada microservicio expone `/swagger-ui/index.html` con esquema de seguridad Bearer JWT. | Alta |

---

## 4. Requerimientos No Funcionales (RNF)

| ID | Nombre | Descripcion |
|---|---|---|
| **RNF-01** | **Arquitectura Stateless** | Los tres microservicios operan en modo `SessionCreationPolicy.STATELESS`, validando cada peticion privada mediante token JWT en cabecera `Authorization: Bearer`. |
| **RNF-02** | **Versionado de API REST** | Todos los controladores utilizan el prefijo `/api/v1/` siguiendo buenas practicas RESTful. |
| **RNF-03** | **Persistencia en la Nube (RDS)** | Los tres servicios se conectan a MySQL en AWS RDS (`huertohogar.cyr0rif3v4m6.us-east-1.rds.amazonaws.com`) con credenciales configurables por variables de entorno. |
| **RNF-04** | **Manejo Uniforme de Errores** | Los microservicios usan `GlobalExceptionHandler` devolviendo respuestas JSON estructuradas (`ApiError`) con codigos HTTP apropiados (400, 401, 403, 404, 409). |
| **RNF-05** | **Calidad y Mantenibilidad** | Codigo modular separado por capas (Controller, Service, Repository, Client, Security, Config) y suite de pruebas unitarias en backend y frontend. |

---

## 5. Verificacion y Pruebas
- **Backend:** Pruebas unitarias con JUnit 5 y Mockito en `ProductoServiceTest`, `UsuarioServiceTest` y `PedidoServiceTest` (creacion de productos, control de stock, registro/login/refresh JWT, calculo de pedidos y cambio de estado).
- **Frontend:** Pruebas automatizadas con Vitest y React Testing Library en `src/test/` verificando contextos, componentes reutilizables, proteccion de rutas y restriccion de navegacion por rol (`admin`, `vendedor`, `user`).
