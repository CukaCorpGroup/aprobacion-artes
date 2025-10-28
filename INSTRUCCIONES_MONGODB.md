# 📦 Instalación de MongoDB y Carga de Datos de Prueba

## 🎯 Objetivo
Instalar MongoDB y cargar proformas de prueba basadas en datos reales para poder usar el sistema completo.

---

## Opción 1: MongoDB Atlas (☁️ Nube - RECOMENDADO)

### Ventajas:
- ✅ Gratis para siempre (hasta 512MB)
- ✅ No requiere instalación local
- ✅ Listo en 5 minutos
- ✅ Accesible desde cualquier lugar

### Pasos:

#### 1. Crear Cuenta (2 minutos)
1. Ve a: https://www.mongodb.com/cloud/atlas/register
2. Regístrate con tu email o cuenta de Google
3. Verifica tu email si es necesario

#### 2. Crear Cluster Gratuito (2 minutos)
1. Haz clic en **"Build a Database"**
2. Selecciona **"M0 FREE"** (Shared)
3. Elige el proveedor: **AWS**
4. Región más cercana: **N. Virginia (us-east-1)** o la más cercana a Ecuador
5. Cluster Name: déjalo como está o pon `AprobacionArtes`
6. Haz clic en **"Create"**

#### 3. Configurar Acceso (1 minuto)
**Security Quickstart:**

1. **Usuario de base de datos:**
   - Username: `admin` (o el que prefieras)
   - Password: Haz clic en "Autogenerate Secure Password" y **CÓPIALO**
   - Clic en **"Create User"**

2. **IP Access List:**
   - Opción 1 (Desarrollo): Haz clic en **"Add My Current IP Address"**
   - Opción 2 (Más flexible): Escribe `0.0.0.0/0` para permitir desde cualquier IP
   - Clic en **"Add Entry"**

3. Clic en **"Finish and Close"**

#### 4. Obtener Connection String (1 minuto)
1. En tu cluster, haz clic en **"Connect"**
2. Selecciona **"Connect your application"**
3. Driver: **Node.js**, Version: **4.1 or later**
4. Copia el connection string, se ve así:
   ```
   mongodb+srv://admin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. **IMPORTANTE:** Reemplaza `<password>` con la contraseña que generaste en el paso 3

#### 5. Configurar en el Proyecto
1. Abre el archivo `.env` en la raíz del proyecto
2. Actualiza la línea `MONGODB_URI`:
   ```env
   MONGODB_URI=mongodb+srv://admin:TU_PASSWORD_AQUI@cluster0.xxxxx.mongodb.net/aprobacion-artes?retryWrites=true&w=majority
   ```
3. **Asegúrate de agregar** `/aprobacion-artes` antes del `?` para especificar el nombre de la base de datos

---

## Opción 2: MongoDB Local (💻 Instalación Local)

### Ventajas:
- ✅ No requiere internet
- ✅ Control total
- ✅ Datos en tu máquina

### Desventajas:
- ⚠️ Requiere instalación
- ⚠️ Configuración más compleja

### Pasos:

#### Para Windows:
1. Descarga MongoDB Community Server:
   https://www.mongodb.com/try/download/community
   
2. Selecciona:
   - Version: Latest (7.0.x)
   - Platform: Windows x64
   - Package: msi

3. Ejecuta el instalador:
   - Acepta los términos
   - Setup Type: **Complete**
   - Service Configuration: Marca **"Install MongoDB as a Service"**
   - MongoDB Compass: Puedes desmarcarlo (GUI opcional)

4. Verifica la instalación:
   ```powershell
   mongod --version
   ```

5. El servicio debería iniciar automáticamente. Si no:
   ```powershell
   net start MongoDB
   ```

6. En tu archivo `.env`, usa:
   ```env
   MONGODB_URI=mongodb://localhost:27017/aprobacion-artes
   ```

---

## 🌱 Cargar Datos de Prueba

Una vez que MongoDB esté configurado:

### 1. Detén los servidores actuales
Presiona `Ctrl+C` en la terminal donde están corriendo

### 2. Ejecuta el seed
```bash
npm run seed
```

### 3. Verás una salida como esta:
```
🌱 Iniciando seed de proformas...

✅ Conectado a MongoDB

🗑️  Limpiando datos existentes...
✅ Datos limpiados

👥 Creando clientes...
✅ 5 clientes creados

📄 Generando proformas...
✅ 15 proformas creadas

📊 ESTADÍSTICAS:
────────────────────────────────────────
   Pendientes:         4
   Enviadas:           3
   Aprobadas:          5
   Rechazadas:         2
   Vencidas:           1
   Sin Tracking:       2
────────────────────────────────────────
   TOTAL:              15

✅ Seed completado exitosamente!
```

### 4. Reinicia los servidores
```bash
npm run dev:full
```

### 5. Abre el navegador
http://localhost:3000

---

## 📊 Datos que se Crearán

### 5 Clientes:
1. **PRINSAITALIA SRL** (Italia)
2. **DISTRIBUIDORA EUROPEA SA** (España)
3. **IMPORTADORA ANDINA LTDA** (Ecuador)
4. **COMERCIAL DEL PACIFICO CIA** (Ecuador)
5. **PRODUCTOS INDUSTRIALES SA** (Ecuador)

### 15+ Proformas con:
- **Productos reales** basados en tu formulario:
  - FR FLETE YF AO 260G ONDINA EJLT*12
  - Etiquetas adhesivas
  - Cajas corrugadas
  - Envases plásticos
  - Tapas rosca aluminio
  - Y más...

- **Estados variados:**
  - Pendientes
  - Enviadas
  - Aprobadas
  - Rechazadas
  - Vencidas

- **Datos completos:**
  - Múltiples items por proforma
  - Cantidades realistas (500 - 10,000 unidades)
  - Precios calculados
  - Fechas de emisión y validez
  - Condiciones de pago
  - Tiempos de entrega

---

## 🎉 ¡Listo!

Una vez completados estos pasos:

✅ **Dashboard mostrará** estadísticas reales
✅ **Podrás hacer clic** en los contadores y ver proformas filtradas
✅ **Explorar proformas** con datos realistas
✅ **Probar todas las funcionalidades** del sistema

---

## 🆘 Problemas Comunes

### Error: "MongoServerError: bad auth"
- ✅ Verifica que la contraseña en el `.env` sea correcta
- ✅ Asegúrate de reemplazar `<password>` con tu contraseña real

### Error: "MongooseServerSelectionError: connect ECONNREFUSED"
- ✅ MongoDB local: Verifica que el servicio esté corriendo
- ✅ MongoDB Atlas: Verifica la connection string

### Error: "IP not whitelisted"
- ✅ En MongoDB Atlas, agrega tu IP en Network Access
- ✅ O usa `0.0.0.0/0` para permitir todas las IPs

---

## 📞 Ayuda

Si tienes problemas:
1. Revisa los logs del servidor
2. Verifica el archivo `.env`
3. Asegúrate que MongoDB esté accesible

---

**¡Éxito! 🚀**





