/**
 * 📚 COLECCIONES ROUTES - CATÁLOGO (AKAHL Atelier)
 * Rutas de gestión de colecciones de tela
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const express = require('express');
const coleccionController = require('../controllers/coleccionController');
const { authMiddleware } = require('../../../middleware/auth');
const { adminMiddleware } = require('../../../middleware/admin');

const router = express.Router();

/**
 * @route   GET /api/catalogo/colecciones
 * @desc    Obtener todas las colecciones
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/', coleccionController.getAllColecciones);

/**
 * @route   GET /api/catalogo/colecciones/marcas/:marcaId/colecciones
 * @desc    Obtener colecciones de una marca específica
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/marcas/:marcaId/colecciones', coleccionController.getColeccionesByMarca);

/**
 * @route   GET /api/catalogo/colecciones/:id
 * @desc    Obtener una colección por ID con sus telas
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/:id', coleccionController.getColeccionById);

/**
 * @route   POST /api/catalogo/colecciones/marcas/:marcaId/colecciones
 * @desc    Crear colección para una marca
 * @access  Admin only
 */
router.post('/marcas/:marcaId/colecciones', authMiddleware, adminMiddleware, coleccionController.createColeccion);

/**
 * @route   PUT /api/catalogo/colecciones/:id
 * @desc    Actualizar colección
 * @access  Admin only
 */
router.put('/:id', authMiddleware, adminMiddleware, coleccionController.updateColeccion);

/**
 * @route   DELETE /api/catalogo/colecciones/:id
 * @desc    Eliminar colección
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, coleccionController.deleteColeccion);

module.exports = router;
