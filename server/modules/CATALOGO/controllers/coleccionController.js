/**
 * 📚 COLECCION CONTROLLER - CATÁLOGO (AKAHL ATELIER)
 * Lógica de negocio para colecciones de tela
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const { prisma } = require('../../../config/database');

/**
 * Obtener todas las colecciones con sus marcas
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
 * @route GET /api/catalogo/marcas/:marcaId/colecciones
 */
exports.getColeccionesByMarca = async (req, res) => {
  try {
    const { marcaId } = req.params;

    // Verificar que la marca existe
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
          orderBy: { codigo: 'asc' }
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
    console.error('Error fetching coleccion:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching coleccion'
    });
  }
};

/**
 * Crear nueva colección (ADMIN only)
 * @route POST /api/catalogo/marcas/:marcaId/colecciones
 */
exports.createColeccion = async (req, res) => {
  try {
    const { marcaId } = req.params;
    const { nombre, descuento_default = 0 } = req.body;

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

    // Validar descuento_default
    const descuento = parseFloat(descuento_default);
    if (isNaN(descuento) || descuento < 0 || descuento > 1) {
      return res.status(400).json({
        success: false,
        message: 'descuento_default must be between 0 and 1'
      });
    }

    // Verificar que la marca existe
    const marca = await prisma.marca.findUnique({
      where: { id_marca: parseInt(marcaId) }
    });

    if (!marca) {
      return res.status(404).json({
        success: false,
        message: 'Marca not found'
      });
    }

    // Verificar si ya existe una colección con el mismo nombre para esta marca
    const existing = await prisma.coleccion.findFirst({
      where: {
        id_marca: parseInt(marcaId),
        nombre: nombre.trim().toUpperCase()
      }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A coleccion with this name already exists for this marca'
      });
    }

    const coleccion = await prisma.coleccion.create({
      data: {
        id_marca: parseInt(marcaId),
        nombre: nombre.trim().toUpperCase(),
        descuento_default: descuento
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
    const { nombre, descuento_default, id_marca } = req.body;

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

    // Preparar datos de actualización
    const updateData = {};

    if (nombre !== undefined) {
      if (nombre.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'nombre cannot be empty'
        });
      }
      if (nombre.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'nombre must be 100 characters or less'
        });
      }
      updateData.nombre = nombre.trim().toUpperCase();
    }

    if (descuento_default !== undefined) {
      const descuento = parseFloat(descuento_default);
      if (isNaN(descuento) || descuento < 0 || descuento > 1) {
        return res.status(400).json({
          success: false,
          message: 'descuento_default must be between 0 and 1'
        });
      }
      updateData.descuento_default = descuento;
    }

    if (id_marca !== undefined) {
      // Verificar que la nueva marca existe
      const marca = await prisma.marca.findUnique({
        where: { id_marca: parseInt(id_marca) }
      });

      if (!marca) {
        return res.status(404).json({
          success: false,
          message: 'Marca not found'
        });
      }
      updateData.id_marca = parseInt(id_marca);
    }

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

    // Verificar que la colección existe
    const coleccion = await prisma.coleccion.findUnique({
      where: { id_coleccion: parseInt(id) },
      include: {
        _count: {
          select: { telas: true }
        }
      }
    });

    if (!coleccion) {
      return res.status(404).json({
        success: false,
        message: 'Coleccion not found'
      });
    }

    // Verificar que no tenga telas asociadas
    if (coleccion._count.telas > 0) {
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
