const mongoose = require('mongoose');

const ClienteSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre del cliente es requerido'],
    trim: true,
  },
  empresa: {
    type: String,
    required: [true, 'El nombre de la empresa es requerido'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'El email es requerido'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Email inválido'],
  },
  telefono: {
    type: String,
    trim: true,
  },
  cargo: {
    type: String,
    trim: true,
  },
  direccion: {
    type: String,
    trim: true,
  },
  activo: {
    type: Boolean,
    default: true,
  },
  notas: {
    type: String,
    trim: true,
  },
  historialProyectos: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proyecto',
  }],
}, {
  timestamps: true,
});

// Índice para búsquedas rápidas
ClienteSchema.index({ email: 1 });
ClienteSchema.index({ empresa: 1 });

module.exports = mongoose.model('Cliente', ClienteSchema);

