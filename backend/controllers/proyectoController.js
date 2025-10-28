const Proyecto = require('../models/Proyecto');
const Cliente = require('../models/Cliente');
const Arte = require('../models/Arte');
const logger = require('../config/logger');
const { agregarDiasHabiles, obtenerEstadoDiasHabiles } = require('../utils/diasHabiles');
const alertasService = require('../services/alertasService');
const emailService = require('../services/emailService');
const { mockProyectos, calcularEstadisticasProyectos } = require('../data/mock-data');
const mongoose = require('mongoose');

/**
 * Crear un nuevo proyecto desde el formulario del cliente
 */
exports.crearProyecto = async (req, res, next) => {
  try {
    logger.info('Creando nuevo proyecto:', req.body);

    const {
      clienteId,
      nombreProducto,
      descripcion,
      datosFormulario,
      responsable,
      prioridad,
    } = req.body;

    // Verificar que el cliente existe
    const cliente = await Cliente.findById(clienteId);
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Generar número de proyecto único
    const ultimoProyecto = await Proyecto.findOne().sort({ createdAt: -1 });
    let numeroSecuencial = 1;
    if (ultimoProyecto && ultimoProyecto.numeroProyecto) {
      const match = ultimoProyecto.numeroProyecto.match(/PRY-(\d+)/);
      if (match) {
        numeroSecuencial = parseInt(match[1]) + 1;
      }
    }
    const numeroProyecto = `PRY-${String(numeroSecuencial).padStart(5, '0')}`;

    // Calcular fechas
    const fechaProforma = new Date();
    const fechaLimiteAprobacion = agregarDiasHabiles(fechaProforma, 10);

    // Crear proyecto
    const proyecto = new Proyecto({
      cliente: clienteId,
      numeroProyecto,
      nombreProducto,
      descripcion,
      datosFormulario,
      fechaProforma,
      fechaLimiteAprobacion,
      responsable: responsable || 'Sin asignar',
      prioridad: prioridad || 'media',
    });

    await proyecto.save();

    // Agregar al historial del cliente
    cliente.historialProyectos.push(proyecto._id);
    await cliente.save();

    // Enviar notificación al equipo técnico
    const html = emailService.generarHtmlNuevoProyecto({
      ...proyecto.toObject(),
      cliente: cliente.toObject(),
    });

    await emailService.enviarCorreo({
      destinatarios: process.env.EMAIL_USER,
      asunto: `📋 Nuevo proyecto registrado: ${numeroProyecto}`,
      html,
    });

    logger.info(`Proyecto creado exitosamente: ${numeroProyecto}`);

    res.status(201).json({
      mensaje: 'Proyecto creado exitosamente',
      proyecto: await proyecto.populate('cliente'),
    });
  } catch (error) {
    logger.error('Error al crear proyecto:', error);
    next(error);
  }
};

/**
 * Obtener todos los proyectos con filtros
 */
exports.obtenerProyectos = async (req, res, next) => {
  try {
    // Si MongoDB no está conectado, usar datos mock
    if (mongoose.connection.readyState !== 1) {
      logger.info('Usando datos mock para proyectos (MongoDB no disponible)');
      
      const { estado } = req.query;
      let proyectosFiltrados = [...mockProyectos];
      
      if (estado) {
        proyectosFiltrados = proyectosFiltrados.filter(p => p.estado === estado);
      }
      
      return res.json({
        proyectos: proyectosFiltrados,
        paginacion: {
          total: proyectosFiltrados.length,
          pagina: 1,
          limite: 20,
          totalPaginas: 1,
        },
      });
    }

    const {
      estado,
      cliente,
      responsable,
      prioridad,
      desde,
      hasta,
      pagina = 1,
      limite = 20,
    } = req.query;

    // Construir filtros
    const filtros = {};
    
    if (estado) filtros.estado = estado;
    if (cliente) filtros.cliente = cliente;
    if (responsable) filtros.responsable = responsable;
    if (prioridad) filtros.prioridad = prioridad;
    
    if (desde || hasta) {
      filtros.fechaProforma = {};
      if (desde) filtros.fechaProforma.$gte = new Date(desde);
      if (hasta) filtros.fechaProforma.$lte = new Date(hasta);
    }

    // Paginación
    const skip = (parseInt(pagina) - 1) * parseInt(limite);
    
    const proyectos = await Proyecto.find(filtros)
      .populate('cliente')
      .populate('artes')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limite));

    const total = await Proyecto.countDocuments(filtros);

    res.json({
      proyectos,
      paginacion: {
        total,
        pagina: parseInt(pagina),
        limite: parseInt(limite),
        totalPaginas: Math.ceil(total / parseInt(limite)),
      },
    });
  } catch (error) {
    logger.error('Error al obtener proyectos:', error);
    next(error);
  }
};

/**
 * Obtener un proyecto por ID
 */
exports.obtenerProyectoPorId = async (req, res, next) => {
  try {
    const proyecto = await Proyecto.findById(req.params.id)
      .populate('cliente')
      .populate('artes');

    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }

    // Actualizar información de días hábiles
    const estadoDias = obtenerEstadoDiasHabiles(
      proyecto.fechaEnvioArte || proyecto.fechaProforma,
      proyecto.fechaLimiteAprobacion
    );

    res.json({
      proyecto,
      estadoDias,
    });
  } catch (error) {
    logger.error('Error al obtener proyecto:', error);
    next(error);
  }
};

/**
 * Actualizar estado del proyecto
 */
exports.actualizarEstado = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado, notas } = req.body;

    const proyecto = await Proyecto.findById(id).populate('cliente');
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }

    const estadoAnterior = proyecto.estado;
    proyecto.estado = estado;

    // Si se envía al cliente, registrar fecha y enviar notificación
    if (estado === 'enviado_cliente' && estadoAnterior !== 'enviado_cliente') {
      proyecto.fechaEnvioArte = new Date();
      await alertasService.enviarNotificacionArteEnviado(proyecto);
    }

    // Si se aprueba, registrar fecha y enviar notificación
    if (estado === 'aprobado') {
      proyecto.fechaAprobacion = new Date();
      await alertasService.enviarNotificacionAprobacion(proyecto);
    }

    // Agregar nota si se proporciona
    if (notas) {
      proyecto.notasInternas.push({
        texto: `Estado cambiado de ${estadoAnterior} a ${estado}. ${notas}`,
        autor: req.usuario?.nombre || 'Sistema',
        fecha: new Date(),
      });
    }

    await proyecto.save();

    logger.info(`Estado del proyecto ${proyecto.numeroProyecto} actualizado a ${estado}`);

    res.json({
      mensaje: 'Estado actualizado exitosamente',
      proyecto,
    });
  } catch (error) {
    logger.error('Error al actualizar estado:', error);
    next(error);
  }
};

/**
 * Solicitar waiver ejecutivo
 */
exports.solicitarWaiver = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { justificacion, solicitadoPor } = req.body;

    const proyecto = await Proyecto.findById(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }

    proyecto.waiver = {
      solicitado: true,
      aprobado: false,
      solicitadoPor,
      fechaSolicitud: new Date(),
      justificacion,
    };

    proyecto.notasInternas.push({
      texto: `Waiver ejecutivo solicitado. Justificación: ${justificacion}`,
      autor: solicitadoPor,
      fecha: new Date(),
    });

    await proyecto.save();

    logger.info(`Waiver solicitado para proyecto ${proyecto.numeroProyecto}`);

    res.json({
      mensaje: 'Waiver solicitado exitosamente',
      proyecto,
    });
  } catch (error) {
    logger.error('Error al solicitar waiver:', error);
    next(error);
  }
};

/**
 * Aprobar/rechazar waiver ejecutivo
 */
exports.procesarWaiver = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { aprobado, aprobadoPor } = req.body;

    const proyecto = await Proyecto.findById(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }

    if (!proyecto.waiver.solicitado) {
      return res.status(400).json({ error: 'No hay waiver solicitado para este proyecto' });
    }

    proyecto.waiver.aprobado = aprobado;
    proyecto.waiver.aprobadoPor = aprobadoPor;
    proyecto.waiver.fechaAprobacion = new Date();

    if (aprobado) {
      proyecto.estado = 'con_waiver';
    }

    proyecto.notasInternas.push({
      texto: `Waiver ${aprobado ? 'aprobado' : 'rechazado'} por ${aprobadoPor}`,
      autor: aprobadoPor,
      fecha: new Date(),
    });

    await proyecto.save();

    logger.info(`Waiver ${aprobado ? 'aprobado' : 'rechazado'} para proyecto ${proyecto.numeroProyecto}`);

    res.json({
      mensaje: `Waiver ${aprobado ? 'aprobado' : 'rechazado'} exitosamente`,
      proyecto,
    });
  } catch (error) {
    logger.error('Error al procesar waiver:', error);
    next(error);
  }
};

/**
 * Re-planificar proyecto
 */
exports.rePlanificar = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { fechaNueva, motivo, responsable } = req.body;

    const proyecto = await Proyecto.findById(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }

    proyecto.rePlanificacion = {
      realizada: true,
      fechaOriginal: proyecto.fechaLimiteAprobacion,
      fechaNueva: new Date(fechaNueva),
      motivo,
      responsable,
    };

    proyecto.fechaLimiteAprobacion = new Date(fechaNueva);
    proyecto.estado = 're_planificado';
    
    // Resetear alertas para la nueva fecha
    proyecto.alertasEnviadas = {
      dia5: false,
      dia8: false,
      dia10: false,
      vencimiento: false,
    };

    proyecto.notasInternas.push({
      texto: `Proyecto re-planificado. Motivo: ${motivo}. Nueva fecha: ${fechaNueva}`,
      autor: responsable,
      fecha: new Date(),
    });

    await proyecto.save();

    logger.info(`Proyecto ${proyecto.numeroProyecto} re-planificado`);

    res.json({
      mensaje: 'Proyecto re-planificado exitosamente',
      proyecto,
    });
  } catch (error) {
    logger.error('Error al re-planificar proyecto:', error);
    next(error);
  }
};

/**
 * Obtener estadísticas de proyectos
 */
exports.obtenerEstadisticas = async (req, res, next) => {
  try {
    // Si MongoDB no está conectado, usar estadísticas mock
    if (mongoose.connection.readyState !== 1) {
      logger.info('Usando estadísticas mock para proyectos (MongoDB no disponible)');
      const estadisticas = calcularEstadisticasProyectos();
      return res.json(estadisticas);
    }

    const total = await Proyecto.countDocuments();
    const porEstado = await Proyecto.aggregate([
      { $group: { _id: '$estado', cantidad: { $sum: 1 } } },
    ]);
    
    const vencidos = await Proyecto.countDocuments({ estado: 'vencido' });
    const conWaiver = await Proyecto.countDocuments({ 'waiver.aprobado': true });
    const rePlanificados = await Proyecto.countDocuments({ 'rePlanificacion.realizada': true });

    // Proyectos por aprobar (en los últimos 30 días)
    const hace30Dias = new Date();
    hace30Dias.setDate(hace30Dias.getDate() - 30);
    
    const pendientesAprobacion = await Proyecto.countDocuments({
      estado: 'enviado_cliente',
      fechaEnvioArte: { $gte: hace30Dias },
    });

    res.json({
      total,
      porEstado,
      vencidos,
      conWaiver,
      rePlanificados,
      pendientesAprobacion,
    });
  } catch (error) {
    logger.error('Error al obtener estadísticas:', error);
    next(error);
  }
};

/**
 * Agregar nota interna al proyecto
 */
exports.agregarNota = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { texto, autor } = req.body;

    const proyecto = await Proyecto.findById(id);
    
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }

    proyecto.notasInternas.push({
      texto,
      autor,
      fecha: new Date(),
    });

    await proyecto.save();

    res.json({
      mensaje: 'Nota agregada exitosamente',
      proyecto,
    });
  } catch (error) {
    logger.error('Error al agregar nota:', error);
    next(error);
  }
};

