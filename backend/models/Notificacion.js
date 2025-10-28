const mongoose = require('mongoose');

const NotificacionSchema = new mongoose.Schema({
  // Proyecto relacionado
  proyecto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proyecto',
    required: true,
  },
  
  // Tipo de notificación
  tipo: {
    type: String,
    enum: [
      'nuevo_proyecto',
      'arte_enviado',
      'alerta_dia_5',
      'alerta_dia_8',
      'alerta_dia_10',
      'vencimiento',
      'aprobacion',
      'rechazo',
      'waiver_solicitado',
      'waiver_aprobado',
      're_planificacion',
      'recordatorio',
    ],
    required: true,
  },
  
  // Destinatarios
  destinatarios: [{
    email: String,
    nombre: String,
    tipo: {
      type: String,
      enum: ['cliente', 'interno', 'responsable'],
    },
  }],
  
  // Contenido del correo
  asunto: {
    type: String,
    required: true,
  },
  cuerpo: {
    type: String,
    required: true,
  },
  
  // Estado del envío
  estado: {
    type: String,
    enum: ['pendiente', 'enviado', 'fallido', 'cancelado'],
    default: 'pendiente',
  },
  
  // Información del envío
  fechaEnvio: Date,
  intentosEnvio: {
    type: Number,
    default: 0,
  },
  errorEnvio: String,
  
  // Metadatos
  prioridad: {
    type: String,
    enum: ['baja', 'normal', 'alta', 'urgente'],
    default: 'normal',
  },
  leido: {
    type: Boolean,
    default: false,
  },
  
}, {
  timestamps: true,
});

// Índices
NotificacionSchema.index({ proyecto: 1 });
NotificacionSchema.index({ tipo: 1 });
NotificacionSchema.index({ estado: 1 });
NotificacionSchema.index({ fechaEnvio: -1 });

module.exports = mongoose.model('Notificacion', NotificacionSchema);

