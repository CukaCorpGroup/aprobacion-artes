#!/usr/bin/env node

/**
 * Script para probar la configuración de correo electrónico
 */

require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('\n📧 Prueba de Configuración de Correo\n');
console.log('='.repeat(50));

// Mostrar configuración (sin mostrar la contraseña)
console.log('\nConfiguración actual:');
console.log('HOST:', process.env.EMAIL_HOST || 'No configurado');
console.log('PORT:', process.env.EMAIL_PORT || 'No configurado');
console.log('USER:', process.env.EMAIL_USER || 'No configurado');
console.log('PASSWORD:', process.env.EMAIL_PASSWORD ? '****** (configurado)' : 'No configurado');

if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
  console.log('\n❌ Error: Faltan variables de entorno de correo');
  console.log('Por favor configura EMAIL_HOST, EMAIL_USER y EMAIL_PASSWORD en .env');
  process.exit(1);
}

// Crear transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

// Función para enviar correo de prueba
async function probarCorreo() {
  console.log('\n🔄 Intentando enviar correo de prueba...\n');

  try {
    // Verificar conexión
    await transporter.verify();
    console.log('✅ Conexión SMTP exitosa');

    // Enviar correo de prueba
    const info = await transporter.sendMail({
      from: `"Sistema de Aprobación de Artes" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER, // Enviar a sí mismo
      subject: '✅ Prueba de Configuración - Sistema de Aprobación de Artes',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #27ae60; color: white; padding: 20px; text-align: center; border-radius: 8px; }
            .content { background: #f9f9f9; padding: 20px; margin: 20px 0; border-radius: 8px; }
            .success { background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 10px 0; }
            .info { background: #d1ecf1; border-left: 4px solid #17a2b8; padding: 15px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2>✅ Prueba de Correo Exitosa</h2>
            </div>
            <div class="content">
              <div class="success">
                <strong>¡Felicitaciones!</strong><br>
                La configuración de correo electrónico está funcionando correctamente.
              </div>
              
              <div class="info">
                <strong>Información de la prueba:</strong><br>
                <ul>
                  <li><strong>Fecha:</strong> ${new Date().toLocaleString('es')}</li>
                  <li><strong>Servidor SMTP:</strong> ${process.env.EMAIL_HOST}</li>
                  <li><strong>Puerto:</strong> ${process.env.EMAIL_PORT}</li>
                  <li><strong>Usuario:</strong> ${process.env.EMAIL_USER}</li>
                </ul>
              </div>

              <p><strong>Próximos pasos:</strong></p>
              <ul>
                <li>El sistema está listo para enviar notificaciones</li>
                <li>Los clientes recibirán correos de aprobación</li>
                <li>Las alertas automáticas funcionarán correctamente</li>
              </ul>

              <p style="margin-top: 20px; color: #666; font-size: 12px;">
                Este es un correo de prueba del Sistema de Aprobación de Artes.<br>
                Si no esperabas este correo, puedes ignorarlo.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        ✅ Prueba de Correo Exitosa
        
        ¡Felicitaciones! La configuración de correo electrónico está funcionando correctamente.
        
        Información de la prueba:
        - Fecha: ${new Date().toLocaleString('es')}
        - Servidor SMTP: ${process.env.EMAIL_HOST}
        - Puerto: ${process.env.EMAIL_PORT}
        - Usuario: ${process.env.EMAIL_USER}
        
        Próximos pasos:
        - El sistema está listo para enviar notificaciones
        - Los clientes recibirán correos de aprobación
        - Las alertas automáticas funcionarán correctamente
      `,
    });

    console.log('✅ Correo de prueba enviado exitosamente');
    console.log('\nDetalles:');
    console.log('Message ID:', info.messageId);
    console.log('Destinatario:', process.env.EMAIL_USER);
    console.log('\n📬 Revisa tu bandeja de entrada para confirmar la recepción');
    console.log('\n' + '='.repeat(50));
    console.log('✅ ¡Configuración de correo exitosa!');
    console.log('='.repeat(50) + '\n');

  } catch (error) {
    console.log('\n❌ Error al enviar correo:\n');
    console.error(error.message);
    
    console.log('\n💡 Posibles soluciones:\n');
    
    if (error.message.includes('Invalid login')) {
      console.log('• Gmail: Asegúrate de usar una "Contraseña de Aplicación"');
      console.log('  https://myaccount.google.com/apppasswords');
      console.log('• Verifica que el email y contraseña sean correctos');
      console.log('• No debe haber espacios al inicio o final de las credenciales');
    }
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('• Verifica el host SMTP (ej: smtp.gmail.com)');
      console.log('• Verifica el puerto (usualmente 587)');
      console.log('• Verifica tu conexión a internet');
    }
    
    if (error.message.includes('ETIMEDOUT')) {
      console.log('• Verifica tu conexión a internet');
      console.log('• Tu firewall puede estar bloqueando el puerto');
      console.log('• Intenta con un puerto diferente (587 o 465)');
    }
    
    console.log('\n');
    process.exit(1);
  }
}

// Ejecutar prueba
probarCorreo();

