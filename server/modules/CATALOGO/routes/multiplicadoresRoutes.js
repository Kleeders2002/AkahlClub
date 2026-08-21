/**
 * ✖️ MULTIPLICADORES ROUTES - CATÁLOGO (AKAHL Atelier)
 * Rutas de gestión de tipos de prenda (multiplicadores)
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const express = require('express');
const pricingController = require('../controllers/pricingController');
const { authMiddleware } = require('../../../middleware/auth');
const { adminMiddleware } = require('../../../middleware/admin');

const router = express.Router();

/**
 * @route   GET /api/catalogo/multiplicadores
 * @desc    Obtener todos los multiplicadores (tipos de prenda)
 * @access  Público (CATÁLOGO usa PIN local)
 */
router.get('/', pricingController.getMultiplicadores);

/**
 * @route   POST /api/catalogo/multiplicadores
 * @desc    Actualizar múltiples multiplicadores
 * @access  Admin only
 */
router.post('/', authMiddleware, adminMiddleware, pricingController.updateMultiplicadores);

module.exports = router;
