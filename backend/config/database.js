const mongoose = require('mongoose');
const logger = require('./logger');

const connectDB = async () => {
  try {
    // Verificar si MONGODB_URI está configurado
    if (!process.env.MONGODB_URI) {
      logger.warn('⚠️  MONGODB_URI no está configurado.');
      logger.warn('⚠️  El servidor funcionará sin base de datos. Configura MONGODB_URI en .env para funcionalidad completa.');
      return;
    }

    // Las opciones useNewUrlParser y useUnifiedTopology ya no son necesarias en Mongoose 6+
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout de 5 segundos
    });

    logger.info(`✅ MongoDB conectado: ${conn.connection.host}`);
    
    mongoose.connection.on('error', (err) => {
      logger.error('Error en la conexión de MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB desconectado');
    });

  } catch (error) {
    logger.error('Error al conectar a MongoDB:', error.message);
    logger.warn('⚠️  El servidor continuará sin base de datos. Instala y ejecuta MongoDB para funcionalidad completa.');
    logger.info('ℹ️  Para instalar MongoDB visita: https://www.mongodb.com/try/download/community');
    // No terminar el proceso, permitir que el servidor funcione sin DB
  }
};

module.exports = connectDB;
