const mongoose = require('mongoose');

const ProformaItemSchema = new mongoose.Schema({
  producto: {
    type: String,
    required: [true, 'El nombre del producto es requerido'],
    trim: true,
  },
  descripcion: {
    type: String,
    trim: true,
  },
  cantidad: {
    type: Number,
    required: [true, 'La cantidad es requerida'],
    min: [1, 'La cantidad debe ser mayor a 0'],
  },
  unidad: {
    type: String,
    default: 'unidades',
    trim: true,
  },
  precioUnitario: {
    type: Number,
    required: [true, 'El precio unitario es requerido'],
    min: [0, 'El precio no puede ser negativo'],
  },
  subtotal: {
    type: Number,
    required: true,
  },
  observaciones: {
    type: String,
    trim: true,
  },
}, { _id: true });

// Calcular subtotal antes de guardar
ProformaItemSchema.pre('save', function(next) {
  this.subtotal = this.cantidad * this.precioUnitario;
  next();
});

const ProformaSchema = new mongoose.Schema({
  // Numeración automática
  numeroProforma: {
    type: String,
    unique: true,
    required: true,
  },

  // Cliente
  cliente: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cliente',
    required: [true, 'El cliente es requerido'],
  },

  // Información de contacto adicional
  contacto: {
    nombre: String,
    email: String,
    telefono: String,
  },

  // Items de la proforma (múltiples productos)
  items: {
    type: [ProformaItemSchema],
    validate: {
      validator: function(items) {
        return items && items.length > 0;
      },
      message: 'Debe haber al menos un item en la proforma',
    },
  },

  // Totales
  subtotal: {
    type: Number,
    default: 0,
  },
  iva: {
    type: Number,
    default: 0,
  },
  total: {
    type: Number,
    required: true,
  },

  // Validez de la proforma
  fechaEmision: {
    type: Date,
    default: Date.now,
  },
  fechaValidez: {
    type: Date,
    required: [true, 'La fecha de validez es requerida'],
  },
  diasValidez: {
    type: Number,
    default: 15,
  },

  // Estado de la proforma
  estado: {
    type: String,
    enum: ['pendiente', 'enviada', 'aprobada', 'rechazada', 'vencida', 'cancelada'],
    default: 'pendiente',
  },

  // Aprobación
  aprobacion: {
    aprobada: {
      type: Boolean,
      default: false,
    },
    fecha: Date,
    aprobadoPor: String,
    comentarios: String,
    motivoRechazo: String,
  },

  // Seguimiento
  enviadaCliente: {
    type: Boolean,
    default: false,
  },
  fechaEnvioCliente: Date,

  // Tracking de artes asociado
  trackingIniciado: {
    type: Boolean,
    default: false,
  },
  proyecto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proyecto',
  },

  // Información adicional
  notas: [String],
  condicionesPago: {
    type: String,
    default: 'Según acuerdo comercial',
  },
  tiempoEntrega: {
    type: String,
    default: 'A definir según aprobación de artes',
  },

  // Metadata
  creadoPor: {
    type: String,
    default: 'Sistema',
  },
  actualizadoPor: String,

}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Índices (sin duplicar el unique index ya definido arriba)
ProformaSchema.index({ cliente: 1 });
ProformaSchema.index({ estado: 1 });
ProformaSchema.index({ fechaEmision: -1 });

// Virtual para verificar si está vencida
ProformaSchema.virtual('estaVencida').get(function() {
  if (this.estado === 'aprobada' || this.estado === 'rechazada' || this.estado === 'cancelada') {
    return false;
  }
  return this.fechaValidez < new Date();
});

// Virtual para días restantes de validez
ProformaSchema.virtual('diasRestantesValidez').get(function() {
  if (this.estado === 'aprobada' || this.estado === 'rechazada' || this.estado === 'cancelada') {
    return 0;
  }
  const hoy = new Date();
  const diferencia = this.fechaValidez - hoy;
  return Math.max(0, Math.ceil(diferencia / (1000 * 60 * 60 * 24)));
});

// Método para generar número de proforma
ProformaSchema.statics.generarNumeroProforma = async function() {
  const ultimaProforma = await this.findOne().sort({ numeroProforma: -1 });
  
  if (!ultimaProforma) {
    return 'PRF-00001';
  }
  
  const ultimoNumero = parseInt(ultimaProforma.numeroProforma.split('-')[1]);
  const nuevoNumero = ultimoNumero + 1;
  return `PRF-${String(nuevoNumero).padStart(5, '0')}`;
};

// Calcular totales antes de guardar
ProformaSchema.pre('save', function(next) {
  if (this.items && this.items.length > 0) {
    // Calcular subtotal sumando todos los items
    this.subtotal = this.items.reduce((sum, item) => {
      const itemSubtotal = item.cantidad * item.precioUnitario;
      return sum + itemSubtotal;
    }, 0);
    
    // Calcular IVA (12% en Ecuador, ajustar según tu país)
    this.iva = this.subtotal * 0.12;
    
    // Calcular total
    this.total = this.subtotal + this.iva;
  }
  
  // Actualizar estado si está vencida
  if (this.estaVencida && this.estado === 'pendiente') {
    this.estado = 'vencida';
  }
  
  next();
});

// Método para aprobar proforma
ProformaSchema.methods.aprobar = function(aprobadoPor, comentarios) {
  this.estado = 'aprobada';
  this.aprobacion = {
    aprobada: true,
    fecha: new Date(),
    aprobadoPor: aprobadoPor,
    comentarios: comentarios,
  };
  return this.save();
};

// Método para rechazar proforma
ProformaSchema.methods.rechazar = function(motivo, comentarios) {
  this.estado = 'rechazada';
  this.aprobacion = {
    aprobada: false,
    fecha: new Date(),
    motivoRechazo: motivo,
    comentarios: comentarios,
  };
  return this.save();
};

// Método para enviar al cliente
ProformaSchema.methods.enviarAlCliente = function() {
  this.estado = 'enviada';
  this.enviadaCliente = true;
  this.fechaEnvioCliente = new Date();
  return this.save();
};

const Proforma = mongoose.model('Proforma', ProformaSchema);

module.exports = Proforma;
