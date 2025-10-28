const express = require('express');
const router = express.Router();
const proyectoController = require('../controllers/proyectoController');
const { auth } = require('../middleware/auth');

// Rutas públicas (para webhook/integración con formulario)
router.post('/', proyectoController.crearProyecto);

// Rutas protegidas
router.get('/', auth, proyectoController.obtenerProyectos);
router.get('/estadisticas', auth, proyectoController.obtenerEstadisticas);
router.get('/:id', auth, proyectoController.obtenerProyectoPorId);
router.patch('/:id/estado', auth, proyectoController.actualizarEstado);
router.post('/:id/notas', auth, proyectoController.agregarNota);

// Waiver ejecutivo
router.post('/:id/waiver/solicitar', auth, proyectoController.solicitarWaiver);
router.post('/:id/waiver/procesar', auth, proyectoController.procesarWaiver);

// Re-planificación
router.post('/:id/replanificar', auth, proyectoController.rePlanificar);

module.exports = router;

