import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verificar_token } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    // Obtener token de las cookies
    const token = request.cookies.get('session_token')?.value

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'No autenticado' },
        { status: 401 }
      )
    }

    // Verificar token
    const payload = verificar_token(token)
    
    if (!payload) {
      return NextResponse.json(
        { success: false, message: 'Token inválido' },
        { status: 401 }
      )
    }

    const tipo_usuario = payload.tipo_usuario
    const id_usuario = payload.id_usuario

    let estadisticas = {}

    if (tipo_usuario === 'ALUMNO') {
      // Obtener datos del alumno
      const alumno = await prisma.alumno.findUnique({
        where: { id_usuario }
      })

      if (!alumno) {
        return NextResponse.json({ success: false, message: 'Alumno no encontrado' }, { status: 404 })
      }

      // Estadísticas para alumno
      const [
        vacantes_activas,
        solicitudes_totales,
        solicitudes_pendientes,
        solicitudes_aprobadas,
        solicitudes_rechazadas,
        notificaciones_no_leidas
      ] = await Promise.all([
        // Vacantes activas para su carrera
        prisma.vacante.count({
          where: {
            estado: 'APROBADA',
            carreras_aplicables: {
              contains: alumno.carrera
            }
          }
        }),
        // Total de solicitudes del alumno
        prisma.solicitud.count({
          where: { id_alumno: alumno.id_alumno }
        }),
        // Solicitudes pendientes
        prisma.solicitud.count({
          where: {
            id_alumno: alumno.id_alumno,
            estado_solicitud: 'PENDIENTE'
          }
        }),
        // Solicitudes aprobadas
        prisma.solicitud.count({
          where: {
            id_alumno: alumno.id_alumno,
            estado_solicitud: 'APROBADA'
          }
        }),
        // Solicitudes rechazadas
        prisma.solicitud.count({
          where: {
            id_alumno: alumno.id_alumno,
            estado_solicitud: 'RECHAZADA'
          }
        }),
        // Notificaciones no leídas
        prisma.notificacion.count({
          where: {
            id_usuario,
            leida: false
          }
        })
      ])

      estadisticas = {
        vacantes_activas,
        solicitudes_totales,
        solicitudes_pendientes,
        solicitudes_aprobadas,
        solicitudes_rechazadas,
        nuevas_notificaciones: notificaciones_no_leidas
      }
    } else if (tipo_usuario === 'EMPRESA') {
      // Obtener datos de la empresa
      const empresa = await prisma.empresa.findUnique({
        where: { id_usuario }
      })

      if (!empresa) {
        return NextResponse.json({ success: false, message: 'Empresa no encontrada' }, { status: 404 })
      }

      // Estadísticas para empresa
      const [
        total_vacantes,
        vacantes_activas,
        vacantes_pendientes,
        solicitudes_totales,
        solicitudes_pendientes,
        solicitudes_aprobadas,
        notificaciones_no_leidas
      ] = await Promise.all([
        // Total de vacantes de la empresa
        prisma.vacante.count({
          where: { id_empresa: empresa.id_empresa }
        }),
        // Vacantes activas
        prisma.vacante.count({
          where: {
            id_empresa: empresa.id_empresa,
            estado: 'APROBADA'
          }
        }),
        // Vacantes pendientes de aprobación
        prisma.vacante.count({
          where: {
            id_empresa: empresa.id_empresa,
            estado: 'PENDIENTE'
          }
        }),
        // Total de solicitudes recibidas
        prisma.solicitud.count({
          where: {
            vacante: {
              id_empresa: empresa.id_empresa
            }
          }
        }),
        // Solicitudes pendientes de revisar
        prisma.solicitud.count({
          where: {
            vacante: {
              id_empresa: empresa.id_empresa
            },
            estado_solicitud: 'PENDIENTE'
          }
        }),
        // Solicitudes aprobadas
        prisma.solicitud.count({
          where: {
            vacante: {
              id_empresa: empresa.id_empresa
            },
            estado_solicitud: 'APROBADA'
          }
        }),
        // Notificaciones no leídas
        prisma.notificacion.count({
          where: {
            id_usuario,
            leida: false
          }
        })
      ])

      estadisticas = {
        total_vacantes,
        vacantes_activas,
        vacantes_pendientes,
        solicitudes_totales,
        solicitudes_pendientes,
        solicitudes_aprobadas,
        nuevas_notificaciones: notificaciones_no_leidas
      }
    } else if (tipo_usuario === 'ADMINISTRADOR') {
      // Estadísticas para administrador
      const [
        total_usuarios,
        total_alumnos,
        total_empresas,
        total_vacantes,
        vacantes_activas,
        vacantes_pendientes,
        solicitudes_pendientes,
        empresas_no_verificadas,
        notificaciones_no_leidas
      ] = await Promise.all([
        // Total de usuarios
        prisma.usuario.count(),
        // Total de alumnos
        prisma.alumno.count(),
        // Total de empresas
        prisma.empresa.count(),
        // Total de vacantes
        prisma.vacante.count(),
        // Vacantes activas
        prisma.vacante.count({
          where: { estado: 'APROBADA' }
        }),
        // Vacantes pendientes de aprobación
        prisma.vacante.count({
          where: { estado: 'PENDIENTE' }
        }),
        // Solicitudes pendientes en todo el sistema
        prisma.solicitud.count({
          where: { estado_solicitud: 'PENDIENTE' }
        }),
        // Empresas no verificadas
        prisma.empresa.count({
          where: { verificada: false }
        }),
        // Notificaciones no leídas del admin
        prisma.notificacion.count({
          where: {
            id_usuario,
            leida: false
          }
        })
      ])

      estadisticas = {
        total_usuarios,
        total_alumnos,
        total_empresas,
        total_vacantes,
        vacantes_activas,
        vacantes_pendientes,
        solicitudes_pendientes,
        empresas_no_verificadas,
        nuevas_notificaciones: notificaciones_no_leidas
      }
    }

    return NextResponse.json({
      success: true,
      ...estadisticas
    })

  } catch (error) {
    console.error('Error obteniendo estadísticas:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
