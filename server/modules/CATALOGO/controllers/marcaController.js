/**
 * 🏷️ MARCA CONTROLLER - CATÁLOGO (AKAHL ATELIER)
 * Lógica de negocio para marcas de tela
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const { prisma } = require('../../../config/database');

/**
 * Obtener todas las marcas
 * @route GET /api/catalogo/marcas
 */
exports.getAllMarcas = async (req, res) => {
  try {
    const marcas = await prisma.marca.findMany({
      orderBy: { nombre: 'asc' },
      include: {
        _count: {
          select: { colecciones: true }
        }
      }
    });

    res.json({
      success: true,
      count: marcas.length,
      data: marcas
    });
  } catch (error) {
    console.error('Error fetching marcas:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching marcas'
    });
  }
};

/**
 * Obtener una marca por ID
 * @route GET /api/catalogo/marcas/:id
 */
exports.getMarcaById = async (req, res) => {
  try {
    const { id } = req.params;

    const marca = await prisma.marca.findUnique({
      where: { id_marca: parseInt(id) },
      include: {
        colecciones: {
          include: {
            _count: {
              select: { telas: true }
            }
          }
        }
      }
    });

    if (!marca) {
      return res.status(404).json({
        success: false,
        message: 'Marca not found'
      });
    }

    res.json({
      success: true,
      data: marca
    });
  } catch (error) {
    console.error('Error fetching marca:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching marca'
    });
  }
};

/**
 * Crear nueva marca (ADMIN only)
 * @route POST /api/catalogo/marcas
 */
exports.createMarca = async (req, res) => {
  try {
    const { nombre } = req.body;

    // Validaciones
    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'nombre is required'
      });
    }

    if (nombre.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'nombre must be 100 characters or less'
      });
    }

    // Verificar si ya existe una marca con el mismo nombre
    const existing = await prisma.marca.findFirst({
      where: { nombre: nombre.trim() }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A marca with this name already exists'
      });
    }

    const marca = await prisma.marca.create({
      data: {
        nombre: nombre.trim()
      }
    });

    res.status(201).json({
      success: true,
      data: marca
    });
  } catch (error) {
    console.error('Error creating marca:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating marca'
    });
  }
};

/**
 * Actualizar marca (ADMIN only)
 * @route PUT /api/catalogo/marcas/:id
 */
exports.updateMarca = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre } = req.body;

    // Validaciones
    if (!nombre || nombre.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'nombre is required'
      });
    }

    if (nombre.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'nombre must be 100 characters or less'
      });
    }

    // Verificar que la marca existe
    const existing = await prisma.marca.findUnique({
      where: { id_marca: parseInt(id) }
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Marca not found'
      });
    }

    // Verificar si ya existe otra marca con el mismo nombre
    const duplicate = await prisma.marca.findFirst({
      where: {
        nombre: nombre.trim(),
        id_marca: { not: parseInt(id) }
      }
    });

    if (duplicate) {
      return res.status(400).json({
        success: false,
        message: 'A marca with this name already exists'
      });
    }

    const marca = await prisma.marca.update({
      where: { id_marca: parseInt(id) },
      data: {
        nombre: nombre.trim()
      }
    });

    res.json({
      success: true,
      data: marca
    });
  } catch (error) {
    console.error('Error updating marca:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating marca'
    });
  }
};

/**
 * Eliminar marca (ADMIN only)
 * @route DELETE /api/catalogo/marcas/:id
 */
exports.deleteMarca = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar que la marca existe
    const marca = await prisma.marca.findUnique({
      where: { id_marca: parseInt(id) },
      include: {
        _count: {
          select: { colecciones: true }
        }
      }
    });

    if (!marca) {
      return res.status(404).json({
        success: false,
        message: 'Marca not found'
      });
    }

    // Verificar que no tenga colecciones asociadas
    if (marca._count.colecciones > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete marca with existing colecciones'
      });
    }

    await prisma.marca.delete({
      where: { id_marca: parseInt(id) }
    });

    res.json({
      success: true,
      message: 'Marca deleted successfully'
    });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Marca not found'
      });
    }
    console.error('Error deleting marca:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting marca'
    });
  }
};
