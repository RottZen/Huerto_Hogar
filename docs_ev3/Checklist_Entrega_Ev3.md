# 📦 Checklist Entrega — Evaluación Parcial 3 (DSY1104)

Esta carpeta (`docs_ev3/`) contiene los borradores avanzados de los anexos solicitados para la **Evaluación 3**.

## 📄 Archivos generados

1. **`Anexo_3_Documentacion_APIs_HuertoHogar.xlsx`**
   - **Estado:** ✅ **100% completo** con los 15 endpoints `/api/v1/...` de `producto-service`, `usuario-service` y `pedido-service`.
   - **Acción:** Revisar si despliegan en AWS EC2 y cambiar las URLs base (`http://localhost:...`) por la IP/dominio público de EC2 si corresponde.

2. **`Anexo_2_Documentacion_APIs_e_Integracion_HuertoHogar.docx`**
   - **Estado:** 🟡 **Texto y tablas completos** (arquitectura, BD, endpoints, flujo JWT y explicación Frontend ↔ Backend).
   - **Acción pendiente:** Pegar las capturas de pantalla en los bloques rojos `[INSERTAR CAPTURA DE PANTALLA AQUÍ]`:
     - Tablas creadas en MySQL / AWS RDS.
     - Swagger UI (`/swagger-ui/index.html`) de los microservicios.
     - Frontend consumiendo la API (DevTools → Network mostrando HTTP 200/201, token JWT y un error controlado como 401/404).

3. **`Anexo_4_Manual_de_Usuario_HuertoHogar.docx`**
   - **Estado:** 🟡 **Texto completo** (introducción, requisitos, instalación, cuentas de prueba y guía de uso para Cliente, Vendedor y Admin).
   - **Acción pendiente:** Pegar las 9 capturas de pantalla en los bloques marcados, asegurando el formato exigido por la plantilla:
     - **Número**, **Título**, **Imagen (con borde negro de 1px)** y **Nota explicativa**.

---

## ✅ Verificación Final antes de subir al aula virtual
- [ ] Enlace GitHub público **Backend**: `https://github.com/RottZen/HuertoHogar-Backend`
- [ ] Enlace GitHub público **Frontend**: `https://github.com/RottZen/Huerto_Hogar`
- [ ] Proyecto Backend comprimido (`.zip`)
- [ ] Proyecto Frontend comprimido (`.zip`)
- [ ] Documento ERS terminado (`HuertoHogarFront/requerimientos y documentacion/ERS_V2_HuertoHogar.md` actualizado si aplica)
- [ ] Anexo 2, Anexo 3 y Anexo 4 con todas sus capturas listas
