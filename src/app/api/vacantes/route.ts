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

    let whereClause: any = {}

    // Filtrar vacantes según el tipo de usuario
    if (tipo_usuario === 'ALUMNO') {
      // Obtener la carrera del alumno
      const alumno = await prisma.alumno.findUnique({
        where: { id_usuario }
      })

      if (!alumno) {
        return NextResponse.json(
          { success: false, message: 'Alumno no encontrado' },
          { status: 404 }
        )
      }

      // Solo mostrar vacantes aprobadas que incluyan su carrera
      whereClause = {
        estado: 'APROBADA',
        carreras_aplicables: {
          contains: alumno.carrera
        }
      }
    } else if (tipo_usuario === 'EMPRESA') {
      // Obtener el id de la empresa
      const empresa = await prisma.empresa.findUnique({
        where: { id_usuario }
      })

      if (!empresa) {
        return NextResponse.json(
          { success: false, message: 'Empresa no encontrada' },
          { status: 404 }
        )
      }

      // Solo mostrar vacantes de su empresa
      whereClause = {
        id_empresa: empresa.id_empresa
      }
    }
    // Para ADMINISTRADOR, mostrar todas las vacantes (whereClause vacío)

    // Obtener vacantes con información de la empresa
    const vacantes = await prisma.vacante.findMany({
      where: whereClause,
      include: {
        empresa: {
          select: {
            id_empresa: true,
            nombre_empresa: true,
            logo_url: true,
            verificada: true,
            ciudad: true,
            estado: true
          }
        },
        _count: {
          select: {
            solicitudes: true
          }
        }
      },
      orderBy: [
        { estado: 'asc' },
        { fecha_publicacion: 'desc' }
      ]
    })

    // Incrementar vistas si es alumno viendo las vacantes
    if (tipo_usuario === 'ALUMNO') {
      // Incrementar vistas de forma asíncrona sin bloquear la respuesta
      const ids_vacantes = vacantes.map((v: any) => v.id_vacante)
      prisma.vacante.updateMany({
        where: {
          id_vacante: {
            in: ids_vacantes
          }
        },
        data: {
          vistas: {
            increment: 1
          }
        }
      }).catch(console.error) // No bloquear si hay error
    }

    return NextResponse.json({
      success: true,
      vacantes
    })

  } catch (error) {
    console.error('Error obteniendo vacantes:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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

    // Solo empresas pueden publicar vacantes
    if (payload.tipo_usuario !== 'EMPRESA') {
      return NextResponse.json(
        { success: false, message: 'No tienes permisos para publicar vacantes' },
        { status: 403 }
      )
    }

    // Obtener datos de la empresa
    const empresa = await prisma.empresa.findUnique({
      where: { id_usuario: payload.id_usuario }
    })

    if (!empresa) {
      return NextResponse.json(
        { success: false, message: 'Empresa no encontrada' },
        { status: 404 }
      )
    }

    // Verificar que la empresa esté verificada
    if (!empresa.verificada) {
      return NextResponse.json(
        { success: false, message: 'Tu empresa debe estar verificada para publicar vacantes' },
        { status: 403 }
      )
    }

    // Obtener datos del body
    const body = await request.json()
    const {
      titulo,
      descripcion,
      tipo_vacante,
      carreras_aplicables,
      requisitos,
      salario_min,
      salario_max,
      ubicacion,
      modalidad,
      fecha_inicio,
      fecha_fin,
      vacantes_disponibles,
      horario,
      beneficios,
      contacto_nombre,
      contacto_email,
      contacto_telefono
    } = body

    // Validar campos requeridos
    if (!titulo || !descripcion || !tipo_vacante || !carreras_aplicables || 
        !requisitos || !ubicacion || !modalidad || !vacantes_disponibles ||
        !contacto_nombre || !contacto_email) {
      return NextResponse.json(
        { success: false, message: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    // Crear vacante
    const nuevaVacante = await prisma.vacante.create({
      data: {
        id_usuario_publicador: payload.id_usuario,
        id_empresa: empresa.id_empresa,
        titulo,
        descripcion,
        tipo_vacante,
        carreras_aplicables: JSON.stringify(carreras_aplicables),
        requisitos,
        salario_min: salario_min || null,
        salario_max: salario_max || null,
        ubicacion,
        modalidad,
        fecha_inicio: fecha_inicio ? new Date(fecha_inicio) : null,
        fecha_fin: fecha_fin ? new Date(fecha_fin) : null,
        estado: 'PENDIENTE', // Las vacantes inician pendientes de aprobación
        vacantes_disponibles: parseInt(vacantes_disponibles),
        horario: horario || null,
        beneficios: beneficios || null,
        contacto_nombre,
        contacto_email,
        contacto_telefono: contacto_telefono || null
      }
    })

    // Notificar a los administradores
    const administradores = await prisma.administrador.findMany({
      include: {
        usuario: true
      }
    })

    // Crear notificaciones para los administradores
    for (const admin of administradores) {
      await prisma.notificacion.create({
        data: {
          id_usuario: admin.id_usuario,
          tipo_notificacion: 'NUEVA_VACANTE',
          titulo: 'Nueva vacante pendiente de aprobación',
          mensaje: `${empresa.nombre_empresa} ha publicado: ${titulo}`,
          url_referencia: `/dashboard/vacantes/${nuevaVacante.id_vacante}`
        }
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Vacante creada exitosamente. Está pendiente de aprobación.',
      vacante: nuevaVacante
    })

  } catch (error) {
    console.error('Error creando vacante:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
