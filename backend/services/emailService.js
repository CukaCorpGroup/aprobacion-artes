const nodemailer = require('nodemailer');
const logger = require('../config/logger');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  /**
   * Envía un correo electrónico
   */
  async enviarCorreo(opciones) {
    try {
      const mailOptions = {
        from: `"Sistema de Aprobación de Artes" <${process.env.EMAIL_USER}>`,
        to: opciones.destinatarios,
        subject: opciones.asunto,
        html: opciones.html || opciones.cuerpo,
        text: opciones.texto || opciones.cuerpo,
        attachments: opciones.adjuntos || [],
      };

      const resultado = await this.transporter.sendMail(mailOptions);
      logger.info(`Correo enviado exitosamente: ${resultado.messageId}`);
      
      return {
        exito: true,
        messageId: resultado.messageId,
      };
    } catch (error) {
      logger.error('Error al enviar correo:', error);
      return {
        exito: false,
        error: error.message,
      };
    }
  }

  /**
   * Genera el HTML para notificación de nuevo proyecto
   */
  generarHtmlNuevoProyecto(proyecto) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2c3e50; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; margin: 20px 0; }
          .info-box { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #3498db; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
          .button { display: inline-block; padding: 12px 24px; background: #3498db; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>📋 Nuevo Proyecto de Arte</h2>
          </div>
          <div class="content">
            <p>Se ha registrado un nuevo proyecto que requiere revisión técnica:</p>
            
            <div class="info-box">
              <strong>Número de Proyecto:</strong> ${proyecto.numeroProyecto}<br>
              <strong>Cliente:</strong> ${proyecto.cliente.nombre} - ${proyecto.cliente.empresa}<br>
              <strong>Producto:</strong> ${proyecto.nombreProducto}<br>
              <strong>Tipo de Arte:</strong> ${proyecto.datosFormulario.tipoArte}<br>
              <strong>Fecha Proforma:</strong> ${new Date(proyecto.fechaProforma).toLocaleDateString()}<br>
              <strong>Fecha Límite Aprobación:</strong> ${new Date(proyecto.fechaLimiteAprobacion).toLocaleDateString()}<br>
              <strong>Responsable:</strong> ${proyecto.responsable}
            </div>

            ${proyecto.descripcion ? `<p><strong>Descripción:</strong><br>${proyecto.descripcion}</p>` : ''}
            
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/proyectos/${proyecto._id}" class="button">Ver Proyecto</a>
            </p>
          </div>
          <div class="footer">
            <p>Sistema de Aprobación de Artes | Departamento Técnico de Insumos</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Genera el HTML para notificación de arte enviado al cliente
   */
  generarHtmlArteEnviado(proyecto) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #27ae60; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; margin: 20px 0; }
          .warning-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 15px 0; }
          .info-box { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #27ae60; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
          .button { display: inline-block; padding: 12px 24px; background: #27ae60; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🎨 Arte Listo para su Revisión</h2>
          </div>
          <div class="content">
            <p>Estimado/a ${proyecto.cliente.nombre},</p>
            
            <p>Nos complace informarle que su arte ha sido revisado y está listo para su aprobación:</p>
            
            <div class="info-box">
              <strong>Proyecto:</strong> ${proyecto.numeroProyecto}<br>
              <strong>Producto:</strong> ${proyecto.nombreProducto}<br>
              <strong>Fecha de envío:</strong> ${new Date().toLocaleDateString()}<br>
              <strong>Fecha límite de aprobación:</strong> ${new Date(proyecto.fechaLimiteAprobacion).toLocaleDateString()}
            </div>

            <div class="warning-box">
              <strong>⏰ IMPORTANTE - Plazo de Aprobación:</strong><br><br>
              El Cliente entregará artes finales en un plazo de <strong>10 días hábiles</strong> posteriores a la proforma. 
              La fecha de despacho se confirmará tras la aprobación de artes y emisión de OP. 
              En caso de no cumplir el plazo, la fecha se re-planificará según la carga y lead times de proveedores. 
              Excepciones podrán concederse mediante waiver ejecutivo sin autorizar producción sin artes aprobados.
            </div>

            <p>Por favor, revise el arte adjunto y envíe su aprobación o comentarios a la brevedad posible.</p>
            
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/cliente/proyecto/${proyecto._id}" class="button">Revisar y Aprobar Arte</a>
            </p>
          </div>
          <div class="footer">
            <p>Sistema de Aprobación de Artes | Departamento Técnico de Insumos</p>
            <p>Este correo es generado automáticamente, por favor no responda a esta dirección</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Genera el HTML para alertas de días transcurridos
   */
  generarHtmlAlerta(proyecto, diasTranscurridos, diasRestantes) {
    const urgencia = diasRestantes <= 2 ? 'URGENTE' : 'ATENCIÓN';
    const color = diasRestantes <= 2 ? '#e74c3c' : '#f39c12';
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: ${color}; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; margin: 20px 0; }
          .alert-box { background: #fff3cd; border: 2px solid ${color}; padding: 20px; margin: 15px 0; text-align: center; }
          .info-box { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid ${color}; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
          .button { display: inline-block; padding: 12px 24px; background: ${color}; color: white; text-decoration: none; border-radius: 4px; margin: 10px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>⚠️ ${urgencia} - Recordatorio de Aprobación de Arte</h2>
          </div>
          <div class="content">
            <p>Estimado/a ${proyecto.cliente.nombre},</p>
            
            <div class="alert-box">
              <h3 style="margin: 0; color: ${color};">Han transcurrido ${diasTranscurridos} días hábiles</h3>
              <p style="font-size: 18px; margin: 10px 0;"><strong>Quedan ${diasRestantes} días hábiles</strong> para aprobar el arte</p>
            </div>

            <p>Le recordamos que está pendiente la aprobación del siguiente arte:</p>
            
            <div class="info-box">
              <strong>Proyecto:</strong> ${proyecto.numeroProyecto}<br>
              <strong>Producto:</strong> ${proyecto.nombreProducto}<br>
              <strong>Fecha límite:</strong> ${new Date(proyecto.fechaLimiteAprobacion).toLocaleDateString()}<br>
              <strong>Días hábiles restantes:</strong> ${diasRestantes}
            </div>

            <p><strong>Recuerde:</strong> El plazo máximo para la aprobación es de 10 días hábiles. 
            En caso de no cumplir el plazo, la fecha de despacho se re-planificará según la carga 
            y lead times de proveedores.</p>
            
            <p style="text-align: center;">
              <a href="${process.env.FRONTEND_URL}/cliente/proyecto/${proyecto._id}" class="button">Revisar Arte Ahora</a>
            </p>
          </div>
          <div class="footer">
            <p>Sistema de Aprobación de Artes | Departamento Técnico de Insumos</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Genera el HTML para notificación de vencimiento
   */
  generarHtmlVencimiento(proyecto) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #c0392b; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; margin: 20px 0; }
          .danger-box { background: #f8d7da; border: 3px solid #c0392b; padding: 20px; margin: 15px 0; }
          .info-box { background: white; padding: 15px; margin: 10px 0; border-left: 4px solid #c0392b; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>🚨 PLAZO VENCIDO - Acción Requerida</h2>
          </div>
          <div class="content">
            <div class="danger-box">
              <h3 style="margin: 0; color: #c0392b;">El plazo de 10 días hábiles ha vencido</h3>
              <p>Se requiere acción inmediata para este proyecto</p>
            </div>

            <p><strong>Proyecto:</strong></p>
            <div class="info-box">
              <strong>Número:</strong> ${proyecto.numeroProyecto}<br>
              <strong>Cliente:</strong> ${proyecto.cliente.nombre} - ${proyecto.cliente.empresa}<br>
              <strong>Producto:</strong> ${proyecto.nombreProducto}<br>
              <strong>Fecha límite:</strong> ${new Date(proyecto.fechaLimiteAprobacion).toLocaleDateString()}<br>
              <strong>Estado:</strong> Vencido
            </div>

            <p><strong>Acciones disponibles:</strong></p>
            <ul>
              <li>Re-planificar el proyecto según carga y lead times de proveedores</li>
              <li>Solicitar waiver ejecutivo para autorizar excepción</li>
              <li>Contactar al cliente para seguimiento urgente</li>
            </ul>

            <p style="background: #fff3cd; padding: 15px; border-left: 4px solid #ffc107;">
              <strong>Nota:</strong> No se autorizará producción sin artes aprobados, 
              excepto mediante waiver ejecutivo aprobado.
            </p>
          </div>
          <div class="footer">
            <p>Sistema de Aprobación de Artes | Departamento Técnico de Insumos</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Genera el HTML para aprobación de arte
   */
  generarHtmlAprobacion(proyecto) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #27ae60; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; margin: 20px 0; }
          .success-box { background: #d4edda; border-left: 4px solid #27ae60; padding: 20px; margin: 15px 0; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>✅ Arte Aprobado</h2>
          </div>
          <div class="content">
            <div class="success-box">
              <h3 style="margin: 0; color: #27ae60;">¡El arte ha sido aprobado exitosamente!</h3>
            </div>

            <p>El cliente ha aprobado el arte del proyecto:</p>
            <p><strong>Proyecto:</strong> ${proyecto.numeroProyecto}<br>
            <strong>Producto:</strong> ${proyecto.nombreProducto}<br>
            <strong>Fecha de aprobación:</strong> ${new Date().toLocaleDateString()}</p>

            <p>Próximos pasos:</p>
            <ul>
              <li>Emisión de Orden de Producción (OP)</li>
              <li>Confirmación de fecha de despacho</li>
            </ul>
          </div>
          <div class="footer">
            <p>Sistema de Aprobación de Artes | Departamento Técnico de Insumos</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Envía la proforma al cliente
   */
  async enviarProformaCliente(proforma) {
    const urlAprobar = `${process.env.FRONTEND_URL}/cliente/proforma/${proforma._id}/aprobar`;
    
    const htmlProforma = this.generarHtmlProforma(proforma, urlAprobar);

    return await this.enviarCorreo({
      destinatarios: proforma.contacto?.email || proforma.cliente.email,
      asunto: `Proforma ${proforma.numeroProforma} - Aprobación Requerida`,
      html: htmlProforma,
    });
  }

  /**
   * Genera HTML para la proforma
   */
  generarHtmlProforma(proforma, urlAprobar) {
    const itemsHtml = proforma.items.map(item => `
      <tr>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.producto}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.cantidad} ${item.unidad}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${item.precioUnitario.toFixed(2)}</td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600;">$${item.subtotal.toFixed(2)}</td>
      </tr>
    `).join('');

    const fechaValidez = new Date(proforma.fechaValidez).toLocaleDateString('es-ES');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Proforma ${proforma.numeroProforma}</title>
      </head>
      <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 650px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">Nueva Proforma</h1>
            <p style="margin: 10px 0 0; color: rgba(255, 255, 255, 0.9); font-size: 16px;">${proforma.numeroProforma}</p>
          </div>

          <!-- Content -->
          <div style="padding: 40px 30px;">
            
            <!-- Greeting -->
            <p style="margin: 0 0 24px; font-size: 16px; color: #374151;">Estimado/a ${proforma.contacto?.nombre || proforma.cliente.nombre},</p>
            
            <p style="margin: 0 0 24px; font-size: 15px; color: #6b7280; line-height: 1.6;">
              Nos complace enviarle la siguiente proforma para su revisión y aprobación.
            </p>

            <!-- Info Box -->
            <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px; margin-bottom: 32px; border-radius: 6px;">
              <p style="margin: 0; font-size: 14px; color: #1e40af;">
                <strong>Fecha de Emisión:</strong> ${new Date(proforma.fechaEmision).toLocaleDateString('es-ES')}<br>
                <strong>Válida hasta:</strong> ${fechaValidez}<br>
                <strong>Días restantes:</strong> ${proforma.diasRestantesValidez} días
              </p>
            </div>

            <!-- Items Table -->
            <div style="margin-bottom: 32px; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
              <table style="width: 100%; border-collapse: collapse;">
                <thead>
                  <tr style="background-color: #f9fafb;">
                    <th style="padding: 12px; text-align: left; font-size: 13px; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Producto</th>
                    <th style="padding: 12px; text-align: center; font-size: 13px; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Cantidad</th>
                    <th style="padding: 12px; text-align: right; font-size: 13px; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">P. Unit.</th>
                    <th style="padding: 12px; text-align: right; font-size: 13px; font-weight: 600; color: #374151; border-bottom: 2px solid #e5e7eb;">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsHtml}
                </tbody>
              </table>
            </div>

            <!-- Totals -->
            <div style="margin-bottom: 32px; padding: 20px; background-color: #f9fafb; border-radius: 8px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span style="color: #6b7280; font-size: 15px;">Subtotal:</span>
                <span style="color: #374151; font-size: 15px; font-weight: 600;">$${proforma.subtotal.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid #e5e7eb;">
                <span style="color: #6b7280; font-size: 15px;">IVA (12%):</span>
                <span style="color: #374151; font-size: 15px; font-weight: 600;">$${proforma.iva.toFixed(2)}</span>
              </div>
              <div style="display: flex; justify-content: space-between;">
                <span style="color: #111827; font-size: 18px; font-weight: 700;">TOTAL:</span>
                <span style="color: #059669; font-size: 18px; font-weight: 700;">$${proforma.total.toFixed(2)}</span>
              </div>
            </div>

            <!-- CTA Button -->
            <div style="text-align: center; margin-bottom: 32px;">
              <a href="${urlAprobar}" style="display: inline-block; padding: 16px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);">
                Ver y Aprobar Proforma
              </a>
            </div>

            ${proforma.condicionesPago ? `
            <!-- Conditions -->
            <div style="margin-bottom: 20px; padding: 16px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 6px;">
              <p style="margin: 0; font-size: 14px; color: #92400e;">
                <strong>Condiciones de Pago:</strong><br>
                ${proforma.condicionesPago}
              </p>
            </div>
            ` : ''}

            ${proforma.tiempoEntrega ? `
            <div style="margin-bottom: 20px; padding: 16px; background-color: #dbeafe; border-left: 4px solid #3b82f6; border-radius: 6px;">
              <p style="margin: 0; font-size: 14px; color: #1e40af;">
                <strong>Tiempo de Entrega:</strong><br>
                ${proforma.tiempoEntrega}
              </p>
            </div>
            ` : ''}

            <!-- Footer Note -->
            <p style="margin: 24px 0 0; font-size: 14px; color: #6b7280; line-height: 1.6;">
              Por favor, revise cuidadosamente la información y haga clic en el botón para aprobar o rechazar la proforma.
            </p>

            <p style="margin: 16px 0 0; font-size: 14px; color: #6b7280;">
              Si tiene alguna consulta, no dude en contactarnos.
            </p>

          </div>

          <!-- Footer -->
          <div style="background-color: #f9fafb; padding: 24px 30px; text-align: center; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0; font-size: 13px; color: #9ca3af;">
              Este es un correo automático del Sistema de Tracking de Pedidos<br>
              Por favor no responda directamente a este correo.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

module.exports = new EmailService();

