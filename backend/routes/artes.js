const express = require('express');
const router = express.Router();
const arteController = require('../controllers/arteController');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Crear arte
router.post(
  '/proyecto/:proyectoId',
  auth,
  upload.array('archivos', 10),
  arteController.crearArte
);

// Obtener artes de un proyecto
router.get('/proyecto/:proyectoId', auth, arteController.obtenerArtesPorProyecto);

// Obtener arte específico
router.get('/:id', auth, arteController.obtenerArtePorId);

// Revisión técnica
router.patch('/:id/revision/graficos', auth, arteController.actualizarRevisionGraficos);
router.patch('/:id/revision/normativa', auth, arteController.actualizarRevisionNormativa);
router.patch('/:id/revision/estructura', auth, arteController.actualizarRevisionEstructura);
router.post('/:id/revision/completar', auth, arteController.completarRevisionTecnica);

// Aprobación del cliente
router.post('/:id/aprobacion', arteController.procesarAprobacionCliente);

// Gestión de archivos
router.post('/:id/archivos', auth, upload.array('archivos', 5), arteController.subirArchivos);
router.get('/:id/archivos/:archivoId/descargar', auth, arteController.descargarArchivo);

module.exports = router;

