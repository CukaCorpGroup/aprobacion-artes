const jwt = require('jsonwebtoken');
const logger = require('../config/logger');

/**
 * Middleware de autenticación JWT
 */
const auth = (req, res, next) => {
  try {
    // En desarrollo, permitir acceso sin token
    if (process.env.NODE_ENV === 'development') {
      req.usuario = { id: 'dev-user', rol: 'admin', email: 'dev@sistema.com' };
      return next();
    }

    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ 
        error: 'Acceso denegado. Token no proporcionado.' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    logger.error('Error de autenticación:', error);
    res.status(401).json({ error: 'Token inválido.' });
  }
};

/**
 * Middleware para verificar roles
 */
const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ error: 'No autenticado.' });
    }

    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ 
        error: 'No tiene permisos para realizar esta acción.' 
      });
    }

    next();
  };
};

module.exports = { auth, verificarRol };
