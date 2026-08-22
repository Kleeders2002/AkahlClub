/**
 * 🧵 FABRIC CONTROLLER - CATÁLOGO (AKAHL ATELIER)
 * Lógica de negocio para telas del sistema de cotización
 *
 * Este módulo es exclusivo del CATÁLOGO
 */

const { prisma } = require('../../../config/database');

/**
 * Obtener todas las telas
 * @route GET /api/fabrics
 */
exports.getAllFabrics = async (req, res) => {
  try {
    const telas = await prisma.tela.findMany({
      orderBy: { codigo: 'asc' },
      include: {
        coleccion: {
          include: {
            marca: true
          }
        }
      }
    })

    res.json({
      success: true,
      count: telas.length,
      data: telas
    })
  } catch (error) {
    console.error('Error fetching fabrics:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching fabrics'
    })
  }
}

/**
 * Buscar tela por código
 * @route GET /api/fabrics/code/:code
 */
exports.getFabricByCode = async (req, res) => {
  try {
    const { code } = req.params

    const tela = await prisma.tela.findFirst({
      where: { codigo: code.toUpperCase() },
      include: {
        coleccion: {
          include: {
            marca: true
          }
        }
      }
    })

    if (!tela) {
      return res.status(404).json({
        success: false,
        message: 'Fabric not found'
      })
    }

    res.json({
      success: true,
      data: tela
    })
  } catch (error) {
    console.error('Error fetching fabric by code:', error)
    res.status(500).json({
      success: false,
      message: 'Error fetching fabric'
    })
  }
}

/**
 * Buscar telas por texto
 * @route GET /api/fabrics/search?q=query
 */
exports.searchFabrics = async (req, res) => {
  try {
    const { q } = req.query

    if (!q) {
      return exports.getAllFabrics(req, res)
    }

    const searchTerm = `%${q}%`

    // Usamos $queryRaw para búsqueda tipo LIKE con múltiples campos
    const telas = await prisma.$queryRaw`
      SELECT
        t.*,
        c.nombre as "coleccion_nombre",
        m.nombre as "marca_nombre"
      FROM telas t
      LEFT JOIN colecciones c ON c.id_coleccion = t.id_coleccion
      LEFT JOIN marcas m ON m.id_marca = c.id_marca
      WHERE
        t.codigo ILIKE ${searchTerm}
        OR c.nombre ILIKE ${searchTerm}
        OR m.nombre ILIKE ${searchTerm}
      ORDER BY t.codigo ASC
    `

    res.json({
      success: true,
      count: telas.length,
      data: telas
    })
  } catch (error) {
    console.error('Error searching fabrics:', error)
    res.status(500).json({
      success: false,
      message: 'Error searching fabrics'
    })
  }
}

/**
 * Crear nueva tela (ADMIN only)
 * @route POST /api/fabrics
 */
exports.createFabric = async (req, res) => {
  try {
    const {
      id_coleccion,
      codigo,
      precio_por_yarda,
      descuento = 0,
      disponibilidad = true
    } = req.body

    // Validaciones
    if (!id_coleccion || !codigo || !precio_por_yarda) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: id_coleccion, codigo, precio_por_yarda'
      })
    }

    // Verificar que la colección existe
    const coleccion = await prisma.coleccion.findUnique({
      where: { id_coleccion }
    })

    if (!coleccion) {
      return res.status(400).json({
        success: false,
        message: 'Collection not found'
      })
    }

    // Calcular precio neto
    const precio_neto = precio_por_yarda * (1 - descuento)

    const tela = await prisma.tela.create({
      data: {
        id_coleccion,
        codigo: codigo.toUpperCase(),
        precio_por_yarda,
        descuento,
        precio_neto,
        disponibilidad
      },
      include: {
        coleccion: {
          include: {
            marca: true
          }
        }
      }
    })

    res.status(201).json({
      success: true,
      data: tela
    })
  } catch (error) {
    console.error('Error creating fabric:', error)
    res.status(500).json({
      success: false,
      message: 'Error creating fabric'
    })
  }
}

/**
 * Actualizar tela (ADMIN only)
 * @route PUT /api/fabrics/:id
 */
exports.updateFabric = async (req, res) => {
  try {
    const { id } = req.params

    const {
      id_coleccion,
      codigo,
      precio_por_yarda,
      descuento,
      disponibilidad
    } = req.body

    // Verificar que la tela existe
    const existing = await prisma.tela.findUnique({
      where: { id_tela: parseInt(id) }
    })

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Fabric not found'
      })
    }

    // Preparar datos de actualización (solo campos enviados)
    const updateData = {}
    if (id_coleccion !== undefined) updateData.id_coleccion = id_coleccion
    if (codigo !== undefined) updateData.codigo = codigo.toUpperCase()

    // Si se actualiza precio o descuento, recalcular precio_neto correctamente
    if (precio_por_yarda !== undefined || descuento !== undefined) {
      const finalPrecio = precio_por_yarda !== undefined ? precio_por_yarda : parseFloat(existing.precio_por_yarda)
      const finalDescuento = descuento !== undefined ? descuento : parseFloat(existing.descuento)

      updateData.precio_por_yarda = finalPrecio
      updateData.descuento = finalDescuento
      updateData.precio_neto = finalPrecio * (1 - finalDescuento)
    }
    if (disponibilidad !== undefined) updateData.disponibilidad = disponibilidad

    const tela = await prisma.tela.update({
      where: { id_tela: parseInt(id) },
      data: updateData,
      include: {
        coleccion: {
          include: {
            marca: true
          }
        }
      }
    })

    res.json({
      success: true,
      data: tela
    })
  } catch (error) {
    console.error('Error updating fabric:', error)
    res.status(500).json({
      success: false,
      message: 'Error updating fabric'
    })
  }
}

/**
 * Eliminar tela (ADMIN only)
 * @route DELETE /api/fabrics/:id
 */
exports.deleteFabric = async (req, res) => {
  try {
    // Verificar que no haya cotizaciones asociadas
    const cotizacionesCount = await prisma.cotizacion.count({
      where: { id_tela: parseInt(req.params.id) }
    })

    if (cotizacionesCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete fabric with existing quotations'
      })
    }

    await prisma.tela.delete({
      where: { id_tela: parseInt(req.params.id) }
    })

    res.json({
      success: true,
      message: 'Fabric deleted successfully'
    })
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Fabric not found'
      })
    }
    console.error('Error deleting fabric:', error)
    res.status(500).json({
      success: false,
      message: 'Error deleting fabric'
    })
  }
}

/**
 * Crear múltiples telas (BATCH) - ADMIN only
 * @route POST /api/fabrics/batch
 */
exports.createFabricsBatch = async (req, res) => {
  try {
    const { id_coleccion, codigos, precio_por_yarda, descuento = 0, disponibilidad = true } = req.body

    // Validaciones
    if (!id_coleccion || !codigos || !Array.isArray(codigos) || !precio_por_yarda) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: id_coleccion, codigos (array), precio_por_yarda'
      })
    }

    // Verificar que la colección existe
    const coleccion = await prisma.coleccion.findUnique({
      where: { id_coleccion }
    })

    if (!coleccion) {
      return res.status(400).json({
        success: false,
        message: 'Collection not found'
      })
    }

    const created = []
    const errors = []

    // Procesar cada código
    for (const codigo of codigos) {
      try {
        const codigoUpper = codigo.trim().toUpperCase()

        // Verificar si ya existe
        const existing = await prisma.tela.findFirst({
          where: { codigo: codigoUpper }
        })

        if (existing) {
          errors.push({
            codigo: codigoUpper,
            message: 'Ya existe una tela con este código'
          })
          continue
        }

        const precio_neto = precio_por_yarda * (1 - descuento)

        const tela = await prisma.tela.create({
          data: {
            id_coleccion,
            codigo: codigoUpper,
            precio_por_yarda,
            descuento,
            precio_neto,
            disponibilidad
          }
        })

        created.push(tela)
      } catch (err) {
        errors.push({
          codigo: codigo,
          message: err.message
        })
      }
    }

    res.status(201).json({
      success: true,
      created: created.length,
      total: codigos.length,
      data: created,
      errors
    })
  } catch (error) {
    console.error('Error creating fabrics batch:', error)
    res.status(500).json({
      success: false,
      message: 'Error creating fabrics batch'
    })
  }
}

/**
 * Actualizar múltiples telas (BATCH) - ADMIN only
 * @route PUT /api/fabrics/batch
 */
exports.updateFabricsBatch = async (req, res) => {
  try {
    const { ids, precio_por_yarda, descuento, disponibilidad } = req.body

    // Validaciones
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field: ids (array)'
      })
    }

    if (precio_por_yarda === undefined && descuento === undefined && disponibilidad === undefined) {
      return res.status(400).json({
        success: false,
        message: 'At least one field to update must be provided (precio_por_yarda, descuento or disponibilidad)'
      })
    }

    const updated = []
    const errors = []

    // Procesar cada ID
    for (const id of ids) {
      try {
        const existing = await prisma.tela.findUnique({
          where: { id_tela: parseInt(id) }
        })

        if (!existing) {
          errors.push({
            id,
            message: 'Tela not found'
          })
          continue
        }

        const updateData = {}

        // Usar los nuevos valores si se proporcionan, si no mantener los existentes
        const finalPrecio = precio_por_yarda !== undefined ? precio_por_yarda : parseFloat(existing.precio_por_yarda)
        const finalDescuento = descuento !== undefined ? descuento : parseFloat(existing.descuento)

        // Si se actualiza precio o descuento, recalcular precio_neto correctamente
        if (precio_por_yarda !== undefined || descuento !== undefined) {
          updateData.precio_por_yarda = finalPrecio
          updateData.descuento = finalDescuento
          updateData.precio_neto = finalPrecio * (1 - finalDescuento)
        }

        // Agregar disponibilidad si se proporciona
        if (disponibilidad !== undefined) {
          updateData.disponibilidad = disponibilidad
        }

        const tela = await prisma.tela.update({
          where: { id_tela: parseInt(id) },
          data: updateData
        })

        updated.push(tela)
      } catch (err) {
        errors.push({
          id,
          message: err.message
        })
      }
    }

    res.json({
      success: true,
      updated: updated.length,
      total: ids.length,
      data: updated,
      errors
    })
  } catch (error) {
    console.error('Error updating fabrics batch:', error)
    res.status(500).json({
      success: false,
      message: 'Error updating fabrics batch'
    })
  }
}

/**
 * Eliminar múltiples telas (BATCH) - ADMIN only
 * @route DELETE /api/fabrics/batch
 */
exports.deleteFabricsBatch = async (req, res) => {
  try {
    const { ids } = req.body

    // Validaciones
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field: ids (array)'
      })
    }

    const deleted = []
    const errors = []

    // Procesar cada ID
    for (const id of ids) {
      try {
        // Verificar cotizaciones asociadas
        const cotizacionesCount = await prisma.cotizacion.count({
          where: { id_tela: parseInt(id) }
        })

        if (cotizacionesCount > 0) {
          errors.push({
            id,
            message: 'Cannot delete fabric with existing quotations'
          })
          continue
        }

        const tela = await prisma.tela.findUnique({
          where: { id_tela: parseInt(id) },
          select: { id_tela: true, codigo: true }
        })

        if (!tela) {
          errors.push({
            id,
            message: 'Tela not found'
          })
          continue
        }

        await prisma.tela.delete({
          where: { id_tela: parseInt(id) }
        })

        deleted.push({ id: tela.id_tela, codigo: tela.codigo })
      } catch (err) {
        errors.push({
          id,
          message: err.message
        })
      }
    }

    res.json({
      success: true,
      deleted: deleted.length,
      total: ids.length,
      data: deleted,
      errors
    })
  } catch (error) {
    console.error('Error deleting fabrics batch:', error)
    res.status(500).json({
      success: false,
      message: 'Error deleting fabrics batch'
    })
  }
}
