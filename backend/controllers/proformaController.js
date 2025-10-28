const Proforma = require('../models/Proforma');
const Cliente = require('../models/Cliente');
const Proyecto = require('../models/Proyecto');
const logger = require('../config/logger');
const emailService = require('../services/emailService');
const { mockProformas, calcularEstadisticasProformas } = require('../data/mock-data');
const mongoose = require('mongoose');

/**
 * @desc    Obtener todas las proformas
 * @route   GET /api/proformas
 * @access  Private
 */
exports.obtenerProformas = async (req, res, next) => {
  try {
    // Si MongoDB no está conectado, usar datos mock
    if (mongoose.connection.readyState !== 1) {
      logger.info('Usando datos mock para proformas (MongoDB no disponible)');
      
      const { estado, buscar } = req.query;
      let proformasFiltradas = [...mockProformas];
      
      // Filtrar por estado
      if (estado) {
        proformasFiltradas = proformasFiltradas.filter(p => p.estado === estado);
      }
      
      // Filtrar por búsqueda
      if (buscar) {
        const buscarLower = buscar.toLowerCase();
        proformasFiltradas = proformasFiltradas.filter(p =>
          p.numeroProforma.toLowerCase().includes(buscarLower) ||
          p.cliente.nombre.toLowerCase().includes(buscarLower) ||
          p.items.some(i => i.producto.toLowerCase().includes(buscarLower))
        );
      }
      
      return res.json({
        proformas: proformasFiltradas,
        paginacion: {
          total: proformasFiltradas.length,
          pagina: 1,
          limite: 50,
          totalPaginas: 1,
        },
      });
    }

    const { 
      estado, 
      cliente, 
      desde, 
      hasta, 
      limite = 50, 
      pagina = 1 
    } = req.query;

    // Construir filtro
    const filtro = {};
    
    if (estado) {
      filtro.estado = estado;
    }
    
    if (cliente) {
      filtro.cliente = cliente;
    }
    
    if (desde || hasta) {
      filtro.fechaEmision = {};
      if (desde) filtro.fechaEmision.$gte = new Date(desde);
      if (hasta) filtro.fechaEmision.$lte = new Date(hasta);
    }

    // Consultar con paginación
    const skip = (pagina - 1) * limite;
    
    const [proformas, total] = await Promise.all([
      Proforma.find(filtro)
        .populate('cliente', 'nombre empresa email telefono')
        .populate('proyecto', 'numeroProyecto estado')
        .sort({ fechaEmision: -1 })
        .limit(parseInt(limite))
        .skip(skip),
      Proforma.countDocuments(filtro),
    ]);

    logger.info(`Se obtuvieron ${proformas.length} proformas`);

    res.json({
      proformas,
      paginacion: {
        total,
        pagina: parseInt(pagina),
        limite: parseInt(limite),
        totalPaginas: Math.ceil(total / limite),
      },
    });
  } catch (error) {
    logger.error('Error al obtener proformas:', error);
    next(error);
  }
};

/**
 * @desc    Obtener proforma por ID
 * @route   GET /api/proformas/:id
 * @access  Private
 */
exports.obtenerProformaPorId = async (req, res, next) => {
  try {
    const proforma = await Proforma.findById(req.params.id)
      .populate('cliente')
      .populate('proyecto');

    if (!proforma) {
      return res.status(404).json({ error: 'Proforma no encontrada' });
    }

    logger.info(`Proforma ${proforma.numeroProforma} obtenida`);
    
    res.json({ proforma });
  } catch (error) {
    logger.error('Error al obtener proforma:', error);
    next(error);
  }
};

/**
 * @desc    Crear nueva proforma
 * @route   POST /api/proformas
 * @access  Private
 */
exports.crearProforma = async (req, res, next) => {
  try {
    const {
      cliente,
      contacto,
      items,
      fechaValidez,
      diasValidez,
      notas,
      condicionesPago,
      tiempoEntrega,
    } = req.body;

    // Validar cliente
    const clienteExiste = await Cliente.findById(cliente);
    if (!clienteExiste) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    // Generar número de proforma
    const numeroProforma = await Proforma.generarNumeroProforma();

    // Calcular fecha de validez si no se proporciona
    let fechaValidezFinal = fechaValidez;
    if (!fechaValidezFinal && diasValidez) {
      fechaValidezFinal = new Date();
      fechaValidezFinal.setDate(fechaValidezFinal.getDate() + diasValidez);
    }

    // Crear proforma
    const proforma = await Proforma.create({
      numeroProforma,
      cliente,
      contacto: contacto || {
        nombre: clienteExiste.nombre,
        email: clienteExiste.email,
        telefono: clienteExiste.telefono,
      },
      items,
      fechaValidez: fechaValidezFinal,
      diasValidez,
      notas,
      condicionesPago,
      tiempoEntrega,
      creadoPor: req.usuario?.email || 'Sistema',
    });

    await proforma.populate('cliente');

    logger.info(`Proforma ${proforma.numeroProforma} creada exitosamente`);

    res.status(201).json({
      mensaje: 'Proforma creada exitosamente',
      proforma,
    });
  } catch (error) {
    logger.error('Error al crear proforma:', error);
    next(error);
  }
};

/**
 * @desc    Actualizar proforma
 * @route   PATCH /api/proformas/:id
 * @access  Private
 */
exports.actualizarProforma = async (req, res, next) => {
  try {
    const proforma = await Proforma.findById(req.params.id);

    if (!proforma) {
      return res.status(404).json({ error: 'Proforma no encontrada' });
    }

    // No permitir actualizar si ya está aprobada
    if (proforma.estado === 'aprobada') {
      return res.status(400).json({ 
        error: 'No se puede modificar una proforma aprobada' 
      });
    }

    const camposPermitidos = [
      'items', 'fechaValidez', 'notas', 
      'condicionesPago', 'tiempoEntrega', 'contacto'
    ];
    
    camposPermitidos.forEach(campo => {
      if (req.body[campo] !== undefined) {
        proforma[campo] = req.body[campo];
      }
    });

    proforma.actualizadoPor = req.usuario?.email || 'Sistema';
    await proforma.save();

    logger.info(`Proforma ${proforma.numeroProforma} actualizada`);

    res.json({
      mensaje: 'Proforma actualizada exitosamente',
      proforma,
    });
  } catch (error) {
    logger.error('Error al actualizar proforma:', error);
    next(error);
  }
};

/**
 * @desc    Enviar proforma al cliente
 * @route   POST /api/proformas/:id/enviar
 * @access  Private
 */
exports.enviarProformaCliente = async (req, res, next) => {
  try {
    const proforma = await Proforma.findById(req.params.id).populate('cliente');

    if (!proforma) {
      return res.status(404).json({ error: 'Proforma no encontrada' });
    }

    if (proforma.estado === 'aprobada' || proforma.estado === 'rechazada') {
      return res.status(400).json({ 
        error: 'La proforma ya fue procesada' 
      });
    }

    // Marcar como enviada
    await proforma.enviarAlCliente();

    // Enviar email al cliente (opcional)
    try {
      await emailService.enviarProformaCliente(proforma);
    } catch (emailError) {
      logger.error('Error al enviar email de proforma:', emailError);
      // Continuar aunque falle el email
    }

    logger.info(`Proforma ${proforma.numeroProforma} enviada al cliente`);

    res.json({
      mensaje: 'Proforma enviada al cliente exitosamente',
      proforma,
    });
  } catch (error) {
    logger.error('Error al enviar proforma:', error);
    next(error);
  }
};

/**
 * @desc    Iniciar tracking de artes desde proforma
 * @route   POST /api/proformas/:id/iniciar-tracking
 * @access  Private
 */
exports.iniciarTracking = async (req, res, next) => {
  try {
    const proforma = await Proforma.findById(req.params.id).populate('cliente');

    if (!proforma) {
      return res.status(404).json({ error: 'Proforma no encontrada' });
    }

    if (proforma.estado !== 'aprobada') {
      return res.status(400).json({ 
        error: 'La proforma debe estar aprobada para iniciar tracking' 
      });
    }

    if (proforma.trackingIniciado) {
      return res.status(400).json({ 
        error: 'El tracking ya fue iniciado para esta proforma' 
      });
    }

    // Generar número de proyecto
    const ultimoProyecto = await Proyecto.findOne().sort({ numeroProyecto: -1 });
    let numeroProyecto = 'PRY-00001';
    
    if (ultimoProyecto) {
      const ultimoNumero = parseInt(ultimoProyecto.numeroProyecto.split('-')[1]);
      numeroProyecto = `PRY-${String(ultimoNumero + 1).padStart(5, '0')}`;
    }

    // Crear proyecto de tracking de artes
    const proyecto = await Proyecto.create({
      numeroProyecto,
      cliente: proforma.cliente._id,
      proforma: proforma._id,
      nombreProducto: proforma.items.map(i => i.producto).join(', '),
      descripcion: `Tracking de artes para proforma ${proforma.numeroProforma}`,
      fechaProforma: proforma.fechaEmision,
      estado: 'pendiente_revision',
      prioridad: 'media',
      datosFormulario: {
        tipoArte: 'nuevo',
        observaciones: `Generado desde proforma ${proforma.numeroProforma}`,
      },
    });

    // Actualizar proforma
    proforma.trackingIniciado = true;
    proforma.proyecto = proyecto._id;
    await proforma.save();

    logger.info(`Tracking iniciado: Proyecto ${numeroProyecto} creado desde proforma ${proforma.numeroProforma}`);

    res.json({
      mensaje: 'Tracking de artes iniciado exitosamente',
      proyecto,
      proforma,
    });
  } catch (error) {
    logger.error('Error al iniciar tracking:', error);
    next(error);
  }
};

/**
 * @desc    Aprobar proforma (cliente)
 * @route   POST /api/proformas/:id/aprobar
 * @access  Public (con token)
 */
exports.aprobarProforma = async (req, res, next) => {
  try {
    const { aprobadoPor, comentarios } = req.body;

    const proforma = await Proforma.findById(req.params.id).populate('cliente');

    if (!proforma) {
      return res.status(404).json({ error: 'Proforma no encontrada' });
    }

    if (proforma.estado === 'aprobada') {
      return res.status(400).json({ error: 'La proforma ya fue aprobada' });
    }

    if (proforma.estado === 'rechazada') {
      return res.status(400).json({ error: 'La proforma fue rechazada' });
    }

    if (proforma.estaVencida) {
      return res.status(400).json({ error: 'La proforma está vencida' });
    }

    // Aprobar
    await proforma.aprobar(aprobadoPor, comentarios);

    logger.info(`Proforma ${proforma.numeroProforma} aprobada por ${aprobadoPor}`);

    res.json({
      mensaje: 'Proforma aprobada exitosamente',
      proforma,
    });
  } catch (error) {
    logger.error('Error al aprobar proforma:', error);
    next(error);
  }
};

/**
 * @desc    Rechazar proforma (cliente)
 * @route   POST /api/proformas/:id/rechazar
 * @access  Public (con token)
 */
exports.rechazarProforma = async (req, res, next) => {
  try {
    const { motivo, comentarios } = req.body;

    if (!motivo) {
      return res.status(400).json({ 
        error: 'Debe proporcionar un motivo de rechazo' 
      });
    }

    const proforma = await Proforma.findById(req.params.id);

    if (!proforma) {
      return res.status(404).json({ error: 'Proforma no encontrada' });
    }

    if (proforma.estado === 'aprobada') {
      return res.status(400).json({ error: 'La proforma ya fue aprobada' });
    }

    // Rechazar
    await proforma.rechazar(motivo, comentarios);

    logger.info(`Proforma ${proforma.numeroProforma} rechazada`);

    res.json({
      mensaje: 'Proforma rechazada',
      proforma,
    });
  } catch (error) {
    logger.error('Error al rechazar proforma:', error);
    next(error);
  }
};

/**
 * @desc    Obtener estadísticas de proformas
 * @route   GET /api/proformas/estadisticas
 * @access  Private
 */
exports.obtenerEstadisticas = async (req, res, next) => {
  try {
    // Si MongoDB no está conectado, usar estadísticas mock
    if (mongoose.connection.readyState !== 1) {
      logger.info('Usando estadísticas mock para proformas (MongoDB no disponible)');
      const estadisticas = calcularEstadisticasProformas();
      return res.json(estadisticas);
    }

    const [
      total,
      pendientes,
      aprobadas,
      rechazadas,
      vencidas,
      porVencer,
    ] = await Promise.all([
      Proforma.countDocuments(),
      Proforma.countDocuments({ estado: 'pendiente' }),
      Proforma.countDocuments({ estado: 'aprobada' }),
      Proforma.countDocuments({ estado: 'rechazada' }),
      Proforma.countDocuments({ estado: 'vencida' }),
      Proforma.countDocuments({
        estado: { $in: ['pendiente', 'enviada'] },
        fechaValidez: {
          $gte: new Date(),
          $lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 días
        },
      }),
    ]);

    const sinTrackingIniciado = await Proforma.countDocuments({
      estado: 'aprobada',
      trackingIniciado: false,
    });

    res.json({
      total,
      pendientes,
      aprobadas,
      rechazadas,
      vencidas,
      porVencer,
      sinTrackingIniciado,
    });
  } catch (error) {
    logger.error('Error al obtener estadísticas:', error);
    next(error);
  }
};

module.exports = exports;
