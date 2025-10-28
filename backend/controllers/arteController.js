const Arte = require('../models/Arte');
const Proyecto = require('../models/Proyecto');
const logger = require('../config/logger');
const path = require('path');
const fs = require('fs');

/**
 * Crear un nuevo arte para un proyecto
 */
exports.crearArte = async (req, res, next) => {
  try {
    const { proyectoId } = req.params;
    const {
      nombre,
      descripcion,
      tipo,
      arteAnteriorId,
      clienteAnteriorId,
      proyectoAnterior,
    } = req.body;

    // Verificar que el proyecto existe
    const proyecto = await Proyecto.findById(proyectoId);
    if (!proyecto) {
      return res.status(404).json({ error: 'Proyecto no encontrado' });
    }

    // Crear arte
    const arte = new Arte({
      proyecto: proyectoId,
      nombre,
      descripcion,
      tipo,
      arteAnterior: arteAnteriorId,
      clienteAnterior: clienteAnteriorId,
      proyectoAnterior,
    });

    // Si hay archivos subidos, agregarlos
    if (req.files && req.files.length > 0) {
      arte.archivos = req.files.map(file => ({
        nombre: file.originalname,
        rutaOriginal: file.originalname,
        rutaArchivo: file.path,
        tipoMime: file.mimetype,
        tamano: file.size,
        fechaSubida: new Date(),
        subidoPor: req.usuario?.nombre || 'Sistema',
      }));
    }

    await arte.save();

    // Agregar arte al proyecto
    proyecto.artes.push(arte._id);
    await proyecto.save();

    logger.info(`Arte creado: ${arte._id} para proyecto ${proyecto.numeroProyecto}`);

    res.status(201).json({
      mensaje: 'Arte creado exitosamente',
      arte,
    });
  } catch (error) {
    logger.error('Error al crear arte:', error);
    next(error);
  }
};

/**
 * Obtener artes de un proyecto
 */
exports.obtenerArtesPorProyecto = async (req, res, next) => {
  try {
    const { proyectoId } = req.params;

    const artes = await Arte.find({ proyecto: proyectoId })
      .populate('arteAnterior')
      .populate('clienteAnterior')
      .sort({ version: -1 });

    res.json({ artes });
  } catch (error) {
    logger.error('Error al obtener artes:', error);
    next(error);
  }
};

/**
 * Obtener un arte por ID
 */
exports.obtenerArtePorId = async (req, res, next) => {
  try {
    const { id } = req.params;

    const arte = await Arte.findById(id)
      .populate('proyecto')
      .populate('arteAnterior')
      .populate('clienteAnterior');

    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    res.json({ arte });
  } catch (error) {
    logger.error('Error al obtener arte:', error);
    next(error);
  }
};

/**
 * Actualizar revisión técnica de gráficos
 */
exports.actualizarRevisionGraficos = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { aprobado, observaciones, revisadoPor } = req.body;

    const arte = await Arte.findById(id);
    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    arte.revisionTecnica.graficos = {
      revisado: true,
      aprobado,
      observaciones,
      revisadoPor,
      fechaRevision: new Date(),
    };

    // Actualizar estado general si corresponde
    await actualizarEstadoRevision(arte);

    await arte.save();

    logger.info(`Revisión de gráficos actualizada para arte ${id}`);

    res.json({
      mensaje: 'Revisión de gráficos actualizada',
      arte,
    });
  } catch (error) {
    logger.error('Error al actualizar revisión de gráficos:', error);
    next(error);
  }
};

/**
 * Actualizar revisión técnica de normativa
 */
exports.actualizarRevisionNormativa = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { aprobado, observaciones, revisadoPor } = req.body;

    const arte = await Arte.findById(id);
    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    arte.revisionTecnica.normativa = {
      revisado: true,
      aprobado,
      observaciones,
      revisadoPor,
      fechaRevision: new Date(),
    };

    await actualizarEstadoRevision(arte);
    await arte.save();

    logger.info(`Revisión de normativa actualizada para arte ${id}`);

    res.json({
      mensaje: 'Revisión de normativa actualizada',
      arte,
    });
  } catch (error) {
    logger.error('Error al actualizar revisión de normativa:', error);
    next(error);
  }
};

/**
 * Actualizar revisión técnica de estructura
 */
exports.actualizarRevisionEstructura = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { aplica, aprobado, observaciones, revisadoPor } = req.body;

    const arte = await Arte.findById(id);
    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    arte.revisionTecnica.estructura = {
      aplica,
      revisado: aplica ? true : false,
      aprobado: aplica ? aprobado : false,
      observaciones,
      revisadoPor,
      fechaRevision: new Date(),
    };

    await actualizarEstadoRevision(arte);
    await arte.save();

    logger.info(`Revisión de estructura actualizada para arte ${id}`);

    res.json({
      mensaje: 'Revisión de estructura actualizada',
      arte,
    });
  } catch (error) {
    logger.error('Error al actualizar revisión de estructura:', error);
    next(error);
  }
};

/**
 * Completar revisión técnica
 */
exports.completarRevisionTecnica = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { observacionesGenerales, revisadoPor } = req.body;

    const arte = await Arte.findById(id);
    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    // Verificar que todas las revisiones estén completas
    if (!arte.revisionTecnicaCompleta()) {
      return res.status(400).json({ 
        error: 'Todas las revisiones deben estar completas antes de finalizar' 
      });
    }

    // Verificar que todas las revisiones estén aprobadas
    const todasAprobadas = 
      arte.revisionTecnica.graficos.aprobado &&
      arte.revisionTecnica.normativa.aprobado &&
      (!arte.revisionTecnica.estructura.aplica || arte.revisionTecnica.estructura.aprobado);

    arte.revisionTecnica.estado = todasAprobadas ? 'aprobado' : 'rechazado';
    arte.revisionTecnica.observacionesGenerales = observacionesGenerales;
    arte.revisionTecnica.fechaRevisionCompleta = new Date();
    arte.revisionTecnica.revisadoPor = revisadoPor;

    arte.estadoActual = todasAprobadas ? 'pendiente_envio_cliente' : 'modificacion_requerida';

    await arte.save();

    logger.info(`Revisión técnica completada para arte ${id}: ${arte.revisionTecnica.estado}`);

    res.json({
      mensaje: 'Revisión técnica completada',
      arte,
    });
  } catch (error) {
    logger.error('Error al completar revisión técnica:', error);
    next(error);
  }
};

/**
 * Aprobar/Rechazar arte por parte del cliente
 */
exports.procesarAprobacionCliente = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { aprobado, comentarios, cambiosSolicitados, aprobadoPor } = req.body;

    const arte = await Arte.findById(id).populate('proyecto');
    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    arte.aprobacionCliente = {
      estado: aprobado ? 'aprobado' : 'rechazado',
      fechaAprobacion: new Date(),
      aprobadoPor,
      comentarios,
      cambiosSolicitados: aprobado ? null : cambiosSolicitados,
    };

    arte.estadoActual = aprobado ? 'aprobado_cliente' : 'rechazado_cliente';

    await arte.save();

    // Actualizar estado del proyecto
    const proyecto = await Proyecto.findById(arte.proyecto._id);
    if (proyecto) {
      proyecto.estado = aprobado ? 'aprobado' : 'rechazado';
      if (aprobado) {
        proyecto.fechaAprobacion = new Date();
      }
      await proyecto.save();
    }

    logger.info(`Arte ${aprobado ? 'aprobado' : 'rechazado'} por cliente: ${id}`);

    res.json({
      mensaje: `Arte ${aprobado ? 'aprobado' : 'rechazado'} exitosamente`,
      arte,
    });
  } catch (error) {
    logger.error('Error al procesar aprobación del cliente:', error);
    next(error);
  }
};

/**
 * Subir archivos adicionales a un arte
 */
exports.subirArchivos = async (req, res, next) => {
  try {
    const { id } = req.params;

    const arte = await Arte.findById(id);
    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No se proporcionaron archivos' });
    }

    const nuevosArchivos = req.files.map(file => ({
      nombre: file.originalname,
      rutaOriginal: file.originalname,
      rutaArchivo: file.path,
      tipoMime: file.mimetype,
      tamano: file.size,
      fechaSubida: new Date(),
      subidoPor: req.usuario?.nombre || 'Sistema',
    }));

    arte.archivos.push(...nuevosArchivos);
    await arte.save();

    logger.info(`${nuevosArchivos.length} archivos subidos al arte ${id}`);

    res.json({
      mensaje: 'Archivos subidos exitosamente',
      archivos: nuevosArchivos,
      arte,
    });
  } catch (error) {
    logger.error('Error al subir archivos:', error);
    next(error);
  }
};

/**
 * Descargar un archivo de un arte
 */
exports.descargarArchivo = async (req, res, next) => {
  try {
    const { id, archivoId } = req.params;

    const arte = await Arte.findById(id);
    if (!arte) {
      return res.status(404).json({ error: 'Arte no encontrado' });
    }

    const archivo = arte.archivos.id(archivoId);
    if (!archivo) {
      return res.status(404).json({ error: 'Archivo no encontrado' });
    }

    // Verificar que el archivo existe
    if (!fs.existsSync(archivo.rutaArchivo)) {
      return res.status(404).json({ error: 'Archivo no disponible en el servidor' });
    }

    res.download(archivo.rutaArchivo, archivo.nombre);
  } catch (error) {
    logger.error('Error al descargar archivo:', error);
    next(error);
  }
};

/**
 * Función auxiliar para actualizar el estado de revisión
 */
async function actualizarEstadoRevision(arte) {
  const completa = arte.revisionTecnicaCompleta();

  if (completa) {
    const todasAprobadas = 
      arte.revisionTecnica.graficos.aprobado &&
      arte.revisionTecnica.normativa.aprobado &&
      (!arte.revisionTecnica.estructura.aplica || arte.revisionTecnica.estructura.aprobado);

    arte.revisionTecnica.estado = todasAprobadas ? 'aprobado' : 'rechazado';
  } else {
    arte.revisionTecnica.estado = 'en_proceso';
  }
}

module.exports = exports;

