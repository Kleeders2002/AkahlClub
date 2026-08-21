/**
 * 📚 COLECCION CONTROLLER - CATÁLOGO (AKAHL ATELIER)
 * Lógica de negocio para gestión de colecciones de tela
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const { prisma } = require('../../../config/database');

/**
 * Obtener todas las colecciones
 * @route GET /api/catalogo/colecciones
 */
exports.getAllColecciones = async (req, res) => {
  try {
    const colecciones = await prisma.coleccion.findMany({
      orderBy: { nombre: 'asc' },
      include: {
        marca: true,
        _count: {
          select: { telas: true }
        }
      }
    });

    res.json({
      success: true,
      count: colecciones.length,
      data: colecciones
    });
  } catch (error) {
    console.error('Error fetching colecciones:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching colecciones'
    });
  }
};

/**
 * Obtener colecciones de una marca específica
 * @route GET /api/catalogo/colecciones/marcas/:marcaId/colecciones
 */
exports.getColeccionesByMarca = async (req, res) => {
  try {
    const { marcaId } = req.params;

    // Obtener la marca para obtener su nombre
    const marca = await prisma.marca.findUnique({
      where: { id_marca: parseInt(marcaId) }
    });

    if (!marca) {
      return res.status(404).json({
        success: false,
        message: 'Marca not found'
      });
    }

    const colecciones = await prisma.coleccion.findMany({
      where: { id_marca: parseInt(marcaId) },
      orderBy: { nombre: 'asc' },
      include: {
        _count: {
          select: { telas: true }
        }
      }
    });

    res.json({
      success: true,
      marca: marca.nombre,
      count: colecciones.length,
      data: colecciones
    });
  } catch (error) {
    console.error('Error fetching colecciones by marca:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching colecciones'
    });
  }
};

/**
 * Obtener una colección por ID
 * @route GET /api/catalogo/colecciones/:id
 */
exports.getColeccionById = async (req, res) => {
  try {
    const { id } = req.params;

    const coleccion = await prisma.coleccion.findUnique({
      where: { id_coleccion: parseInt(id) },
      include: {
        marca: true,
        telas: {
          select: {
            id_tela: true,
            codigo: true,
            precio_por_yarda: true
          }
        }
      }
    });

    if (!coleccion) {
      return res.status(404).json({
        success: false,
        message: 'Coleccion not found'
      });
    }

    res.json({
      success: true,
      data: coleccion
    });
  } catch (error) {
    console.error('Error fetching coleccion by id:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching coleccion'
    });
  }
};

/**
 * Crear colección para una marca (ADMIN only)
 * @route POST /api/catalogo/colecciones/marcas/:marcaId/colecciones
 */
exports.createColeccion = async (req, res) => {
  try {
    const { marcaId } = req.params;
    const { nombre, descuento_default = 0 } = req.body;

    // Validaciones
    if (!nombre) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field: nombre'
      });
    }

    // Verificar que la marca existe
    const marca = await prisma.marca.findUnique({
      where: { id_marca: parseInt(marcaId) }
    });

    if (!marca) {
      return res.status(400).json({
        success: false,
        message: 'Marca not found'
      });
    }

    const coleccion = await prisma.coleccion.create({
      data: {
        id_marca: parseInt(marcaId),
        nombre: nombre.trim(),
        descuento_default
      },
      include: {
        marca: true
      }
    });

    res.status(201).json({
      success: true,
      data: coleccion
    });
  } catch (error) {
    console.error('Error creating coleccion:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating coleccion'
    });
  }
};

/**
 * Actualizar colección (ADMIN only)
 * @route PUT /api/catalogo/colecciones/:id
 */
exports.updateColeccion = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descuento_default } = req.body;

    // Verificar que la colección existe
    const existing = await prisma.coleccion.findUnique({
      where: { id_coleccion: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Coleccion not found'
      });
    }

    // Preparar datos de actualización (solo campos enviados)
    const updateData = {};
    if (nombre !== undefined) updateData.nombre = nombre.trim();
    if (descuento_default !== undefined) updateData.descuento_default = descuento_default;

    const coleccion = await prisma.coleccion.update({
      where: { id_coleccion: parseInt(id) },
      data: updateData,
      include: {
        marca: true
      }
    });

    res.json({
      success: true,
      data: coleccion
    });
  } catch (error) {
    console.error('Error updating coleccion:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating coleccion'
    });
  }
};

/**
 * Eliminar colección (ADMIN only)
 * @route DELETE /api/catalogo/colecciones/:id
 */
exports.deleteColeccion = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que no haya telas asociadas
    const telasCount = await prisma.tela.count({
      where: { id_coleccion: parseInt(id) }
    });

    if (telasCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete coleccion with existing telas'
      });
    }

    await prisma.coleccion.delete({
      where: { id_coleccion: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Coleccion deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Coleccion not found'
      });
    }
    console.error('Error deleting coleccion:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting coleccion'
    });
  }
};
