const express = require('express');
const router = express.Router();
const proformaController = require('../controllers/proformaController');
const { auth } = require('../middleware/auth');

// Rutas protegidas (equipo interno)
router.get('/', auth, proformaController.obtenerProformas);
router.get('/estadisticas', auth, proformaController.obtenerEstadisticas);
router.get('/:id', auth, proformaController.obtenerProformaPorId);
router.post('/', auth, proformaController.crearProforma);
router.patch('/:id', auth, proformaController.actualizarProforma);
router.post('/:id/enviar', auth, proformaController.enviarProformaCliente);
router.post('/:id/iniciar-tracking', auth, proformaController.iniciarTracking);

// Rutas públicas (cliente) - Por ahora sin auth, en producción agregar token
router.post('/:id/aprobar', proformaController.aprobarProforma);
router.post('/:id/rechazar', proformaController.rechazarProforma);

module.exports = router;

