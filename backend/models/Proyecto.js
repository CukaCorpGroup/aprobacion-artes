const mongoose = require('mongoose');

const ProyectoSchema = new mongoose.Schema({
  // Información del cliente
  cliente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cliente',
    required: true,
  },
  
  // Referencia a Proforma (nueva integración)
  proforma: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proforma',
  },
  
  // Información del proyecto
  numeroProyecto: {
    type: String,
    unique: true,
    required: true,
  },
  nombreProducto: {
    type: String,
    required: true,
    trim: true,
  },
  descripcion: {
    type: String,
    trim: true,
  },
  
  // Datos del formulario original
  datosFormulario: {
    tipoArte: {
      type: String,
      enum: ['nuevo', 'repetitivo', 'modificacion'],
      required: true,
    },
    tipoProducto: String,
    especificaciones: String,
    cantidad: Number,
    medidas: String,
    colores: String,
    acabados: String,
    observaciones: String,
  },
  
  // Fechas importantes
  fechaProforma: {
    type: Date,
    required: true,
  },
  fechaEnvioArte: {
    type: Date,
  },
  fechaLimiteAprobacion: {
    type: Date,
    required: true,
  },
  fechaAprobacion: {
    type: Date,
  },
  fechaDespachoEstimada: {
    type: Date,
  },
  
  // Estado del proyecto
  estado: {
    type: String,
    enum: [
      'pendiente_revision',      // Recién recibido, pendiente de revisión técnica
      'en_revision_tecnica',     // En revisión de gráficos/normativa/estructura
      'pendiente_envio',         // Listo para enviar al cliente
      'enviado_cliente',         // Enviado al cliente, esperando aprobación
      'aprobado',                // Arte aprobado por el cliente
      'rechazado',               // Arte rechazado, requiere modificaciones
      'vencido',                 // Venció el plazo de 10 días hábiles
      're_planificado',          // Proyecto re-planificado por vencimiento
      'con_waiver',              // Tiene waiver ejecutivo aprobado
      'cancelado',               // Proyecto cancelado
    ],
    default: 'pendiente_revision',
  },
  
  // Información de días hábiles
  diasHabilesTranscurridos: {
    type: Number,
    default: 0,
  },
  diasHabilesRestantes: {
    type: Number,
    default: 10,
  },
  
  // Control de alertas enviadas
  alertasEnviadas: {
    dia5: { type: Boolean, default: false },
    dia8: { type: Boolean, default: false },
    dia10: { type: Boolean, default: false },
    vencimiento: { type: Boolean, default: false },
  },
  
  // Waiver ejecutivo
  waiver: {
    solicitado: { type: Boolean, default: false },
    aprobado: { type: Boolean, default: false },
    solicitadoPor: String,
    aprobadoPor: String,
    fechaSolicitud: Date,
    fechaAprobacion: Date,
    justificacion: String,
  },
  
  // Re-planificación
  rePlanificacion: {
    realizada: { type: Boolean, default: false },
    fechaOriginal: Date,
    fechaNueva: Date,
    motivo: String,
    responsable: String,
  },
  
  // Artes asociados
  artes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Arte',
  }],
  
  // Responsable del seguimiento
  responsable: {
    type: String,
    required: true,
  },
  
  // Notas internas
  notasInternas: [{
    texto: String,
    autor: String,
    fecha: { type: Date, default: Date.now },
  }],
  
  // Prioridad
  prioridad: {
    type: String,
    enum: ['baja', 'media', 'alta', 'urgente'],
    default: 'media',
  },
  
}, {
  timestamps: true,
});

// Índices para búsquedas y ordenamiento
// Índices (sin duplicar el unique index de numeroProyecto ya definido arriba)
ProyectoSchema.index({ cliente: 1 });
ProyectoSchema.index({ estado: 1 });
ProyectoSchema.index({ fechaLimiteAprobacion: 1 });
ProyectoSchema.index({ responsable: 1 });

// Método para actualizar días hábiles
ProyectoSchema.methods.actualizarDiasHabiles = function() {
  const { calcularDiasHabilesTranscurridos, calcularDiasHabilesRestantes } = require('../utils/diasHabiles');
  
  const fechaInicio = this.fechaEnvioArte || this.fechaProforma;
  this.diasHabilesTranscurridos = calcularDiasHabilesTranscurridos(fechaInicio);
  this.diasHabilesRestantes = calcularDiasHabilesRestantes(new Date(), this.fechaLimiteAprobacion);
  
  return this.save();
};

// Método para verificar si está vencido
ProyectoSchema.methods.estaVencido = function() {
  return new Date() > this.fechaLimiteAprobacion && this.estado === 'enviado_cliente';
};

module.exports = mongoose.model('Proyecto', ProyectoSchema);

