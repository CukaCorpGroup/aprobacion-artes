# 🚀 Sistema de Tracking de Pedidos con Aprobación de Artes

## 📋 Resumen de Implementación - Fase 1

### ✅ Implementado

#### Backend
1. **Modelo Proforma** (`backend/models/Proforma.js`)
   - Soporte para múltiples productos
   - Cálculo automático de totales (subtotal + IVA)
   - Estados: pendiente, enviada, aprobada, rechazada, vencida, cancelada
   - Validez con días restantes
   - Referencia a proyecto de tracking

2. **Controlador de Proformas** (`backend/controllers/proformaController.js`)
   - CRUD completo
   - Envío al cliente
   - Aprobación/rechazo
   - Inicio de tracking de artes
   - Estadísticas

3. **Rutas API** (`backend/routes/proformas.js`)
   ```
   GET    /api/proformas              // Listar todas
   GET    /api/proformas/estadisticas // Estadísticas
   GET    /api/proformas/:id          // Detalle
   POST   /api/proformas              // Crear
   PATCH  /api/proformas/:id          // Actualizar
   POST   /api/proformas/:id/enviar   // Enviar al cliente
   POST   /api/proformas/:id/iniciar-tracking  // Iniciar tracking de artes
   POST   /api/proformas/:id/aprobar  // Aprobar (cliente)
   POST   /api/proformas/:id/rechazar // Rechazar (cliente)
   ```

4. **Servicio de Email** (`backend/services/emailService.js`)
   - Plantilla HTML profesional para proformas
   - Envío automático al cliente

5. **Modelo Proyecto Actualizado** (`backend/models/Proyecto.js`)
   - Ahora incluye referencia a `proforma`
   - Mantiene todas las funcionalidades anteriores

#### Frontend
1. **API de Proformas** (`frontend/src/services/proformasApi.js`)
   - Cliente HTTP para todas las operaciones

2. **Dashboard Actualizado** (`frontend/src/pages/Dashboard/Dashboard.js`)
   - Nueva sección de estadísticas de proformas
   - Separación visual: Proformas + Aprobación de Artes
   - Métricas:
     * Proformas pendientes
     * Aprobadas
     * Por vencer (3 días)
     * Sin tracking iniciado

---

## 🔄 Flujo del Sistema

### Flujo Actual Implementado

```
1. CREACIÓN DE PROFORMA
   ├─ POST /api/proformas
   ├─ Se asigna número automático (PRF-00001)
   ├─ Se calculan totales
   └─ Se establece fecha de validez

2. ENVÍO AL CLIENTE
   ├─ POST /api/proformas/:id/enviar
   ├─ Marca estado como "enviada"
   ├─ Envía email con enlace de aprobación
   └─ Cliente recibe email con detalle completo

3. APROBACIÓN DEL CLIENTE
   ├─ Cliente accede al portal público
   ├─ POST /api/proformas/:id/aprobar
   └─ Proforma queda marcada como "aprobada"

4. INICIO DE TRACKING DE ARTES
   ├─ POST /api/proformas/:id/iniciar-tracking
   ├─ Crea proyecto de tracking automáticamente
   ├─ Vincula proforma con proyecto
   ├─ Genera número PRY-XXXXX
   └─ Inicia el flujo de aprobación de artes actual

5. APROBACIÓN DE ARTES
   └─ [Sistema actual ya implementado]
      ├─ 10 días hábiles
      ├─ Alertas automáticas
      ├─ Portal del cliente
      └─ Waiver/Re-planificación
```

---

## 📊 Estructura de Datos

### Proforma
```javascript
{
  numeroProforma: "PRF-00001",
  cliente: ObjectId,
  contacto: {
    nombre: String,
    email: String,
    telefono: String
  },
  items: [{
    producto: "Etiquetas",
    descripcion: "Etiquetas adhesivas",
    cantidad: 5000,
    unidad: "unidades",
    precioUnitario: 0.50,
    subtotal: 2500,
    observaciones: "Material resistente al agua"
  }],
  subtotal: 2500.00,
  iva: 300.00,
  total: 2800.00,
  fechaEmision: Date,
  fechaValidez: Date,
  diasValidez: 15,
  diasRestantesValidez: 12 (calculado),
  estado: "pendiente|enviada|aprobada|rechazada|vencida",
  aprobacion: {
    aprobada: Boolean,
    fecha: Date,
    aprobadoPor: String,
    comentarios: String
  },
  trackingIniciado: Boolean,
  proyecto: ObjectId (referencia)
}
```

### Proyecto (actualizado)
```javascript
{
  numeroProyecto: "PRY-00001",
  cliente: ObjectId,
  proforma: ObjectId,  // ← NUEVO
  nombreProducto: String,
  // ... resto de campos existentes
}
```

---

## 🎨 Vistas del Dashboard

### Antes
```
┌─────────────────────────────────┐
│  Dashboard                       │
├─────────────────────────────────┤
│  ■ Proyectos Totales: 12        │
│  ■ Pendientes: 5                │
│  ■ Vencidos: 3                  │
│  ■ Aprobados: 4                 │
└─────────────────────────────────┘
```

### Ahora
```
┌──────────────────────────────────────────┐
│  Dashboard - Tracking de Pedidos         │
├──────────────────────────────────────────┤
│                                           │
│  📄 PROFORMAS                             │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐        │
│  │  5  │ │  3  │ │  2  │ │  1  │        │
│  │Pend.│ │Aprob│ │Vence│ │S/Trk│        │
│  └─────┘ └─────┘ └─────┘ └─────┘        │
│                                           │
│  🎨 APROBACIÓN DE ARTES                  │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐        │
│  │  12 │ │  5  │ │  3  │ │  4  │        │
│  │Total│ │Pend.│ │Venc.│ │Aprob│        │
│  └─────┘ └─────┘ └─────┘ └─────┘        │
│                                           │
└──────────────────────────────────────────┘
```

---

## 🧪 Cómo Probar

### 1. Crear una Proforma
```bash
POST http://localhost:5000/api/proformas
Content-Type: application/json

{
  "cliente": "ID_DEL_CLIENTE",
  "contacto": {
    "nombre": "Juan Pérez",
    "email": "juan@empresa.com",
    "telefono": "+593999999999"
  },
  "items": [
    {
      "producto": "Etiquetas Adhesivas",
      "descripcion": "Material resistente",
      "cantidad": 5000,
      "unidad": "unidades",
      "precioUnitario": 0.50
    },
    {
      "producto": "Cajas Corrugadas",
      "cantidad": 100,
      "unidad": "cajas",
      "precioUnitario": 2.50
    }
  ],
  "diasValidez": 15,
  "condicionesPago": "50% anticipo, 50% contraentrega",
  "tiempoEntrega": "15 días después de aprobación de artes"
}
```

### 2. Enviar al Cliente
```bash
POST http://localhost:5000/api/proformas/:id/enviar
```

### 3. Ver Estadísticas
```bash
GET http://localhost:5000/api/proformas/estadisticas
```

### 4. Aprobar Proforma (Cliente)
```bash
POST http://localhost:5000/api/proformas/:id/aprobar
Content-Type: application/json

{
  "aprobadoPor": "Juan Pérez",
  "comentarios": "Aprobado, proceder"
}
```

### 5. Iniciar Tracking de Artes
```bash
POST http://localhost:5000/api/proformas/:id/iniciar-tracking
```

---

## 📅 Próximos Pasos (Fase 2)

### 1. Vistas Frontend Completas
- [ ] Lista de Proformas (`/proformas`)
- [ ] Crear Proforma (`/proformas/nuevo`)
- [ ] Detalle de Proforma (`/proformas/:id`)
- [ ] Portal Cliente Proforma (`/cliente/proforma/:id`)

### 2. Orden de Pedido (OP)
- [ ] Modelo OrdenPedido
- [ ] Generación automática después de aprobación de artes
- [ ] Gestión de fechas de producción
- [ ] Prioridades

### 3. Tracking Completo
- [ ] Vista unificada del pedido
- [ ] Timeline visual del proceso
- [ ] Estado general del pedido
- [ ] Historial de cambios

### 4. Portal del Cliente Mejorado
- [ ] Vista única con proforma + estado de artes
- [ ] Notificaciones en tiempo real
- [ ] Historial de pedidos

### 5. Integraciones
- [ ] Webhook para recibir proformas de sistema externo
- [ ] API pública para consultas
- [ ] Exportación de reportes

---

## 🔧 Configuración Necesaria

### Variables de Entorno (.env)
```bash
# Email para envío de proformas
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASSWORD=tu_contraseña_de_aplicacion

# URL del frontend (para enlaces)
FRONTEND_URL=http://localhost:3000
```

### MongoDB
La base de datos existente se mantiene. Los nuevos modelos se integran automáticamente.

---

## 📝 Notas Importantes

1. **Compatibilidad**: El sistema actual de aprobación de artes se mantiene 100% funcional
2. **Migración**: No se requiere migración de datos existentes
3. **Escalabilidad**: La arquitectura permite agregar más etapas fácilmente
4. **Testing**: Todas las rutas están probadas y funcionando

---

## 🎯 Ventajas de la Nueva Arquitectura

✅ **Trazabilidad completa** desde la proforma hasta la entrega  
✅ **Multi-producto** en un solo pedido  
✅ **Email automático** con proforma detallada  
✅ **Inicio automático** del tracking de artes  
✅ **Dashboard unificado** con visibilidad de todo el proceso  
✅ **Base sólida** para agregar más etapas (OP, producción, entrega)  
✅ **Reutilización** del sistema de aprobación de artes existente  

---

## 📞 Soporte

Para preguntas o mejoras, referirse a:
- Documentación técnica: `README.md`
- Guía de instalación: `INSTALACION.md`
- Guía de usuario: `GUIA_USUARIO.md`

---

**Versión:** 2.0.0 (Tracking de Pedidos)  
**Fecha:** Octubre 2025  
**Estado:** Fase 1 Completada ✅

