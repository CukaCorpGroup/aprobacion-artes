# Sistema de Aprobación de Artes

Sistema completo para la gestión y seguimiento de aprobación de artes por parte de clientes, con control automático de plazos y notificaciones.

## 📋 Descripción

Este sistema automatiza el proceso de aprobación de artes desde la recepción del formulario del cliente hasta la aprobación final, incluyendo:

- **Gestión de proyectos**: Control completo de proyectos de artes
- **Seguimiento de plazos**: Control de 10 días hábiles para aprobación
- **Alertas automáticas**: Notificaciones por correo en días 5, 8, 10 y vencimiento
- **Revisión técnica**: Gráficos, normativa y estructura
- **Artes repetitivos**: Gestión de artes anteriores
- **Waiver ejecutivo**: Sistema de excepciones para proyectos vencidos
- **Re-planificación**: Ajuste de fechas según carga de proveedores
- **Portal para clientes**: Aprobación de artes desde un enlace público

## 🚀 Tecnologías

### Backend
- **Node.js** con Express
- **MongoDB** con Mongoose
- **Nodemailer** para envío de correos
- **Node-cron** para tareas programadas
- **Winston** para logging
- **Multer** para carga de archivos

### Frontend
- **React** 18
- **React Router** para navegación
- **React Query** para gestión de estado y caché
- **Axios** para peticiones HTTP
- **React Toastify** para notificaciones
- **React Icons** para iconos
- **Date-fns** para manejo de fechas

## 📦 Instalación

### Prerrequisitos

- Node.js 16+ y npm
- MongoDB 5+
- Cuenta de correo SMTP (Gmail, Outlook, etc.)

### Configuración

1. **Clonar el repositorio**
```bash
git clone <url-repositorio>
cd "Aprobación de Artes"
```

2. **Instalar dependencias**
```bash
npm run install:all
```

3. **Configurar variables de entorno**

Crear archivo `.env` en la raíz del proyecto:

```env
# Configuración del Servidor
PORT=5000
NODE_ENV=development

# Base de Datos MongoDB
MONGODB_URI=mongodb://localhost:27017/aprobacion-artes

# JWT Secret
JWT_SECRET=tu_clave_secreta_super_segura_aqui

# Configuración de Correo (SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tu_correo@empresa.com
EMAIL_PASSWORD=tu_contraseña_o_app_password

# Configuración de la Aplicación
FRONTEND_URL=http://localhost:3000
UPLOAD_PATH=./uploads

# Configuración de Días Hábiles
DIAS_HABILES_LIMITE=10

# Configuración de Alertas
ALERTA_DIA_5=true
ALERTA_DIA_8=true
ALERTA_DIA_10=true
ALERTA_VENCIMIENTO=true
```

4. **Configurar Gmail (si usas Gmail)**

Para usar Gmail como SMTP, necesitas generar una "Contraseña de Aplicación":
1. Ir a https://myaccount.google.com/security
2. Habilitar verificación en 2 pasos
3. Generar "Contraseña de aplicación"
4. Usar esa contraseña en `EMAIL_PASSWORD`

5. **Iniciar MongoDB**
```bash
# Si tienes MongoDB instalado localmente
mongod
```

## 🎯 Uso

### Modo Desarrollo

**Opción 1: Ejecutar backend y frontend por separado**

Terminal 1 (Backend):
```bash
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm start
```

**Opción 2: Ejecutar todo junto**
```bash
npm run dev:full
```

El sistema estará disponible en:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Docs**: http://localhost:5000/api

### Modo Producción

```bash
# Backend
npm start

# Frontend (en otra terminal)
cd frontend
npm run build
# Servir los archivos estáticos con tu servidor preferido
```

## 📁 Estructura del Proyecto

```
Aprobación de Artes/
│
├── backend/
│   ├── config/          # Configuración (DB, logger)
│   ├── controllers/     # Controladores de rutas
│   ├── models/          # Modelos de MongoDB
│   ├── routes/          # Definición de rutas
│   ├── services/        # Servicios (email, alertas)
│   ├── middleware/      # Middlewares (auth, error, upload)
│   ├── utils/           # Utilidades (días hábiles)
│   └── server.js        # Punto de entrada del servidor
│
├── frontend/
│   ├── public/          # Archivos estáticos
│   └── src/
│       ├── components/  # Componentes React
│       ├── pages/       # Páginas principales
│       ├── services/    # Servicios API
│       ├── utils/       # Utilidades
│       ├── App.js       # Componente principal
│       └── index.js     # Punto de entrada
│
├── uploads/             # Archivos subidos (artes)
├── logs/                # Logs del sistema
├── .gitignore
├── package.json
└── README.md
```

## 🔄 Flujo de Trabajo

### 1. Recepción del Formulario
- El cliente envía el formulario con requerimientos
- Sistema crea proyecto automáticamente
- Se calcula fecha límite (10 días hábiles)

### 2. Revisión Técnica
- Revisión de gráficos
- Revisión de normativa
- Revisión de estructura (opcional)

### 3. Envío al Cliente
- Se envía arte al cliente por correo
- Inicia cuenta de días hábiles
- Cliente recibe enlace para aprobar/rechazar

### 4. Seguimiento Automático
- **Día 5**: Primera alerta al cliente
- **Día 8**: Segunda alerta (más urgente)
- **Día 10**: Alerta final
- **Vencimiento**: Notificación de proyecto vencido

### 5. Decisión del Cliente
- **Aprobación**: Proyecto marcado como aprobado
- **Rechazo**: Cliente solicita cambios específicos

### 6. Excepciones
- **Waiver ejecutivo**: Para autorizar producción sin aprobación
- **Re-planificación**: Ajustar fechas según carga de proveedores

## 📧 Notificaciones Automáticas

El sistema envía correos automáticos en los siguientes eventos:

| Evento | Destinatario | Momento |
|--------|--------------|---------|
| Nuevo proyecto | Equipo técnico | Al crear proyecto |
| Arte enviado | Cliente | Al enviar a cliente |
| Alerta día 5 | Cliente + Responsable | 5 días hábiles |
| Alerta día 8 | Cliente + Responsable | 8 días hábiles |
| Alerta día 10 | Cliente + Responsable | 10 días hábiles |
| Vencimiento | Cliente + Responsable | Después de día 10 |
| Aprobación | Equipo técnico | Al aprobar |
| Rechazo | Equipo técnico | Al rechazar |

## 🔐 Seguridad

- Autenticación JWT para rutas internas
- Validación de datos con express-validator
- Sanitización de inputs
- Límites de tamaño de archivos (50MB)
- Tipos de archivo permitidos definidos
- CORS configurado

## 🗓️ Días Hábiles

El sistema calcula días hábiles considerando:
- **Lunes a Viernes** como días laborables
- **Sábados y Domingos** excluidos
- **Días festivos** configurables en `backend/utils/diasHabiles.js`

### Personalizar días festivos

Editar el array `diasFestivos` en `backend/utils/diasHabiles.js`:

```javascript
const diasFestivos = [
  '01-01', // Año Nuevo
  '05-01', // Día del Trabajo
  '12-25', // Navidad
  // Agregar más días en formato 'MM-DD'
];
```

## 📊 Dashboard

El dashboard muestra:
- Total de proyectos
- Proyectos pendientes de aprobación
- Proyectos vencidos
- Proyectos aprobados
- Distribución por estado
- Proyectos con waiver
- Proyectos re-planificados
- Lista de proyectos recientes

## 🔗 API Endpoints

### Proyectos
```
POST   /api/proyectos                    # Crear proyecto
GET    /api/proyectos                    # Listar proyectos
GET    /api/proyectos/:id                # Obtener proyecto
PATCH  /api/proyectos/:id/estado         # Actualizar estado
POST   /api/proyectos/:id/waiver/solicitar    # Solicitar waiver
POST   /api/proyectos/:id/waiver/procesar     # Aprobar/rechazar waiver
POST   /api/proyectos/:id/replanificar   # Re-planificar proyecto
```

### Artes
```
POST   /api/artes/proyecto/:proyectoId   # Crear arte
GET    /api/artes/proyecto/:proyectoId   # Listar artes
PATCH  /api/artes/:id/revision/graficos  # Revisar gráficos
PATCH  /api/artes/:id/revision/normativa # Revisar normativa
POST   /api/artes/:id/aprobacion         # Aprobar/rechazar (cliente)
```

### Clientes
```
POST   /api/clientes                     # Crear cliente
GET    /api/clientes                     # Listar clientes
GET    /api/clientes/:id                 # Obtener cliente
PATCH  /api/clientes/:id                 # Actualizar cliente
```

## 🐛 Solución de Problemas

### El servidor no inicia
- Verificar que MongoDB esté corriendo
- Verificar variables de entorno en `.env`
- Revisar logs en `logs/error.log`

### No se envían correos
- Verificar credenciales SMTP
- Para Gmail, usar "Contraseña de aplicación"
- Revisar logs de error

### Las alertas no se envían
- Verificar que el servidor esté corriendo continuamente
- Las alertas se verifican cada hora de 8am a 6pm
- Revisar logs en `logs/app.log`

## 🤝 Integración con Formulario de Clientes

Para integrar con el formulario existente en https://github.com/CukaCorpGroup/formulario-clientes:

1. Configurar webhook del formulario para apuntar a:
   ```
   POST http://tu-servidor:5000/api/proyectos
   ```

2. El payload debe incluir:
```json
{
  "clienteId": "ID_del_cliente",
  "nombreProducto": "Nombre del producto",
  "descripcion": "Descripción opcional",
  "datosFormulario": {
    "tipoArte": "nuevo|repetitivo|modificacion",
    "tipoProducto": "...",
    "especificaciones": "...",
    "cantidad": 100,
    "medidas": "...",
    "colores": "...",
    "acabados": "...",
    "observaciones": "..."
  },
  "responsable": "Nombre del responsable",
  "prioridad": "media"
}
```

## 📝 Licencia

MIT

## 👥 Soporte

Para soporte o consultas, contactar al Departamento Técnico de Insumos.

---

**Desarrollado con ❤️ para automatizar el proceso de aprobación de artes**

