#!/usr/bin/env node

/**
 * Script para verificar que el sistema está correctamente configurado
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Verificando configuración del sistema...\n');

let errores = 0;
let advertencias = 0;

// Verificar Node.js
const nodeVersion = process.version;
const [major] = nodeVersion.slice(1).split('.');
if (parseInt(major) < 16) {
  console.log('❌ Node.js versión 16+ requerida. Versión actual:', nodeVersion);
  errores++;
} else {
  console.log('✅ Node.js', nodeVersion);
}

// Verificar archivo .env
const envPath = path.join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.log('❌ Archivo .env no encontrado');
  console.log('   Ejecuta: node scripts/setup.js');
  errores++;
} else {
  console.log('✅ Archivo .env encontrado');
  
  // Verificar variables críticas
  const envContent = fs.readFileSync(envPath, 'utf8');
  const requiredVars = ['MONGODB_URI', 'JWT_SECRET', 'EMAIL_USER', 'EMAIL_PASSWORD'];
  
  requiredVars.forEach(varName => {
    if (!envContent.includes(`${varName}=`) || envContent.includes(`${varName}=CAMBIAR`) || envContent.includes(`${varName}=tu_`)) {
      console.log(`⚠️  Variable ${varName} no configurada correctamente`);
      advertencias++;
    }
  });
}

// Verificar node_modules
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('❌ Dependencias del backend no instaladas');
  console.log('   Ejecuta: npm install');
  errores++;
} else {
  console.log('✅ Dependencias del backend instaladas');
}

// Verificar frontend/node_modules
const frontendNodeModulesPath = path.join(__dirname, '..', 'frontend', 'node_modules');
if (!fs.existsSync(frontendNodeModulesPath)) {
  console.log('❌ Dependencias del frontend no instaladas');
  console.log('   Ejecuta: cd frontend && npm install');
  errores++;
} else {
  console.log('✅ Dependencias del frontend instaladas');
}

// Verificar carpetas necesarias
const folders = ['backend', 'frontend', 'backend/models', 'backend/controllers', 'backend/routes'];
folders.forEach(folder => {
  const folderPath = path.join(__dirname, '..', folder);
  if (!fs.existsSync(folderPath)) {
    console.log(`❌ Carpeta ${folder} no encontrada`);
    errores++;
  }
});

// Resumen
console.log('\n' + '='.repeat(50));
if (errores === 0 && advertencias === 0) {
  console.log('✅ Sistema correctamente configurado');
  console.log('\nPuedes iniciar el sistema con:');
  console.log('  npm run dev:full');
} else {
  if (errores > 0) {
    console.log(`❌ ${errores} error(es) encontrado(s)`);
  }
  if (advertencias > 0) {
    console.log(`⚠️  ${advertencias} advertencia(s)`);
  }
  console.log('\nPor favor corrige los problemas antes de iniciar el sistema.');
}
console.log('='.repeat(50) + '\n');

