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
      descuento = 0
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
        precio_neto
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
      descuento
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
    if (precio_por_yarda !== undefined) {
      updateData.precio_por_yarda = precio_por_yarda
      // Recalcular precio_neto si cambia precio_por_yarda
      const descuentoValue = descuento !== undefined ? descuento : existing.descuento
      updateData.precio_neto = precio_por_yarda * (1 - descuentoValue)
    }
    if (descuento !== undefined) {
      updateData.descuento = descuento
      // Recalcular precio_neto si cambia descuento
      const precioValue = precio_por_yarda !== undefined ? precio_por_yarda : existing.precio_por_yarda
      updateData.precio_neto = precioValue * (1 - descuento)
    }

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
 * Crear múltiples telas (ADMIN only) - BATCH
 * @route POST /api/fabrics/batch
 */
exports.createFabricsBatch = async (req, res) => {
  try {
    const {
      id_coleccion,
      codigos,
      precio_por_yarda,
      descuento = 0
    } = req.body

    // Validaciones
    if (!id_coleccion) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field: id_coleccion'
      })
    }

    if (!codigos || !Array.isArray(codigos) || codigos.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'codigos must be a non-empty array'
      })
    }

    if (!precio_por_yarda) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field: precio_por_yarda'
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

    // Procesar cada código
    const results = []
    const errors = []

    for (const codigo of codigos) {
      const codigoUpper = codigo.trim().toUpperCase()

      if (!codigoUpper) {
        errors.push({
          codigo: codigo || '(empty)',
          message: 'Código vacío'
        })
        continue
      }

      try {
        // Verificar si ya existe una tela con este código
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

        const tela = await prisma.tela.create({
          data: {
            id_coleccion,
            codigo: codigoUpper,
            precio_por_yarda,
            descuento,
            precio_neto
          },
          include: {
            coleccion: {
              include: {
                marca: true
              }
            }
          }
        })

        results.push(tela)
      } catch (error) {
        errors.push({
          codigo: codigoUpper,
          message: error.message || 'Error al crear tela'
        })
      }
    }

    res.status(results.length > 0 ? 201 : 207).json({
      success: results.length > 0,
      created: results.length,
      total: codigos.length,
      data: results,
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
 * Actualizar múltiples telas (ADMIN only) - BATCH
 * @route PUT /api/fabrics/batch
 */
exports.updateFabricsBatch = async (req, res) => {
  try {
    const {
      ids,
      id_coleccion,
      precio_por_yarda,
      descuento
    } = req.body

    // Validaciones
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'ids must be a non-empty array'
      })
    }

    if (!id_coleccion && !precio_por_yarda && !descuento) {
      return res.status(400).json({
        success: false,
        message: 'At least one field to update must be provided (id_coleccion, precio_por_yarda, or descuento)'
      })
    }

    // Si se proporciona id_coleccion, verificar que existe
    if (id_coleccion) {
      const coleccion = await prisma.coleccion.findUnique({
        where: { id_coleccion }
      })

      if (!coleccion) {
        return res.status(400).json({
          success: false,
          message: 'Collection not found'
        })
      }
    }

    // Preparar datos de actualización
    const updateData = {}
    if (id_coleccion !== undefined) updateData.id_coleccion = id_coleccion

    // Procesar cada ID
    const results = []
    const errors = []

    for (const id of ids) {
      try {
        const idNum = parseInt(id)

        // Verificar que la tela existe
        const existing = await prisma.tela.findUnique({
          where: { id_tela: idNum }
        })

        if (!existing) {
          errors.push({
            id: id,
            message: 'Tela no encontrada'
          })
          continue
        }

        // Calcular updateData específico para esta tela
        const specificUpdateData = { ...updateData }

        if (precio_por_yarda !== undefined) {
          specificUpdateData.precio_por_yarda = precio_por_yarda
          const descuentoValue = descuento !== undefined ? descuento : existing.descuento
          specificUpdateData.precio_neto = precio_por_yarda * (1 - descuentoValue)
        }

        if (descuento !== undefined) {
          specificUpdateData.descuento = descuento
          if (precio_por_yarda === undefined) {
            const precioValue = existing.precio_por_yarda
            specificUpdateData.precio_neto = precioValue * (1 - descuento)
          }
        }

        const tela = await prisma.tela.update({
          where: { id_tela: idNum },
          data: specificUpdateData,
          include: {
            coleccion: {
              include: {
                marca: true
              }
            }
          }
        })

        results.push(tela)
      } catch (error) {
        errors.push({
          id: id,
          message: error.message || 'Error al actualizar tela'
        })
      }
    }

    res.json({
      success: results.length > 0,
      updated: results.length,
      total: ids.length,
      data: results,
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
 * Eliminar múltiples telas (ADMIN only) - BATCH
 * @route DELETE /api/fabrics/batch
 */
exports.deleteFabricsBatch = async (req, res) => {
  try {
    const { ids } = req.body

    // Validaciones
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'ids must be a non-empty array'
      })
    }

    // Procesar cada ID
    const deleted = []
    const errors = []

    for (const id of ids) {
      try {
        const idNum = parseInt(id)

        // Verificar que la tela existe
        const tela = await prisma.tela.findUnique({
          where: { id_tela: idNum }
        })

        if (!tela) {
          errors.push({
            id: id,
            message: 'Tela no encontrada'
          })
          continue
        }

        await prisma.tela.delete({
          where: { id_tela: idNum }
        })

        deleted.push({ id: idNum, codigo: tela.codigo })
      } catch (error) {
        errors.push({
          id: id,
          message: error.message || 'Error al eliminar tela'
        })
      }
    }

    res.json({
      success: deleted.length > 0,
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
