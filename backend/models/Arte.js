const mongoose = require('mongoose');

const ArteSchema = new mongoose.Schema({
  // Relación con el proyecto
  proyecto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proyecto',
    required: true,
  },
  
  // Información del arte
  nombre: {
    type: String,
    required: true,
    trim: true,
  },
  version: {
    type: Number,
    default: 1,
  },
  descripcion: {
    type: String,
    trim: true,
  },
  
  // Tipo de arte
  tipo: {
    type: String,
    enum: ['nuevo', 'repetitivo', 'modificacion'],
    required: true,
  },
  
  // Archivos
  archivos: [{
    nombre: String,
    rutaOriginal: String,
    rutaArchivo: String,
    tipoMime: String,
    tamano: Number,
    fechaSubida: { type: Date, default: Date.now },
    subidoPor: String,
  }],
  
  // Arte anterior (si es repetitivo)
  arteAnterior: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Arte',
  },
  clienteAnterior: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cliente',
  },
  proyectoAnterior: String,
  
  // Revisión técnica
  revisionTecnica: {
    estado: {
      type: String,
      enum: ['pendiente', 'en_proceso', 'aprobado', 'rechazado'],
      default: 'pendiente',
    },
    
    // Revisión de gráficos
    graficos: {
      revisado: { type: Boolean, default: false },
      aprobado: { type: Boolean, default: false },
      observaciones: String,
      revisadoPor: String,
      fechaRevision: Date,
    },
    
    // Revisión de normativa
    normativa: {
      revisado: { type: Boolean, default: false },
      aprobado: { type: Boolean, default: false },
      observaciones: String,
      revisadoPor: String,
      fechaRevision: Date,
    },
    
    // Revisión estructural (opcional)
    estructura: {
      aplica: { type: Boolean, default: false },
      revisado: { type: Boolean, default: false },
      aprobado: { type: Boolean, default: false },
      observaciones: String,
      revisadoPor: String,
      fechaRevision: Date,
    },
    
    // Resumen
    observacionesGenerales: String,
    fechaRevisionCompleta: Date,
    revisadoPor: String,
  },
  
  // Aprobación del cliente
  aprobacionCliente: {
    estado: {
      type: String,
      enum: ['pendiente', 'aprobado', 'rechazado', 'con_cambios'],
      default: 'pendiente',
    },
    fechaAprobacion: Date,
    aprobadoPor: String,
    comentarios: String,
    cambiosSolicitados: String,
  },
  
  // Estado actual del arte
  estadoActual: {
    type: String,
    enum: [
      'borrador',
      'en_revision_tecnica',
      'pendiente_envio_cliente',
      'enviado_cliente',
      'aprobado_cliente',
      'rechazado_cliente',
      'modificacion_requerida',
      'finalizado',
    ],
    default: 'borrador',
  },
  
  // Historial de versiones
  historialVersiones: [{
    version: Number,
    fecha: Date,
    cambios: String,
    modificadoPor: String,
  }],
  
}, {
  timestamps: true,
});

// Índices
ArteSchema.index({ proyecto: 1 });
ArteSchema.index({ estadoActual: 1 });
ArteSchema.index({ 'revisionTecnica.estado': 1 });

// Método para crear nueva versión
ArteSchema.methods.crearNuevaVersion = function(cambios, modificadoPor) {
  this.version += 1;
  this.historialVersiones.push({
    version: this.version,
    fecha: new Date(),
    cambios,
    modificadoPor,
  });
  return this.save();
};

// Método para verificar si la revisión técnica está completa
ArteSchema.methods.revisionTecnicaCompleta = function() {
  const { graficos, normativa, estructura } = this.revisionTecnica;
  
  const graficosOk = graficos.revisado;
  const normativaOk = normativa.revisado;
  const estructuraOk = !estructura.aplica || estructura.revisado;
  
  return graficosOk && normativaOk && estructuraOk;
};

module.exports = mongoose.model('Arte', ArteSchema);

