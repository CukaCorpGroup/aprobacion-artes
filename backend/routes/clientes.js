const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');
const { auth } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(auth);

// CRUD básico
router.post('/', clienteController.crearCliente);
router.get('/', clienteController.obtenerClientes);
router.get('/buscar', clienteController.buscarClientes);
router.get('/:id', clienteController.obtenerClientePorId);
router.patch('/:id', clienteController.actualizarCliente);

// Activación/desactivación
router.patch('/:id/desactivar', clienteController.desactivarCliente);
router.patch('/:id/reactivar', clienteController.reactivarCliente);

module.exports = router;

