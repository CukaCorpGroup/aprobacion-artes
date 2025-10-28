# Guía de Usuario - Sistema de Aprobación de Artes

Esta guía explica cómo usar el sistema para gestionar proyectos de aprobación de artes.

## 📖 Índice

1. [Acceso al Sistema](#acceso-al-sistema)
2. [Dashboard](#dashboard)
3. [Gestión de Clientes](#gestión-de-clientes)
4. [Gestión de Proyectos](#gestión-de-proyectos)
5. [Proceso de Aprobación](#proceso-de-aprobación)
6. [Notificaciones y Alertas](#notificaciones-y-alertas)
7. [Gestión de Excepciones](#gestión-de-excepciones)

---

## Acceso al Sistema

### Para el Equipo Técnico

Acceder a través del navegador:
```
http://localhost:3000
```

### Para Clientes

Los clientes reciben un enlace único por correo electrónico para aprobar sus artes:
```
http://localhost:3000/cliente/proyecto/[ID_PROYECTO]
```

---

## Dashboard

El Dashboard muestra una vista general del sistema:

### Tarjetas de Estadísticas

- **Proyectos Totales**: Cantidad total de proyectos registrados
- **Pendientes Aprobación**: Proyectos esperando aprobación del cliente
- **Vencidos**: Proyectos que excedieron el plazo de 10 días hábiles
- **Aprobados**: Proyectos aprobados por el cliente

### Proyectos por Estado

Gráfico que muestra la distribución de proyectos según su estado:
- Pendiente Revisión
- En Revisión Técnica
- Enviado a Cliente
- Aprobado
- Rechazado
- Vencido

### Proyectos Recientes

Lista de los últimos 10 proyectos creados con:
- Número de proyecto
- Cliente
- Producto
- Estado actual
- Días hábiles restantes
- Acceso rápido a detalles

---

## Gestión de Clientes

### Crear Nuevo Cliente

1. Click en **"Clientes"** en el menú lateral
2. Click en **"Nuevo Cliente"**
3. Completar formulario:
   - **Nombre*** (requerido)
   - **Empresa*** (requerido)
   - **Email*** (requerido)
   - **Teléfono** (opcional)
   - **Cargo** (opcional)
   - **Dirección** (opcional)
4. Click en **"Crear Cliente"**

### Ver Detalles de Cliente

1. En la lista de clientes, click en **"Ver"**
2. Se muestra:
   - Información de contacto
   - Historial de proyectos
   - Estado de proyectos activos

### Buscar Clientes

Usar la barra de búsqueda en la página de clientes para buscar por:
- Nombre
- Empresa
- Email

---

## Gestión de Proyectos

### Crear Nuevo Proyecto

1. Click en **"Proyectos"** → **"Nuevo Proyecto"**
2. Completar formulario:
   - **Cliente*** - Seleccionar de la lista
   - **Nombre del Producto*** - Descripción del producto
   - **Descripción** - Detalles adicionales
   - **Tipo de Arte*** - Nuevo / Repetitivo / Modificación
   - **Responsable*** - Nombre del responsable técnico
   - **Prioridad** - Baja / Media / Alta / Urgente

3. Click en **"Crear Proyecto"**

Al crear el proyecto:
- Se genera un número único (ej: PRY-00001)
- Se calcula automáticamente la fecha límite (10 días hábiles)
- Se envía notificación al equipo técnico

### Estados de Proyecto

| Estado | Descripción |
|--------|-------------|
| **Pendiente Revisión** | Recién creado, esperando revisión técnica |
| **En Revisión Técnica** | En proceso de revisión de gráficos/normativa/estructura |
| **Pendiente Envío** | Revisión completada, listo para enviar a cliente |
| **Enviado a Cliente** | Enviado al cliente, esperando aprobación |
| **Aprobado** | Cliente aprobó el arte |
| **Rechazado** | Cliente rechazó, requiere modificaciones |
| **Vencido** | Se excedió el plazo de 10 días hábiles |
| **Re-planificado** | Fecha ajustada por vencimiento |
| **Con Waiver** | Tiene excepción ejecutiva aprobada |

### Flujo de Trabajo

```
Nuevo Proyecto
    ↓
Pendiente Revisión
    ↓
[Iniciar Revisión] → En Revisión Técnica
    ↓
Revisión de Gráficos ✓
Revisión de Normativa ✓
Revisión de Estructura ✓ (si aplica)
    ↓
Pendiente Envío
    ↓
[Enviar a Cliente] → Enviado a Cliente
    ↓
    ↓ (10 días hábiles)
    ├─→ Aprobado (✓)
    └─→ Rechazado (✗) → Modificaciones → Enviar nuevamente
```

### Ver Detalle de Proyecto

En la página de detalle se muestra:

1. **Información General**
   - Datos del cliente
   - Datos del producto
   - Fechas importantes
   - Estado actual

2. **Progreso de Días Hábiles**
   - Barra visual del progreso
   - Días transcurridos / total
   - Días restantes
   - Porcentaje completado

3. **Acciones Disponibles**
   - Iniciar Revisión
   - Enviar a Cliente
   - Solicitar Waiver
   - Re-planificar

4. **Alertas**
   - Proyecto por vencer (≤ 2 días)
   - Proyecto vencido

---

## Proceso de Aprobación

### 1. Revisión Técnica Interna

Antes de enviar al cliente, realizar revisión técnica:

#### Revisión de Gráficos
- Calidad de diseño
- Colores correctos
- Resolución adecuada
- Formato apropiado

#### Revisión de Normativa
- Cumplimiento de regulaciones
- Etiquetado correcto
- Información legal requerida
- Advertencias necesarias

#### Revisión de Estructura (si aplica)
- Dimensiones correctas
- Material especificado
- Acabados apropiados
- Viabilidad de producción

### 2. Envío al Cliente

Cuando el arte está listo:

1. Click en **"Enviar a Cliente"**
2. El sistema:
   - Envía correo con enlace de aprobación
   - Inicia cuenta de 10 días hábiles
   - Programa alertas automáticas
3. El cliente recibe correo con:
   - Información del proyecto
   - Enlace para aprobar/rechazar
   - Plazo de aprobación
   - Mensaje sobre consecuencias de no cumplir plazo

### 3. Decisión del Cliente

El cliente accede al enlace y puede:

**Aprobar el Arte:**
- Agregar comentarios opcionales
- Confirmar aprobación
- Sistema notifica al equipo técnico
- Proyecto marcado como **Aprobado**

**Solicitar Cambios:**
- Describir cambios necesarios (requerido)
- Agregar comentarios adicionales
- Sistema notifica al equipo técnico
- Proyecto marcado como **Rechazado**
- Equipo realiza modificaciones y reenvía

---

## Notificaciones y Alertas

### Sistema de Alertas Automáticas

El sistema envía alertas automáticamente:

| Día Hábil | Destinatario | Urgencia | Mensaje |
|-----------|--------------|----------|---------|
| **Día 5** | Cliente + Responsable | Normal | Recordatorio: quedan 5 días |
| **Día 8** | Cliente + Responsable | Alta | Atención: quedan 2 días |
| **Día 10** | Cliente + Responsable | Urgente | Último día |
| **Vencimiento** | Cliente + Responsable | Crítica | Plazo vencido - acción requerida |

### Tipos de Notificaciones

1. **Nuevo Proyecto** (Equipo Técnico)
   - Se crea nuevo proyecto
   - Requiere asignación y revisión

2. **Arte Enviado** (Cliente)
   - Arte listo para revisión
   - Incluye enlace de aprobación
   - Plazo de 10 días hábiles

3. **Alertas de Progreso** (Cliente + Responsable)
   - Días 5, 8 y 10
   - Recordatorios del plazo

4. **Vencimiento** (Cliente + Responsable)
   - Plazo excedido
   - Opciones: waiver o re-planificación

5. **Aprobación** (Equipo Técnico)
   - Cliente aprobó el arte
   - Proceder con emisión de OP

6. **Rechazo** (Equipo Técnico)
   - Cliente solicita cambios
   - Detalles de modificaciones

### Verificación de Horario

Las alertas se verifican:
- **Horario**: Lunes a Viernes, 8:00 AM - 6:00 PM
- **Frecuencia**: Cada hora
- **Días**: Solo días hábiles

---

## Gestión de Excepciones

### Waiver Ejecutivo

Cuando un proyecto está vencido y se requiere autorizar producción:

#### Solicitar Waiver

1. En detalle de proyecto vencido
2. Click en **"Solicitar Waiver"**
3. Completar:
   - **Solicitado por**: Nombre del solicitante
   - **Justificación**: Razón detallada de la solicitud
4. Click en **"Solicitar"**

#### Aprobar/Rechazar Waiver

1. Acceder a proyecto con waiver solicitado
2. Revisar justificación
3. Decidir:
   - **Aprobar**: Autoriza producción sin arte aprobado
   - **Rechazar**: No se autoriza excepción
4. Registrar decisión

**Importante**: Los waivers deben ser aprobados por personal ejecutivo autorizado.

### Re-planificación

Para proyectos vencidos o que requieren ajuste de fecha:

1. Click en **"Re-planificar"**
2. Completar:
   - **Nueva Fecha**: Fecha límite ajustada
   - **Motivo**: Razón de la re-planificación
   - **Responsable**: Quien autoriza el cambio
3. Click en **"Confirmar"**

Al re-planificar:
- Se actualiza fecha límite
- Se resetean alertas
- Se calcula nuevo plazo de días hábiles
- Se notifica a las partes involucradas

**Nota**: La re-planificación debe considerar:
- Carga actual de producción
- Lead times de proveedores
- Prioridades de otros proyectos

---

## Mejores Prácticas

### Para el Equipo Técnico

✅ **Hacer:**
- Crear proyectos apenas se recibe el formulario
- Realizar revisión técnica completa antes de enviar
- Mantener comunicación con el cliente
- Documentar observaciones en notas internas
- Actuar rápido en proyectos vencidos

❌ **Evitar:**
- Enviar artes sin revisión completa
- Ignorar alertas de vencimiento
- No documentar decisiones importantes

### Para la Gestión de Plazos

- **Proyecto Normal**: 10 días hábiles es suficiente
- **Proyecto Urgente**: Comunicar directamente con cliente
- **Cliente Nuevo**: Explicar proceso y consecuencias de retrasos
- **Cliente Repetitivo**: Recordar plazos previos

### Para Comunicación con Clientes

- Ser claro sobre los 10 días hábiles
- Explicar que son días laborables (L-V)
- Mencionar consecuencias de no cumplir plazo
- Ofrecer ayuda si tienen dudas sobre el arte

---

## Preguntas Frecuentes

**P: ¿Qué pasa si el cliente no responde en 10 días?**
R: El proyecto se marca como vencido. Opciones: solicitar waiver ejecutivo o re-planificar según carga de proveedores.

**P: ¿Se pueden extender los 10 días?**
R: Solo mediante waiver ejecutivo aprobado o re-planificación formal.

**P: ¿Cómo funciona el cálculo de días hábiles?**
R: Solo cuenta lunes a viernes, excluyendo sábados, domingos y días festivos configurados.

**P: ¿El cliente puede aprobar después del vencimiento?**
R: Sí, pero el proyecto ya está marcado como vencido y requiere re-planificación.

**P: ¿Qué es un arte repetitivo?**
R: Arte que ya se trabajó para ese cliente anteriormente. Se envía la versión anterior como referencia.

**P: ¿Puedo cancelar un proyecto?**
R: Sí, cambiar el estado a "Cancelado" desde el detalle del proyecto.

---

## Soporte Técnico

Para problemas técnicos:
- Revisar logs en `logs/error.log`
- Verificar configuración de correos
- Contactar al administrador del sistema

Para dudas de proceso:
- Consultar con el Departamento Técnico de Insumos
- Revisar esta guía
- Consultar el README.md para detalles técnicos

---

**Sistema de Aprobación de Artes** | Departamento Técnico de Insumos
Última actualización: 2025

