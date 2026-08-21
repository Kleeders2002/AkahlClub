/**
 * 🏷️ MARCAS ROUTES - CATÁLOGO (AKAHL Atelier)
 * Rutas de gestión de marcas de tela
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const express = require('express');
const marcaController = require('../controllers/marcaController');
const { authMiddleware } = require('../../../middleware/auth');
const { adminMiddleware } = require('../../../middleware/admin');

const router = express.Router();

/**
 * @route   GET /api/catalogo/marcas
 * @desc    Obtener todas las marcas
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/', marcaController.getAllMarcas);

/**
 * @route   GET /api/catalogo/marcas/:id
 * @desc    Obtener una marca por ID con sus colecciones
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/:id', marcaController.getMarcaById);

/**
 * @route   POST /api/catalogo/marcas
 * @desc    Crear nueva marca
 * @access  Admin only
 */
router.post('/', authMiddleware, adminMiddleware, marcaController.createMarca);

/**
 * @route   PUT /api/catalogo/marcas/:id
 * @desc    Actualizar marca
 * @access  Admin only
 */
router.put('/:id', authMiddleware, adminMiddleware, marcaController.updateMarca);

/**
 * @route   DELETE /api/catalogo/marcas/:id
 * @desc    Eliminar marca
 * @access  Admin only
 */
router.delete('/:id', authMiddleware, adminMiddleware, marcaController.deleteMarca);

module.exports = router;
