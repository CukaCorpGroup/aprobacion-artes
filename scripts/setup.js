#!/usr/bin/env node

/**
 * Script de configuración inicial del Sistema de Aprobación de Artes
 * Ayuda a configurar el proyecto por primera vez
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');
const crypto = require('crypto');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n==============================================');
console.log('  SISTEMA DE APROBACIÓN DE ARTES');
console.log('  Asistente de Configuración Inicial');
console.log('==============================================\n');

const pregunta = (query) => new Promise((resolve) => rl.question(query, resolve));

async function setup() {
  try {
    console.log('Este asistente te ayudará a configurar el sistema.\n');

    // Verificar si ya existe .env
    const envPath = path.join(__dirname, '..', '.env');
    if (fs.existsSync(envPath)) {
      const respuesta = await pregunta('Ya existe un archivo .env. ¿Deseas sobrescribirlo? (s/N): ');
      if (respuesta.toLowerCase() !== 's') {
        console.log('\nConfiguración cancelada.');
        rl.close();
        return;
      }
    }

    console.log('\n--- Configuración de Base de Datos ---\n');
    
    const usarLocal = await pregunta('¿Usar MongoDB local? (S/n): ');
    let mongoUri;
    
    if (usarLocal.toLowerCase() !== 'n') {
      const dbName = await pregunta('Nombre de la base de datos (aprobacion-artes): ') || 'aprobacion-artes';
      mongoUri = `mongodb://localhost:27017/${dbName}`;
    } else {
      mongoUri = await pregunta('Connection string de MongoDB Atlas: ');
    }

    console.log('\n--- Configuración de Correo Electrónico ---\n');
    console.log('Opciones:');
    console.log('1. Gmail');
    console.log('2. Outlook/Hotmail');
    console.log('3. Office 365');
    console.log('4. Otro servidor SMTP\n');
    
    const opcionEmail = await pregunta('Selecciona una opción (1-4): ');
    
    let emailConfig = {};
    
    switch(opcionEmail) {
      case '1':
        emailConfig.host = 'smtp.gmail.com';
        emailConfig.port = 587;
        emailConfig.user = await pregunta('Correo de Gmail: ');
        console.log('\n⚠️  IMPORTANTE: Debes usar una "Contraseña de Aplicación"');
        console.log('   1. Ve a https://myaccount.google.com/apppasswords');
        console.log('   2. Genera una contraseña de aplicación');
        console.log('   3. Usa esa contraseña aquí\n');
        emailConfig.password = await pregunta('Contraseña de aplicación: ');
        break;
        
      case '2':
        emailConfig.host = 'smtp-mail.outlook.com';
        emailConfig.port = 587;
        emailConfig.user = await pregunta('Correo de Outlook: ');
        emailConfig.password = await pregunta('Contraseña: ');
        break;
        
      case '3':
        emailConfig.host = 'smtp.office365.com';
        emailConfig.port = 587;
        emailConfig.user = await pregunta('Correo corporativo: ');
        emailConfig.password = await pregunta('Contraseña: ');
        break;
        
      case '4':
        emailConfig.host = await pregunta('Host SMTP: ');
        emailConfig.port = await pregunta('Puerto (587): ') || 587;
        emailConfig.user = await pregunta('Usuario/Correo: ');
        emailConfig.password = await pregunta('Contraseña: ');
        break;
        
      default:
        console.log('Opción inválida. Usando configuración por defecto (Gmail).');
        emailConfig.host = 'smtp.gmail.com';
        emailConfig.port = 587;
        emailConfig.user = 'tu_correo@gmail.com';
        emailConfig.password = 'tu_contraseña_de_aplicacion';
    }

    console.log('\n--- Configuración Adicional ---\n');
    
    const puerto = await pregunta('Puerto del servidor backend (5000): ') || 5000;
    const frontendUrl = await pregunta('URL del frontend (http://localhost:3000): ') || 'http://localhost:3000';
    
    // Generar JWT Secret
    const jwtSecret = crypto.randomBytes(32).toString('hex');
    
    // Crear contenido del archivo .env
    const envContent = `# Configuración generada automáticamente
# Fecha: ${new Date().toISOString()}

# Servidor
PORT=${puerto}
NODE_ENV=development

# Base de Datos
MONGODB_URI=${mongoUri}

# JWT Secret (generado automáticamente)
JWT_SECRET=${jwtSecret}

# Configuración de Correo
EMAIL_HOST=${emailConfig.host}
EMAIL_PORT=${emailConfig.port}
EMAIL_SECURE=false
EMAIL_USER=${emailConfig.user}
EMAIL_PASSWORD=${emailConfig.password}

# Aplicación
FRONTEND_URL=${frontendUrl}
UPLOAD_PATH=./uploads

# Configuración de Alertas
DIAS_HABILES_LIMITE=10
ALERTA_DIA_5=true
ALERTA_DIA_8=true
ALERTA_DIA_10=true
ALERTA_VENCIMIENTO=true
`;

    // Escribir archivo .env
    fs.writeFileSync(envPath, envContent);
    
    console.log('\n✅ Archivo .env creado exitosamente!\n');
    console.log('--- Resumen de Configuración ---');
    console.log(`MongoDB: ${mongoUri}`);
    console.log(`Email: ${emailConfig.user}`);
    console.log(`Puerto: ${puerto}`);
    console.log(`Frontend: ${frontendUrl}`);
    console.log('\n--- Próximos Pasos ---');
    console.log('1. Asegúrate de que MongoDB esté corriendo');
    console.log('2. Instala las dependencias: npm run install:all');
    console.log('3. Inicia el sistema: npm run dev:full');
    console.log('\n📚 Para más información, consulta README.md e INSTALACION.md\n');
    
  } catch (error) {
    console.error('\n❌ Error durante la configuración:', error.message);
  } finally {
    rl.close();
  }
}

// Ejecutar setup
setup();

