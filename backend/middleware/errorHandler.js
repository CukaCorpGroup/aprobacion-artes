const logger = require('../config/logger');

/**
 * Middleware global para manejo de errores
 */
const errorHandler = (err, req, res, next) => {
  logger.error('Error capturado:', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  // Error de validación de Mongoose
  if (err.name === 'ValidationError') {
    const errores = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      error: 'Error de validación',
      detalles: errores,
    });
  }

  // Error de duplicado (MongoDB)
  if (err.code === 11000) {
    return res.status(400).json({
      error: 'Ya existe un registro con esos datos',
      campo: Object.keys(err.keyPattern)[0],
    });
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Token inválido',
    });
  }

  // Error de multer (carga de archivos)
  if (err.name === 'MulterError') {
    return res.status(400).json({
      error: 'Error al subir archivo',
      detalles: err.message,
    });
  }

  // Error genérico
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Middleware para rutas no encontradas
 */
const notFound = (req, res, next) => {
  res.status(404).json({
    error: 'Ruta no encontrada',
    path: req.path,
  });
};

module.exports = { errorHandler, notFound };

