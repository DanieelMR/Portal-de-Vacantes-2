import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verificar_token } from '@/lib/auth'
import { enviar_notificacion_nueva_solicitud } from '@/lib/email'

export async function GET(request: NextRequest) {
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

    const tipo_usuario = payload.tipo_usuario
    const id_usuario = payload.id_usuario

    let solicitudes = []

    if (tipo_usuario === 'ALUMNO') {
      // Obtener el alumno
      const alumno = await prisma.alumno.findUnique({
        where: { id_usuario }
      })

      if (!alumno) {
        return NextResponse.json(
          { success: false, message: 'Alumno no encontrado' },
          { status: 404 }
        )
      }

      // Obtener solicitudes del alumno
      solicitudes = await prisma.solicitud.findMany({
        where: { id_alumno: alumno.id_alumno },
        include: {
          vacante: {
            include: {
              empresa: {
                select: {
                  nombre_empresa: true,
                  logo_url: true
                }
              }
            }
          }
        },
        orderBy: {
          fecha_solicitud: 'desc'
        }
      })
    } else if (tipo_usuario === 'EMPRESA') {
      // Obtener la empresa
      const empresa = await prisma.empresa.findUnique({
        where: { id_usuario }
      })

      if (!empresa) {
        return NextResponse.json(
          { success: false, message: 'Empresa no encontrada' },
          { status: 404 }
        )
      }

      // Obtener solicitudes para las vacantes de la empresa
      solicitudes = await prisma.solicitud.findMany({
        where: {
          vacante: {
            id_empresa: empresa.id_empresa
          }
        },
        include: {
          vacante: {
            select: {
              titulo: true,
              tipo_vacante: true
            }
          },
          alumno: {
            include: {
              usuario: {
                select: {
                  nombre_completo: true,
                  correo_electronico: true,
                  telefono: true
                }
              }
            }
          }
        },
        orderBy: [
          { estado_solicitud: 'asc' },
          { fecha_solicitud: 'desc' }
        ]
      })
    } else {
      // Administrador - ver todas las solicitudes
      solicitudes = await prisma.solicitud.findMany({
        include: {
          vacante: {
            include: {
              empresa: {
                select: {
                  nombre_empresa: true
                }
              }
            }
          },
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
        },
        orderBy: [
          { estado_solicitud: 'asc' },
          { fecha_solicitud: 'desc' }
        ]
      })
    }

    return NextResponse.json({
      success: true,
      solicitudes
    })

  } catch (error) {
    console.error('Error obteniendo solicitudes:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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

    // Solo alumnos pueden enviar solicitudes
    if (payload.tipo_usuario !== 'ALUMNO') {
      return NextResponse.json(
        { success: false, message: 'Solo los alumnos pueden enviar solicitudes' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { id_vacante, carta_presentacion, cv_personalizado_url } = body

    if (!id_vacante) {
      return NextResponse.json(
        { success: false, message: 'ID de vacante requerido' },
        { status: 400 }
      )
    }

    // Obtener datos del alumno
    const alumno = await prisma.alumno.findUnique({
      where: { id_usuario: payload.id_usuario },
      include: {
        usuario: true
      }
    })

    if (!alumno) {
      return NextResponse.json(
        { success: false, message: 'Alumno no encontrado' },
        { status: 404 }
      )
    }

    // Verificar que la vacante existe y está aprobada
    const vacante = await prisma.vacante.findUnique({
      where: { id_vacante },
      include: {
        empresa: {
          include: {
            usuario: true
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

    if (vacante.estado !== 'APROBADA') {
      return NextResponse.json(
        { success: false, message: 'La vacante no está disponible' },
        { status: 400 }
      )
    }

    // Verificar que la carrera del alumno esté en las carreras aplicables
    const carreras_aplicables = JSON.parse(vacante.carreras_aplicables)
    if (!carreras_aplicables.includes(alumno.carrera)) {
      return NextResponse.json(
        { success: false, message: 'Tu carrera no es compatible con esta vacante' },
        { status: 400 }
      )
    }

    // Verificar que no haya solicitado antes
    const solicitudExistente = await prisma.solicitud.findUnique({
      where: {
        id_vacante_id_alumno: {
          id_vacante,
          id_alumno: alumno.id_alumno
        }
      }
    })

    if (solicitudExistente) {
      return NextResponse.json(
        { success: false, message: 'Ya has solicitado esta vacante' },
        { status: 400 }
      )
    }

    // Verificar que hay vacantes disponibles
    if (vacante.vacantes_disponibles <= 0) {
      return NextResponse.json(
        { success: false, message: 'No hay vacantes disponibles' },
        { status: 400 }
      )
    }

    // Crear la solicitud
    const nuevaSolicitud = await prisma.solicitud.create({
      data: {
        id_vacante,
        id_usuario_solicitante: payload.id_usuario,
        id_alumno: alumno.id_alumno,
        carta_presentacion: carta_presentacion || null,
        cv_personalizado_url: cv_personalizado_url || null,
        estado_solicitud: 'PENDIENTE'
      }
    })

    // Notificar a la empresa
    await prisma.notificacion.create({
      data: {
        id_usuario: vacante.empresa.id_usuario,
        tipo_notificacion: 'NUEVA_SOLICITUD',
        titulo: 'Nueva solicitud recibida',
        mensaje: `${alumno.usuario.nombre_completo} ha solicitado la vacante: ${vacante.titulo}`,
        url_referencia: `/dashboard/solicitudes/${nuevaSolicitud.id_solicitud}`
      }
    })

    // Enviar correo a la empresa (sin bloquear)
    enviar_notificacion_nueva_solicitud(
      vacante.empresa.usuario.correo_electronico,
      vacante.titulo,
      alumno.usuario.nombre_completo
    ).catch(console.error)

    return NextResponse.json({
      success: true,
      message: 'Solicitud enviada exitosamente',
      solicitud: nuevaSolicitud
    })

  } catch (error) {
    console.error('Error creando solicitud:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
