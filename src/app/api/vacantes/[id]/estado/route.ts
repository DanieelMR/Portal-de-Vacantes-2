import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verificar_token } from '@/lib/auth'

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

    // Solo administradores pueden cambiar el estado
    if (payload.tipo_usuario !== 'ADMINISTRADOR') {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para cambiar el estado de vacantes' },
        { status: 403 }
      )
    }

    const id_vacante = params.id
    const body = await request.json()
    const { estado } = body

    // Validar estado
    const estados_validos = ['PENDIENTE', 'APROBADA', 'RECHAZADA', 'PAUSADA', 'FINALIZADA']
    if (!estado || !estados_validos.includes(estado)) {
      return NextResponse.json(
        { success: false, message: 'Estado inválido' },
        { status: 400 }
      )
    }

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

    // Obtener datos del administrador
    const admin = await prisma.administrador.findUnique({
      where: { id_usuario: payload.id_usuario }
    })

    // Actualizar el estado de la vacante
    const vacanteActualizada = await prisma.vacante.update({
      where: { id_vacante },
      data: {
        estado,
        id_admin_aprobador: admin?.id_administrador
      }
    })

    // Crear notificación para la empresa
    await prisma.notificacion.create({
      data: {
        id_usuario: vacante.id_usuario_publicador,
        tipo_notificacion: estado === 'APROBADA' ? 'VACANTE_APROBADA' : 
                          estado === 'RECHAZADA' ? 'VACANTE_RECHAZADA' : 
                          'MENSAJE_ADMIN',
        titulo: `Vacante ${estado.toLowerCase()}`,
        mensaje: `Tu vacante "${vacante.titulo}" ha sido ${estado.toLowerCase()} por el administrador`,
        url_referencia: `/dashboard/vacantes/${id_vacante}`
      }
    })

    // Si la vacante fue aprobada, notificar a los alumnos de las carreras aplicables
    if (estado === 'APROBADA') {
      const carreras = JSON.parse(vacante.carreras_aplicables)
      
      // Buscar alumnos de las carreras aplicables
      const alumnos = await prisma.alumno.findMany({
        where: {
          carrera: {
            in: carreras
          }
        },
        select: {
          id_usuario: true
        }
      })

      // Crear notificaciones para los alumnos (en lotes para mejor rendimiento)
      if (alumnos.length > 0) {
        const notificaciones = alumnos.map((alumno: any) => ({
          id_usuario: alumno.id_usuario,
          tipo_notificacion: 'NUEVA_VACANTE',
          titulo: 'Nueva vacante disponible',
          mensaje: `${vacante.empresa.nombre_empresa} ha publicado: ${vacante.titulo}`,
          url_referencia: `/dashboard/vacantes/${id_vacante}`
        }))

        await prisma.notificacion.createMany({
          data: notificaciones
        })
      }
    }

    return NextResponse.json({
      success: true,
      message: `Estado de la vacante actualizado a ${estado.toLowerCase()}`,
      vacante: vacanteActualizada
    })

  } catch (error) {
    console.error('Error actualizando estado de vacante:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
