const cron = require('node-cron');
const Proyecto = require('../models/Proyecto');
const Notificacion = require('../models/Notificacion');
const emailService = require('./emailService');
const logger = require('../config/logger');
const { obtenerEstadoDiasHabiles, calcularDiasHabilesTranscurridos } = require('../utils/diasHabiles');

class AlertasService {
  constructor() {
    this.tareasProgramadas = [];
  }

  /**
   * Inicia el sistema de alertas automáticas
   */
  iniciar() {
    logger.info('Iniciando sistema de alertas automáticas...');

    // Verificar proyectos cada hora (de lunes a viernes, 8am-6pm)
    const tarea = cron.schedule('0 8-18 * * 1-5', async () => {
      await this.verificarProyectos();
    });

    this.tareasProgramadas.push(tarea);
    logger.info('Sistema de alertas iniciado correctamente');
  }

  /**
   * Detiene todas las tareas programadas
   */
  detener() {
    this.tareasProgramadas.forEach(tarea => tarea.stop());
    this.tareasProgramadas = [];
    logger.info('Sistema de alertas detenido');
  }

  /**
   * Verifica todos los proyectos activos y envía alertas según corresponda
   */
  async verificarProyectos() {
    try {
      // Verificar si MongoDB está conectado
      const mongoose = require('mongoose');
      if (mongoose.connection.readyState !== 1) {
        logger.warn('MongoDB no está conectado. Saltando verificación de proyectos.');
        return;
      }

      logger.info('Verificando proyectos para envío de alertas...');

      const proyectos = await Proyecto.find({
        estado: 'enviado_cliente',
      }).populate('cliente');

      for (const proyecto of proyectos) {
        await this.procesarProyecto(proyecto);
      }

      logger.info(`Verificación completada. ${proyectos.length} proyectos procesados.`);
    } catch (error) {
      logger.error('Error al verificar proyectos:', error);
    }
  }

  /**
   * Procesa un proyecto individual para determinar si requiere alertas
   */
  async procesarProyecto(proyecto) {
    try {
      const estadoDias = obtenerEstadoDiasHabiles(
        proyecto.fechaEnvioArte || proyecto.fechaProforma,
        proyecto.fechaLimiteAprobacion
      );

      const diasTranscurridos = estadoDias.diasTranscurridos;
      const diasRestantes = estadoDias.diasRestantes;

      // Actualizar información de días en el proyecto
      proyecto.diasHabilesTranscurridos = diasTranscurridos;
      proyecto.diasHabilesRestantes = diasRestantes;

      // Verificar alertas según días transcurridos
      await this.verificarAlertaDia5(proyecto, diasTranscurridos);
      await this.verificarAlertaDia8(proyecto, diasTranscurridos);
      await this.verificarAlertaDia10(proyecto, diasTranscurridos);
      await this.verificarVencimiento(proyecto, estadoDias.estaVencido);

      // Guardar cambios
      await proyecto.save();

    } catch (error) {
      logger.error(`Error al procesar proyecto ${proyecto.numeroProyecto}:`, error);
    }
  }

  /**
   * Verifica y envía alerta del día 5
   */
  async verificarAlertaDia5(proyecto, diasTranscurridos) {
    if (diasTranscurridos >= 5 && !proyecto.alertasEnviadas.dia5) {
      const estadoDias = obtenerEstadoDiasHabiles(
        proyecto.fechaEnvioArte || proyecto.fechaProforma,
        proyecto.fechaLimiteAprobacion
      );

      await this.enviarAlerta(proyecto, 'alerta_dia_5', estadoDias);
      proyecto.alertasEnviadas.dia5 = true;
      
      logger.info(`Alerta día 5 enviada para proyecto ${proyecto.numeroProyecto}`);
    }
  }

  /**
   * Verifica y envía alerta del día 8
   */
  async verificarAlertaDia8(proyecto, diasTranscurridos) {
    if (diasTranscurridos >= 8 && !proyecto.alertasEnviadas.dia8) {
      const estadoDias = obtenerEstadoDiasHabiles(
        proyecto.fechaEnvioArte || proyecto.fechaProforma,
        proyecto.fechaLimiteAprobacion
      );

      await this.enviarAlerta(proyecto, 'alerta_dia_8', estadoDias);
      proyecto.alertasEnviadas.dia8 = true;
      
      logger.info(`Alerta día 8 enviada para proyecto ${proyecto.numeroProyecto}`);
    }
  }

  /**
   * Verifica y envía alerta del día 10
   */
  async verificarAlertaDia10(proyecto, diasTranscurridos) {
    if (diasTranscurridos >= 10 && !proyecto.alertasEnviadas.dia10) {
      const estadoDias = obtenerEstadoDiasHabiles(
        proyecto.fechaEnvioArte || proyecto.fechaProforma,
        proyecto.fechaLimiteAprobacion
      );

      await this.enviarAlerta(proyecto, 'alerta_dia_10', estadoDias);
      proyecto.alertasEnviadas.dia10 = true;
      
      logger.info(`Alerta día 10 enviada para proyecto ${proyecto.numeroProyecto}`);
    }
  }

  /**
   * Verifica y procesa proyectos vencidos
   */
  async verificarVencimiento(proyecto, estaVencido) {
    if (estaVencido && !proyecto.alertasEnviadas.vencimiento) {
      await this.enviarNotificacionVencimiento(proyecto);
      
      // Cambiar estado del proyecto a vencido
      proyecto.estado = 'vencido';
      proyecto.alertasEnviadas.vencimiento = true;
      
      logger.warn(`Proyecto ${proyecto.numeroProyecto} ha vencido`);
    }
  }

  /**
   * Envía una alerta de días transcurridos
   */
  async enviarAlerta(proyecto, tipoAlerta, estadoDias) {
    try {
      const html = emailService.generarHtmlAlerta(
        proyecto,
        estadoDias.diasTranscurridos,
        estadoDias.diasRestantes
      );

      const asunto = `⚠️ Recordatorio: ${estadoDias.diasRestantes} días hábiles para aprobar arte - ${proyecto.numeroProyecto}`;

      // Enviar correo al cliente
      const resultadoCliente = await emailService.enviarCorreo({
        destinatarios: proyecto.cliente.email,
        asunto,
        html,
      });

      // Enviar copia al responsable
      const resultadoResponsable = await emailService.enviarCorreo({
        destinatarios: process.env.EMAIL_USER,
        asunto: `[Copia] ${asunto}`,
        html,
      });

      // Registrar notificación
      const notificacion = new Notificacion({
        proyecto: proyecto._id,
        tipo: tipoAlerta,
        destinatarios: [
          { email: proyecto.cliente.email, nombre: proyecto.cliente.nombre, tipo: 'cliente' },
          { email: process.env.EMAIL_USER, nombre: proyecto.responsable, tipo: 'responsable' },
        ],
        asunto,
        cuerpo: html,
        estado: resultadoCliente.exito ? 'enviado' : 'fallido',
        fechaEnvio: new Date(),
        prioridad: estadoDias.diasRestantes <= 2 ? 'urgente' : 'alta',
      });

      await notificacion.save();

      return resultadoCliente;
    } catch (error) {
      logger.error(`Error al enviar alerta para proyecto ${proyecto.numeroProyecto}:`, error);
      throw error;
    }
  }

  /**
   * Envía notificación de vencimiento
   */
  async enviarNotificacionVencimiento(proyecto) {
    try {
      const htmlCliente = emailService.generarHtmlVencimiento(proyecto);
      const asunto = `🚨 VENCIDO: Plazo de aprobación excedido - ${proyecto.numeroProyecto}`;

      // Enviar al cliente
      await emailService.enviarCorreo({
        destinatarios: proyecto.cliente.email,
        asunto,
        html: htmlCliente,
      });

      // Enviar al responsable con información adicional
      await emailService.enviarCorreo({
        destinatarios: process.env.EMAIL_USER,
        asunto: `[ACCIÓN REQUERIDA] ${asunto}`,
        html: htmlCliente,
      });

      // Registrar notificación
      const notificacion = new Notificacion({
        proyecto: proyecto._id,
        tipo: 'vencimiento',
        destinatarios: [
          { email: proyecto.cliente.email, nombre: proyecto.cliente.nombre, tipo: 'cliente' },
          { email: process.env.EMAIL_USER, nombre: proyecto.responsable, tipo: 'responsable' },
        ],
        asunto,
        cuerpo: htmlCliente,
        estado: 'enviado',
        fechaEnvio: new Date(),
        prioridad: 'urgente',
      });

      await notificacion.save();

      logger.warn(`Notificación de vencimiento enviada para proyecto ${proyecto.numeroProyecto}`);
    } catch (error) {
      logger.error(`Error al enviar notificación de vencimiento:`, error);
      throw error;
    }
  }

  /**
   * Envía notificación de arte enviado al cliente
   */
  async enviarNotificacionArteEnviado(proyecto) {
    try {
      const html = emailService.generarHtmlArteEnviado(proyecto);
      const asunto = `🎨 Arte listo para su aprobación - ${proyecto.numeroProyecto}`;

      const resultado = await emailService.enviarCorreo({
        destinatarios: proyecto.cliente.email,
        asunto,
        html,
      });

      // Registrar notificación
      const notificacion = new Notificacion({
        proyecto: proyecto._id,
        tipo: 'arte_enviado',
        destinatarios: [
          { email: proyecto.cliente.email, nombre: proyecto.cliente.nombre, tipo: 'cliente' },
        ],
        asunto,
        cuerpo: html,
        estado: resultado.exito ? 'enviado' : 'fallido',
        fechaEnvio: new Date(),
        prioridad: 'alta',
      });

      await notificacion.save();

      logger.info(`Notificación de arte enviado para proyecto ${proyecto.numeroProyecto}`);
      
      return resultado;
    } catch (error) {
      logger.error(`Error al enviar notificación de arte enviado:`, error);
      throw error;
    }
  }

  /**
   * Envía notificación de aprobación de arte
   */
  async enviarNotificacionAprobacion(proyecto) {
    try {
      const html = emailService.generarHtmlAprobacion(proyecto);
      const asunto = `✅ Arte aprobado - ${proyecto.numeroProyecto}`;

      // Enviar al responsable y equipo interno
      const resultado = await emailService.enviarCorreo({
        destinatarios: process.env.EMAIL_USER,
        asunto,
        html,
      });

      // Registrar notificación
      const notificacion = new Notificacion({
        proyecto: proyecto._id,
        tipo: 'aprobacion',
        destinatarios: [
          { email: process.env.EMAIL_USER, nombre: proyecto.responsable, tipo: 'interno' },
        ],
        asunto,
        cuerpo: html,
        estado: resultado.exito ? 'enviado' : 'fallido',
        fechaEnvio: new Date(),
        prioridad: 'normal',
      });

      await notificacion.save();

      logger.info(`Notificación de aprobación enviada para proyecto ${proyecto.numeroProyecto}`);
      
      return resultado;
    } catch (error) {
      logger.error(`Error al enviar notificación de aprobación:`, error);
      throw error;
    }
  }
}

module.exports = new AlertasService();

