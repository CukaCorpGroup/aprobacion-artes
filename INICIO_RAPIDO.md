# 🚀 Inicio Rápido

Guía para poner en marcha el sistema en 5 minutos.

## ⚡ Pasos Rápidos

### 1. Verificar Requisitos

```bash
# Verificar Node.js (debe ser v16+)
node --version

# Verificar npm
npm --version

# Verificar MongoDB
mongosh
# (presionar Ctrl+C para salir si se conecta)
```

### 2. Instalar Dependencias

```bash
npm run install:all
```

### 3. Configurar Sistema

**Opción A - Asistente Automático (Recomendado):**
```bash
npm run setup
```

**Opción B - Manual:**
1. Copiar `env.template` como `.env`
2. Editar `.env` con tus configuraciones

### 4. Verificar Configuración

```bash
npm run verificar
```

### 5. Iniciar Sistema

```bash
npm run dev:full
```

El sistema se abrirá automáticamente en:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

---

## 🔧 Configuración Mínima

### Gmail (más común)

1. **Habilitar 2FA**: https://myaccount.google.com/security
2. **Generar contraseña de app**: https://myaccount.google.com/apppasswords
3. **Configurar en .env**:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASSWORD=xxxx xxxx xxxx xxxx
```

### MongoDB Local

```env
MONGODB_URI=mongodb://localhost:27017/aprobacion-artes
```

---

## ✅ Primeros Pasos

1. **Crear un cliente de prueba**
   - Ir a "Clientes" → "Nuevo Cliente"
   - Completar datos básicos

2. **Crear un proyecto de prueba**
   - Ir a "Proyectos" → "Nuevo Proyecto"
   - Seleccionar el cliente creado
   - Llenar información del producto

3. **Probar el flujo**
   - Iniciar revisión técnica
   - Enviar a cliente
   - Acceder al enlace de aprobación
   - Aprobar o rechazar

---

## 📚 Documentación Completa

- **README.md** - Información general y arquitectura
- **INSTALACION.md** - Guía detallada de instalación
- **GUIA_USUARIO.md** - Manual de uso del sistema

---

## 🆘 Problemas Comunes

### MongoDB no conecta
```bash
# Iniciar MongoDB
# Windows:
net start MongoDB

# Linux/Mac:
sudo systemctl start mongodb
```

### Puerto ocupado
```bash
# Cambiar puerto en .env
PORT=5001
```

### Correos no se envían
- Verificar credenciales en `.env`
- Para Gmail: usar contraseña de aplicación
- Revisar `logs/error.log`

---

## 📞 Ayuda

¿Problemas? Revisar:
1. `logs/error.log` - Errores del backend
2. `logs/app.log` - Log general
3. Consola del navegador (F12) - Errores del frontend

---

**¡Listo para comenzar! 🎉**

Ejecuta `npm run dev:full` y accede a http://localhost:3000

