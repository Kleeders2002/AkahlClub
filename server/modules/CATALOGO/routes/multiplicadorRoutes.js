/**
 * ✖️ MULTIPLICADORES ROUTES - CATÁLOGO (AKAHL ATELIER)
 * Rutas para gestión de multiplicadores (tipos de prenda)
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const express = require('express');
const multiplicadorController = require('../controllers/multiplicadorController');
const { authMiddleware } = require('../../../middleware/auth');
const { adminMiddleware } = require('../../../middleware/admin');

const router = express.Router();

/**
 * @route   GET /api/catalogo/multiplicadores
 * @desc    Obtener todos los multiplicadores (tipos de prenda)
 * @access  Público (CATÁLOGO usa PIN local)
 *
 * Retorna tipos de prenda SIN: codigo, createdAt, updatedAt
 */
router.get('/', multiplicadorController.getAllMultiplicadores);

/**
 * @route   POST /api/catalogo/multiplicadores
 * @desc    Actualizar multiplicadores (tipos de prenda)
 * @access  Admin only
 *
 * Body: {
 *   multiplicadores: [
 *     {
 *       id_tipo_prenda: number,
 *       yardas_requeridas?: number,
 *       costo_manufactura?: number,
 *       costo_envio?: number,
 *       costo_forro?: number,
 *       markup?: number
 *     }
 *   ]
 * }
 */
router.post('/', authMiddleware, adminMiddleware, multiplicadorController.updateMultiplicadores);

module.exports = router;
