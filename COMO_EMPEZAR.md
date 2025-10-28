# 🚀 ¡Empieza en 5 Minutos!

## ✅ Lo que ya está listo:
- Backend corriendo en http://localhost:5000
- Frontend corriendo en http://localhost:3000
- Sistema de proformas implementado
- 15+ proformas de prueba listas para cargar

## ⚠️ Solo falta: MongoDB (5 minutos)

---

## 📝 Paso a Paso:

### 1️⃣ Crear MongoDB Atlas (Gratis)
```
👉 https://www.mongodb.com/cloud/atlas/register
```

- Clic en "Build a Database"
- Selecciona "M0 FREE"  
- Clic en "Create"

### 2️⃣ Configurar Usuario
- Username: `admin`
- Password: Haz clic en "Autogenerate" y **COPIA**
- IP Access: Escribe `0.0.0.0/0`

### 3️⃣ Obtener Connection String
- Clic en "Connect"
- "Connect your application"
- Copia el string
- **Reemplaza** `<password>` con tu contraseña

### 4️⃣ Actualizar .env
Abre el archivo `.env` y pega:
```env
MONGODB_URI=mongodb+srv://admin:TU_PASSWORD@cluster0.xxxxx.mongodb.net/aprobacion-artes?retryWrites=true&w=majority
```

### 5️⃣ Cargar Datos de Prueba
En la terminal del proyecto:
```bash
npm run seed
```

### 6️⃣ Recarga la Página
```
http://localhost:3000
```

---

## 🎉 ¡Listo! Ahora verás:

- ✅ Contadores con números reales
- ✅ 5 clientes creados
- ✅ 15+ proformas con datos reales
- ✅ Múltiples productos por proforma
- ✅ Estados variados
- ✅ Haz clic en los contadores para filtrar

---

## 📦 Datos Incluidos:

### Productos Reales:
- FR FLETE YF AO 260G ONDINA EJLT*12
- ETIQUETAS ADHESIVAS PREMIUM
- CAJAS CORRUGADAS EXPORTACION
- ENVASES PLASTICOS PET
- TAPAS ROSCA ALUMINIO
- Y más...

### Estados:
- Pendientes
- Enviadas  
- Aprobadas
- Rechazadas
- Vencidas
- Sin tracking iniciado

---

**Tiempo total: ~5 minutos** ⏱️





