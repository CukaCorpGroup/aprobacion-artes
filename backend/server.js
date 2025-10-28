require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const logger = require('./config/logger');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const alertasService = require('./services/alertasService');

// Importar rutas
const proyectosRoutes = require('./routes/proyectos');
const artesRoutes = require('./routes/artes');
const clientesRoutes = require('./routes/clientes');
const proformasRoutes = require('./routes/proformas');

// Crear aplicación Express
const app = express();

// Conectar a la base de datos
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging de requests
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });
  next();
});

// Rutas
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API Sistema de Aprobación de Artes',
    version: '1.0.0',
    estado: 'activo',
  });
});

app.use('/api/proyectos', proyectosRoutes);
app.use('/api/artes', artesRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/proformas', proformasRoutes);

// Ruta de health check
app.get('/health', (req, res) => {
  res.json({
    estado: 'saludable',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Middleware de manejo de errores
app.use(notFound);
app.use(errorHandler);

// Puerto
const PORT = process.env.PORT || 5000;

// Iniciar servidor
const server = app.listen(PORT, () => {
  logger.info(`===========================================`);
  logger.info(`🚀 Servidor corriendo en puerto ${PORT}`);
  logger.info(`📍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🌐 URL: http://localhost:${PORT}`);
  logger.info(`===========================================`);
  
  // Iniciar sistema de alertas automáticas
  alertasService.iniciar();
});

// Manejo de errores no capturados
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥 Apagando servidor...');
  logger.error(err);
  server.close(() => {
    process.exit(1);
  });
});

process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM recibido. Apagando servidor...');
  alertasService.detener();
  server.close(() => {
    logger.info('💥 Proceso terminado');
  });
});

module.exports = app;

