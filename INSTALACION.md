# Guía de Instalación Detallada

Esta guía te llevará paso a paso en la instalación y configuración del Sistema de Aprobación de Artes.

## 📋 Requisitos Previos

### 1. Node.js y npm

**Windows:**
1. Descargar el instalador desde https://nodejs.org/ (versión LTS recomendada)
2. Ejecutar el instalador y seguir las instrucciones
3. Verificar instalación:
```bash
node --version
npm --version
```

**Linux/Mac:**
```bash
# Usando nvm (recomendado)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install --lts
nvm use --lts
```

### 2. MongoDB

**Windows:**
1. Descargar MongoDB Community Server desde https://www.mongodb.com/try/download/community
2. Ejecutar el instalador
3. Instalar MongoDB Compass (interfaz gráfica)
4. Iniciar MongoDB como servicio

**Linux:**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# Iniciar servicio
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Verificar que MongoDB está corriendo:**
```bash
# Intentar conectarse
mongosh
# Si se conecta, MongoDB está funcionando
```

## 🚀 Instalación del Sistema

### Paso 1: Clonar o Descargar el Proyecto

Si usas Git:
```bash
git clone <url-del-repositorio>
cd "Aprobación de Artes"
```

Si descargaste un ZIP:
1. Extraer el archivo
2. Abrir terminal en la carpeta del proyecto

### Paso 2: Instalar Dependencias

```bash
# Esto instalará las dependencias del backend y frontend
npm run install:all
```

Si el comando anterior no funciona, instalar manualmente:

```bash
# Backend
npm install

# Frontend
cd frontend
npm install
cd ..
```

### Paso 3: Configurar Variables de Entorno

1. Crear archivo `.env` en la raíz del proyecto (donde está `package.json`)

2. Copiar y pegar este contenido:

```env
# ===============================================
# CONFIGURACIÓN DEL SERVIDOR
# ===============================================
PORT=5000
NODE_ENV=development

# ===============================================
# BASE DE DATOS
# ===============================================
# Para MongoDB local:
MONGODB_URI=mongodb://localhost:27017/aprobacion-artes

# Para MongoDB Atlas (nube):
# MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/aprobacion-artes

# ===============================================
# SEGURIDAD
# ===============================================
# Generar un string aleatorio seguro para JWT
# Puedes usar: https://www.uuidgenerator.net/
JWT_SECRET=cambiar_por_una_clave_segura_aleatoria

# ===============================================
# CONFIGURACIÓN DE CORREO ELECTRÓNICO
# ===============================================

# --- OPCIÓN 1: Gmail ---
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASSWORD=tu_contraseña_de_aplicacion

# --- OPCIÓN 2: Outlook/Hotmail ---
# EMAIL_HOST=smtp-mail.outlook.com
# EMAIL_PORT=587
# EMAIL_SECURE=false
# EMAIL_USER=tu_correo@outlook.com
# EMAIL_PASSWORD=tu_contraseña

# --- OPCIÓN 3: Otro proveedor SMTP ---
# EMAIL_HOST=smtp.tu-proveedor.com
# EMAIL_PORT=587
# EMAIL_SECURE=false
# EMAIL_USER=tu_correo@dominio.com
# EMAIL_PASSWORD=tu_contraseña

# ===============================================
# APLICACIÓN
# ===============================================
FRONTEND_URL=http://localhost:3000
UPLOAD_PATH=./uploads

# ===============================================
# CONFIGURACIÓN DE ALERTAS
# ===============================================
DIAS_HABILES_LIMITE=10
ALERTA_DIA_5=true
ALERTA_DIA_8=true
ALERTA_DIA_10=true
ALERTA_VENCIMIENTO=true
```

3. **Personalizar las variables:**
   - Cambiar `JWT_SECRET` por una clave segura
   - Configurar credenciales de correo (ver siguiente sección)

### Paso 4: Configurar Correo Electrónico

#### Opción A: Gmail (Recomendado para desarrollo)

1. **Habilitar verificación en 2 pasos:**
   - Ir a https://myaccount.google.com/security
   - Activar "Verificación en 2 pasos"

2. **Generar contraseña de aplicación:**
   - Ir a https://myaccount.google.com/apppasswords
   - Seleccionar "Correo" y "Otro"
   - Copiar la contraseña generada (16 caracteres)

3. **Configurar en `.env`:**
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tucorreo@gmail.com
EMAIL_PASSWORD=abcd efgh ijkl mnop
```

#### Opción B: Outlook/Hotmail

```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=tucorreo@outlook.com
EMAIL_PASSWORD=tu_contraseña_normal
```

#### Opción C: Servidor SMTP Empresarial

Contactar a tu departamento de IT para obtener:
- Host SMTP
- Puerto (usualmente 587 o 465)
- Credenciales

### Paso 5: Configurar Días Festivos (Opcional)

Si quieres personalizar los días festivos según tu país:

1. Abrir `backend/utils/diasHabiles.js`
2. Editar el array `diasFestivos`:

```javascript
const diasFestivos = [
  '01-01', // Año Nuevo
  '05-01', // Día del Trabajo
  '12-25', // Navidad
  // Agregar tus días festivos en formato 'MM-DD'
  '08-10', // Ejemplo: día nacional
];
```

## ▶️ Iniciar la Aplicación

### Desarrollo (Recomendado para empezar)

**Opción 1: Todo junto**
```bash
npm run dev:full
```

**Opción 2: Por separado (más control)**

Terminal 1 - Backend:
```bash
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

La aplicación se abrirá automáticamente en:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

### Producción

```bash
# Backend
npm start

# Frontend (en otra terminal)
cd frontend
npm run build
# Los archivos se generan en frontend/build/
```

## ✅ Verificar que Todo Funciona

### 1. Backend

Abrir navegador en http://localhost:5000

Deberías ver:
```json
{
  "mensaje": "API Sistema de Aprobación de Artes",
  "version": "1.0.0",
  "estado": "activo"
}
```

### 2. Frontend

Abrir navegador en http://localhost:3000

Deberías ver el Dashboard del sistema.

### 3. MongoDB

En terminal:
```bash
mongosh
use aprobacion-artes
show collections
```

### 4. Correos

Crear un proyecto de prueba y verificar que llegue el correo.

## 🔧 Solución de Problemas Comunes

### Error: "Cannot find module"

```bash
# Reinstalar dependencias
rm -rf node_modules
npm install
cd frontend
rm -rf node_modules
npm install
```

### Error: "EADDRINUSE: address already in use"

El puerto 5000 o 3000 ya está en uso:

**Windows:**
```bash
# Ver qué proceso usa el puerto
netstat -ano | findstr :5000

# Matar el proceso (usar el PID del comando anterior)
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
# Ver y matar proceso en puerto 5000
lsof -ti:5000 | xargs kill -9
```

O cambiar el puerto en `.env`:
```env
PORT=5001
```

### Error: "MongoNetworkError: connect ECONNREFUSED"

MongoDB no está corriendo:

```bash
# Windows (si está instalado como servicio)
net start MongoDB

# Linux/Mac
sudo systemctl start mongodb
# o
brew services start mongodb-community
```

### Error: "Invalid login" al enviar correos

- **Gmail**: Verificar que usaste contraseña de aplicación, no la contraseña normal
- **Outlook**: Verificar credenciales
- Revisar que no hay espacios extras en EMAIL_USER o EMAIL_PASSWORD

### Frontend no se conecta con Backend

Verificar en `frontend/package.json` que existe:
```json
{
  "proxy": "http://localhost:5000"
}
```

## 📱 Crear Acceso Público con Cloudflared (Opcional)

Para compartir la aplicación temporalmente:

```bash
# Instalar cloudflared
# Windows: descargar desde https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/

# Crear túnel público
cloudflared tunnel --url http://localhost:3000
```

Te dará una URL pública temporal como: `https://random-name.trycloudflare.com`

## 🗄️ Respaldo de Base de Datos

### Exportar datos

```bash
# Exportar toda la base de datos
mongodump --db aprobacion-artes --out ./backup

# Exportar solo una colección
mongoexport --db aprobacion-artes --collection proyectos --out proyectos.json
```

### Importar datos

```bash
# Importar toda la base de datos
mongorestore --db aprobacion-artes ./backup/aprobacion-artes

# Importar una colección
mongoimport --db aprobacion-artes --collection proyectos --file proyectos.json
```

## 📚 Próximos Pasos

1. Crear algunos clientes de prueba
2. Crear un proyecto de prueba
3. Probar el flujo completo de aprobación
4. Personalizar días festivos según tu región
5. Configurar integración con el formulario de clientes

## 🆘 Ayuda Adicional

Si sigues teniendo problemas:

1. Revisar logs:
   - Backend: `logs/error.log` y `logs/app.log`
   - Frontend: Consola del navegador (F12)

2. Verificar que todos los servicios estén corriendo:
   - MongoDB
   - Backend (puerto 5000)
   - Frontend (puerto 3000)

3. Revisar que las variables de entorno estén bien configuradas

¡Listo! Tu sistema de aprobación de artes ya debería estar funcionando. 🎉

