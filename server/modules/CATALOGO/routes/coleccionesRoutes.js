/**
 * 📚 COLECCIONES ROUTES - CATÁLOGO (AKAHL ATELIER)
 * Rutas para gestión de colecciones de tela
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const express = require('express');
const coleccionController = require('../controllers/coleccionController');
const { authMiddleware, adminMiddleware } = require('../../../middleware/auth');
const { adminMiddleware: _adminMiddleware } = require('../../../middleware/admin');

const router = express.Router();

/**
 * @route   GET /api/catalogo/colecciones
 * @desc    Obtener todas las colecciones con sus marcas
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/', coleccionController.getAllColecciones);

/**
 * @route   GET /api/catalogo/colecciones/:id
 * @desc    Obtener una colección por ID
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/:id', coleccionController.getColeccionById);

/**
 * @route   GET /api/catalogo/marcas/:marcaId/colecciones
 * @desc    Obtener colecciones de una marca específica
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/marcas/:marcaId/colecciones', coleccionController.getColeccionesByMarca);

/**
 * @route   POST /api/catalogo/marcas/:marcaId/colecciones
 * @desc    Crear nueva colección asociada a una marca
 * @access  Admin only
 */
router.post('/marcas/:marcaId/colecciones', authMiddleware, _adminMiddleware, coleccionController.createColeccion);

/**
 * @route   PUT /api/catalogo/colecciones/:id
 * @desc    Actualizar colección
 * @access  Admin only
 */
router.put('/:id', authMiddleware, _adminMiddleware, coleccionController.updateColeccion);

/**
 * @route   DELETE /api/catalogo/colecciones/:id
 * @desc    Eliminar colección (solo si no tiene telas)
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, _adminMiddleware, coleccionController.deleteColeccion);

module.exports = router;
