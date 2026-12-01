# Checklist Entrega - Evaluacion Parcial 3 (DSY1104)

Esta carpeta (`docs_ev3/`) contiene los documentos finales preparados para la **Evaluacion 3**.

## Estado de Archivos y Codigo

1. **Backend (`HuertoHogar-Backend`)**
   - **Estado:** Listo.
   - Los 3 microservicios (`producto-service`, `usuario-service`, `pedido-service`) conectados a AWS RDS MySQL (`huertohogar.cyr0rif3v4m6.us-east-1.rds.amazonaws.com`).
   - Seguridad Spring Security + JWT + roles (`ADMIN`, `VENDEDOR`, `USER`) implementada en los 3 servicios, incluyendo `POST /api/v1/auth/refresh` y Swagger `bearerAuth`.
   - Pruebas unitarias JUnit 5 + Mockito agregadas en los 3 servicios.

2. **Frontend (`Huerto_Hogar/HuertoHogarFront`)**
   - **Estado:** Listo.
   - URLs centralizadas en `src/config/api.js`, validacion/renovacion de sesion JWT al recargar (`AuthContext.jsx`), historial real en `Perfil.jsx`, vistas restringidas para rol `vendedor` en `Navbar.jsx` y `Admin.jsx`, detalle de productos/ordenes y cambio de estado de ordenes para `admin`.

3. **ERS Terminado (`HuertoHogarFront/requerimientos y documentacion/ERS_V3_HuertoHogar.md`)**
   - **Estado:** Listo (actualizado a Evaluacion 3).

4. **`Anexo_3_Documentacion_APIs_HuertoHogar.xlsx`**
   - **Estado:** Listo (incluye los 16 endpoints `/api/v1/...`, incluyendo `POST /api/v1/auth/refresh`).

5. **`Anexo_2_Documentacion_APIs_e_Integracion_HuertoHogar.docx`**
   - **Estado:** Listo.

6. **`Anexo_4_Manual_de_Usuario_HuertoHogar.docx`**
   - **Estado:** Listo.
