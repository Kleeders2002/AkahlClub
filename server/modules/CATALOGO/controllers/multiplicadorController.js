/**
 * ✖️ MULTIPLICADOR CONTROLLER - CATÁLOGO (AKAHL ATELIER)
 * Lógica de negocio para multiplicadores (tipos de prenda)
 *
 * GET: Retorna tipos de prenda sin codigo ni timestamps
 * POST: Permite modificar los multiplicadores
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const { prisma } = require('../../../config/database');

/**
 * Obtener todos los multiplicadores (tipos de prenda)
 * @route GET /api/catalogo/multiplicadores
 *
 * Retorna TipoPrenda completa SIN:
 * - codigo
 * - createdAt
 * - updatedAt
 */
exports.getAllMultiplicadores = async (req, res) => {
  try {
    const tiposPrenda = await prisma.tipoPrenda.findMany({
      orderBy: { id_tipo_prenda: 'asc' },
      select: {
        id_tipo_prenda: true,
        nombre: true,
        yardas_requeridas: true,
        costo_manufactura: true,
        costo_envio: true,
        costo_forro: true,
        markup: true
      }
    });

    // Convertir Decimal a Number para JSON
    const multiplicadores = tiposPrenda.map(t => ({
      id: t.id_tipo_prenda,
      nombre: t.nombre,
      yardas_requeridas: parseFloat(t.yardas_requeridas),
      costo_manufactura: parseFloat(t.costo_manufactura),
      costo_envio: parseFloat(t.costo_envio),
      costo_forro: parseFloat(t.costo_forro),
      markup: parseFloat(t.markup)
    }));

    res.json({
      success: true,
      count: multiplicadores.length,
      data: multiplicadores
    });
  } catch (error) {
    console.error('Error fetching multiplicadores:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching multiplicadores'
    });
  }
};

/**
 * Actualizar multiplicadores (tipos de prenda)
 * @route POST /api/catalogo/multiplicadores
 *
 * Body: Array de tipos de prenda a actualizar
 * [{
 *   id_tipo_prenda: number,
 *   yardas_requeridas?: number,
 *   costo_manufactura?: number,
 *   costo_envio?: number,
 *   costo_forro?: number,
 *   markup?: number
 * }]
 */
exports.updateMultiplicadores = async (req, res) => {
  try {
    const { multiplicadores } = req.body;

    if (!multiplicadores || !Array.isArray(multiplicadores)) {
      return res.status(400).json({
        success: false,
        message: 'multiplicadores must be an array'
      });
    }

    if (multiplicadores.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'multiplicadores array cannot be empty'
      });
    }

    const resultados = [];
    const errors = [];

    for (const multip of multiplicadores) {
      const { id_tipo_prenda, yardas_requeridas, costo_manufactura, costo_envio, costo_forro, markup } = multip;

      if (!id_tipo_prenda) {
        errors.push({
          item: multip,
          message: 'id_tipo_prenda is required'
        });
        continue;
      }

      try {
        // Verificar que existe
        const exists = await prisma.tipoPrenda.findUnique({
          where: { id_tipo_prenda }
        });

        if (!exists) {
          errors.push({
            id: id_tipo_prenda,
            message: 'Tipo de prenda not found'
          });
          continue;
        }

        // Preparar datos de actualización
        const updateData = {};
        if (yardas_requeridas !== undefined) updateData.yardas_requeridas = yardas_requeridas;
        if (costo_manufactura !== undefined) updateData.costo_manufactura = costo_manufactura;
        if (costo_envio !== undefined) updateData.costo_envio = costo_envio;
        if (costo_forro !== undefined) updateData.costo_forro = costo_forro;
        if (markup !== undefined) updateData.markup = markup;

        const resultado = await prisma.tipoPrenda.update({
          where: { id_tipo_prenda },
          data: updateData,
          select: {
            id_tipo_prenda: true,
            nombre: true,
            yardas_requeridas: true,
            costo_manufactura: true,
            costo_envio: true,
            costo_forro: true,
            markup: true
          }
        });

        resultados.push({
          id: resultado.id_tipo_prenda,
          nombre: resultado.nombre,
          yardas_requeridas: parseFloat(resultado.yardas_requeridas),
          costo_manufactura: parseFloat(resultado.costo_manufactura),
          costo_envio: parseFloat(resultado.costo_envio),
          costo_forro: parseFloat(resultado.costo_forro),
          markup: parseFloat(resultado.markup)
        });
      } catch (error) {
        errors.push({
          id: id_tipo_prenda,
          message: error.message || 'Error updating tipo de prenda'
        });
      }
    }

    res.json({
      success: resultados.length > 0,
      updated: resultados.length,
      total: multiplicadores.length,
      data: resultados,
      errors
    });
  } catch (error) {
    console.error('Error updating multiplicadores:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating multiplicadores'
    });
  }
};
