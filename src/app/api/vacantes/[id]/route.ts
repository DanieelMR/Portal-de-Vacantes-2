import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verificar_token } from '@/lib/auth'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id_vacante = params.id

    // Obtener vacante con toda la información
    const vacante = await prisma.vacante.findUnique({
      where: { id_vacante },
      include: {
        empresa: true,
        usuario_publicador: {
          select: {
            nombre_completo: true,
            correo_electronico: true
          }
        },
        admin_aprobador: {
          include: {
            usuario: {
              select: {
                nombre_completo: true
              }
            }
          }
        },
        solicitudes: {
          include: {
            alumno: {
              include: {
                usuario: {
                  select: {
                    nombre_completo: true,
                    correo_electronico: true
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            solicitudes: true
          }
        }
      }
    })

    if (!vacante) {
      return NextResponse.json(
        { success: false, message: 'Vacante no encontrada' },
        { status: 404 }
      )
    }

    // Incrementar vistas
    await prisma.vacante.update({
      where: { id_vacante },
      data: {
        vistas: {
          increment: 1
        }
      }
    })

    return NextResponse.json({
      success: true,
      vacante
    })

  } catch (error) {
    console.error('Error obteniendo vacante:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'No autenticado' },
        { status: 401 }
      )
    }

    const payload = verificar_token(token)
    
    if (!payload) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      )
    }

    const id_vacante = params.id
    const body = await request.json()

    // Obtener la vacante actual
    const vacante = await prisma.vacante.findUnique({
      where: { id_vacante },
      include: {
        empresa: true
      }
    })

    if (!vacante) {
      return NextResponse.json(
        { success: false, message: 'Vacante no encontrada' },
        { status: 404 }
      )
    }

    // Verificar permisos
    if (payload.tipo_usuario === 'EMPRESA') {
      // La empresa solo puede editar sus propias vacantes
      const empresa = await prisma.empresa.findUnique({
        where: { id_usuario: payload.id_usuario }
      })

      if (!empresa || empresa.id_empresa !== vacante.id_empresa) {
        return NextResponse.json(
          { success: false, message: 'No tienes permisos para editar esta vacante' },
          { status: 403 }
        )
      }
    } else if (payload.tipo_usuario !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para editar vacantes' },
        { status: 403 }
      )
    }

    // Si es admin actualizando el estado
    if (body.estado && payload.tipo_usuario === 'ADMINISTRADOR') {
      // Obtener datos del admin
      const admin = await prisma.administrador.findUnique({
        where: { id_usuario: payload.id_usuario }
      })

      const vacanteActualizada = await prisma.vacante.update({
        where: { id_vacante },
        data: {
          estado: body.estado,
          id_admin_aprobador: admin?.id_administrador
        }
      })

      // Notificar a la empresa sobre el cambio de estado
      await prisma.notificacion.create({
        data: {
          id_usuario: vacante.id_usuario_publicador,
          tipo_notificacion: body.estado === 'APROBADA' ? 'VACANTE_APROBADA' : 'VACANTE_RECHAZADA',
          titulo: `Vacante ${body.estado.toLowerCase()}`,
          mensaje: `Tu vacante "${vacante.titulo}" ha sido ${body.estado.toLowerCase()}`,
          url_referencia: `/dashboard/vacantes/${id_vacante}`
        }
      })

      return NextResponse.json({
        success: true,
        message: `Vacante ${body.estado.toLowerCase()} exitosamente`,
        vacante: vacanteActualizada
      })
    }

    // Actualización general de la vacante (empresa editando su vacante)
    const dataToUpdate: any = {}
    
    const camposPermitidos = [
      'titulo', 'descripcion', 'requisitos', 'salario_min', 'salario_max',
      'ubicacion', 'modalidad', 'fecha_inicio', 'fecha_fin', 'vacantes_disponibles',
      'horario', 'beneficios', 'contacto_nombre', 'contacto_email', 'contacto_telefono'
    ]

    for (const campo of camposPermitidos) {
      if (body[campo] !== undefined) {
        if (campo === 'fecha_inicio' || campo === 'fecha_fin') {
          dataToUpdate[campo] = body[campo] ? new Date(body[campo]) : null
        } else if (campo === 'vacantes_disponibles') {
          dataToUpdate[campo] = parseInt(body[campo])
        } else {
          dataToUpdate[campo] = body[campo]
        }
      }
    }

    // Si se están editando campos importantes, cambiar estado a pendiente
    if (body.titulo || body.descripcion || body.requisitos) {
      dataToUpdate.estado = 'PENDIENTE'
    }

    const vacanteActualizada = await prisma.vacante.update({
      where: { id_vacante },
      data: dataToUpdate
    })

    return NextResponse.json({
      success: true,
      message: 'Vacante actualizada exitosamente',
      vacante: vacanteActualizada
    })

  } catch (error) {
    console.error('Error actualizando vacante:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'No autenticado' },
        { status: 401 }
      )
    }

    const payload = verificar_token(token)
    
    if (!payload) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      )
    }

    const id_vacante = params.id

    // Obtener la vacante
    const vacante = await prisma.vacante.findUnique({
      where: { id_vacante }
    })

    if (!vacante) {
      return NextResponse.json(
        { success: false, message: 'Vacante no encontrada' },
        { status: 404 }
      )
    }

    // Verificar permisos
    if (payload.tipo_usuario === 'EMPRESA') {
      const empresa = await prisma.empresa.findUnique({
        where: { id_usuario: payload.id_usuario }
      })

      if (!empresa || empresa.id_empresa !== vacante.id_empresa) {
        return NextResponse.json(
          { success: false, message: 'No tienes permisos para eliminar esta vacante' },
          { status: 403 }
        )
      }
    } else if (payload.tipo_usuario !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para eliminar vacantes' },
        { status: 403 }
      )
    }

    // Eliminar la vacante (las solicitudes se eliminan en cascada)
    await prisma.vacante.delete({
      where: { id_vacante }
    })

    return NextResponse.json({
      success: true,
      message: 'Vacante eliminada exitosamente'
    })

  } catch (error) {
    console.error('Error eliminando vacante:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
