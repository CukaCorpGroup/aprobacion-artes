const Cliente = require('../models/Cliente');
const logger = require('../config/logger');

/**
 * Crear un nuevo cliente
 */
exports.crearCliente = async (req, res, next) => {
  try {
    const {
      nombre,
      empresa,
      email,
      telefono,
      cargo,
      direccion,
      notas,
    } = req.body;

    // Verificar si ya existe un cliente con ese email
    const clienteExistente = await Cliente.findOne({ email });
    if (clienteExistente) {
      return res.status(400).json({ 
        error: 'Ya existe un cliente con ese email' 
      });
    }

    const cliente = new Cliente({
      nombre,
      empresa,
      email,
      telefono,
      cargo,
      direccion,
      notas,
    });

    await cliente.save();

    logger.info(`Cliente creado: ${cliente.nombre} - ${cliente.empresa}`);

    res.status(201).json({
      mensaje: 'Cliente creado exitosamente',
      cliente,
    });
  } catch (error) {
    logger.error('Error al crear cliente:', error);
    next(error);
  }
};

/**
 * Obtener todos los clientes
 */
exports.obtenerClientes = async (req, res, next) => {
  try {
    const { activo, buscar, pagina = 1, limite = 20 } = req.query;

    // Construir filtros
    const filtros = {};
    
    if (activo !== undefined) {
      filtros.activo = activo === 'true';
    }

    if (buscar) {
      filtros.$or = [
        { nombre: { $regex: buscar, $options: 'i' } },
        { empresa: { $regex: buscar, $options: 'i' } },
        { email: { $regex: buscar, $options: 'i' } },
      ];
    }

    // Paginación
    const skip = (parseInt(pagina) - 1) * parseInt(limite);
    
    const clientes = await Cliente.find(filtros)
      .sort({ empresa: 1, nombre: 1 })
      .skip(skip)
      .limit(parseInt(limite));

    const total = await Cliente.countDocuments(filtros);

    res.json({
      clientes,
      paginacion: {
        total,
        pagina: parseInt(pagina),
        limite: parseInt(limite),
        totalPaginas: Math.ceil(total / parseInt(limite)),
      },
    });
  } catch (error) {
    logger.error('Error al obtener clientes:', error);
    next(error);
  }
};

/**
 * Obtener un cliente por ID
 */
exports.obtenerClientePorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findById(id)
      .populate({
        path: 'historialProyectos',
        options: { sort: { createdAt: -1 }, limit: 10 },
      });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.json({ cliente });
  } catch (error) {
    logger.error('Error al obtener cliente:', error);
    next(error);
  }
};

/**
 * Actualizar un cliente
 */
exports.actualizarCliente = async (req, res, next) => {
  try {
    const { id } = req.params;
    const actualizaciones = req.body;

    // No permitir actualizar el historial de proyectos directamente
    delete actualizaciones.historialProyectos;

    const cliente = await Cliente.findByIdAndUpdate(
      id,
      actualizaciones,
      { new: true, runValidators: true }
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    logger.info(`Cliente actualizado: ${cliente.nombre} - ${cliente.empresa}`);

    res.json({
      mensaje: 'Cliente actualizado exitosamente',
      cliente,
    });
  } catch (error) {
    logger.error('Error al actualizar cliente:', error);
    next(error);
  }
};

/**
 * Desactivar un cliente
 */
exports.desactivarCliente = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findByIdAndUpdate(
      id,
      { activo: false },
      { new: true }
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    logger.info(`Cliente desactivado: ${cliente.nombre} - ${cliente.empresa}`);

    res.json({
      mensaje: 'Cliente desactivado exitosamente',
      cliente,
    });
  } catch (error) {
    logger.error('Error al desactivar cliente:', error);
    next(error);
  }
};

/**
 * Reactivar un cliente
 */
exports.reactivarCliente = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findByIdAndUpdate(
      id,
      { activo: true },
      { new: true }
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    logger.info(`Cliente reactivado: ${cliente.nombre} - ${cliente.empresa}`);

    res.json({
      mensaje: 'Cliente reactivado exitosamente',
      cliente,
    });
  } catch (error) {
    logger.error('Error al reactivar cliente:', error);
    next(error);
  }
};

/**
 * Buscar clientes por empresa o nombre
 */
exports.buscarClientes = async (req, res, next) => {
  try {
    const { query } = req.query;

    if (!query || query.length < 2) {
      return res.status(400).json({ 
        error: 'La búsqueda debe tener al menos 2 caracteres' 
      });
    }

    const clientes = await Cliente.find({
      $or: [
        { nombre: { $regex: query, $options: 'i' } },
        { empresa: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
      ],
      activo: true,
    }).limit(10);

    res.json({ clientes });
  } catch (error) {
    logger.error('Error al buscar clientes:', error);
    next(error);
  }
};

