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

    // Obtener datos actualizados del usuario
    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario: payload.id_usuario },
      include: {
        alumno: true,
        empresa: true,
        administrador: true
      }
    })

    if (!usuario) {
      return NextResponse.json(
        { success: false, message: 'Usuario no encontrado' },
        { status: 404 }
      )
    }

    // Preparar respuesta según el tipo de usuario
    let datos_adicionales = {}
    
    if (usuario.tipo_usuario === 'ALUMNO' && usuario.alumno) {
      datos_adicionales = {
        numero_control: usuario.alumno.numero_control,
        carrera: usuario.alumno.carrera,
        semestre: usuario.alumno.semestre,
        promedio: usuario.alumno.promedio
      }
    } else if (usuario.tipo_usuario === 'EMPRESA' && usuario.empresa) {
      datos_adicionales = {
        nombre_empresa: usuario.empresa.nombre_empresa,
        rfc: usuario.empresa.rfc,
        giro_empresarial: usuario.empresa.giro_empresarial,
        verificada: usuario.empresa.verificada,
        ciudad: usuario.empresa.ciudad,
        estado: usuario.empresa.estado
      }
    } else if (usuario.tipo_usuario === 'ADMINISTRADOR' && usuario.administrador) {
      datos_adicionales = {
        nivel_acceso: usuario.administrador.nivel_acceso,
        departamento: usuario.administrador.departamento
      }
    }

    return NextResponse.json({
      success: true,
      usuario: {
        id_usuario: usuario.id_usuario,
        correo_electronico: usuario.correo_electronico,
        nombre_completo: usuario.nombre_completo,
        tipo_usuario: usuario.tipo_usuario,
        telefono: usuario.telefono,
        verificado: usuario.verificado,
        activo: usuario.activo,
        fecha_registro: usuario.fecha_registro,
        ...datos_adicionales
      }
    })

  } catch (error) {
    console.error('Error obteniendo datos del usuario:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
