# 🚀 Inicio Rápido con MongoDB

## ⚡ Instalación Express (5 minutos)

### Paso 1: MongoDB Atlas (Gratis en la Nube)

1. **Crear cuenta:** https://www.mongodb.com/cloud/atlas/register

2. **Crear cluster:**
   - Clic en "Build a Database"
   - Selecciona "M0 FREE"
   - Región: N. Virginia
   - Clic en "Create"

3. **Configurar acceso:**
   - Username: `admin`
   - Password: Clic en "Autogenerate" y **COPIA LA CONTRASEÑA**
   - IP: Escribe `0.0.0.0/0`
   - Clic en "Finish and Close"

4. **Obtener connection string:**
   - Clic en "Connect"
   - "Connect your application"
   - Copia el connection string
   - **Reemplaza `<password>` con tu contraseña**

5. **Pegar en `.env`:**
   ```env
   MONGODB_URI=mongodb+srv://admin:TU_PASSWORD@cluster0.xxxxx.mongodb.net/aprobacion-artes?retryWrites=true&w=majority
   ```

### Paso 2: Cargar Datos de Prueba

```bash
# En la terminal del proyecto:
npm run seed
```

Verás:
```
✅ 5 clientes creados
✅ 15+ proformas creadas
📊 Estadísticas completas
```

### Paso 3: ¡Listo!

Recarga http://localhost:3000 y verás:
- 📊 Contadores con números reales
- 🎯 Haz clic en cualquier contador
- 📄 Ve el pool de proformas filtradas

---

## 📋 Datos que se Crean

### Clientes (5):
- PRINSAITALIA SRL
- DISTRIBUIDORA EUROPEA SA  
- IMPORTADORA ANDINA LTDA
- COMERCIAL DEL PACIFICO CIA
- PRODUCTOS INDUSTRIALES SA

### Proformas (15+):
- Con productos reales de tu formulario
- Estados variados (pendiente, aprobada, etc.)
- Múltiples items por proforma
- Fechas realistas
- Totales calculados

---

## ⏱️ Tiempo Total: ~5 minutos

1. Crear MongoDB Atlas: 3 min
2. Configurar .env: 30 seg
3. Ejecutar seed: 30 seg
4. Explorar datos: ∞ 

---

**¿Problemas?** Lee `INSTRUCCIONES_MONGODB.md` para más detalles.





