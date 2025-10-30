import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verificar_contrasena, generar_token, sanitizar_entrada } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { correo_electronico, contrasena } = body

    // Validar campos requeridos
    if (!correo_electronico || !contrasena) {
      return NextResponse.json(
        { success: false, message: 'Correo y contraseña son requeridos' },
        { status: 400 }
      )
    }

    // Sanitizar entrada
    const correo_sanitizado = sanitizar_entrada(correo_electronico.toLowerCase())

    // Buscar usuario en la base de datos
    const usuario = await prisma.usuario.findUnique({
      where: { correo_electronico: correo_sanitizado },
      include: {
        alumno: true,
        empresa: true,
        administrador: true
      }
    })

    if (!usuario) {
      return NextResponse.json(
        { success: false, message: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Verificar si el usuario está activo
    if (!usuario.activo) {
      return NextResponse.json(
        { success: false, message: 'Tu cuenta ha sido desactivada. Contacta al administrador' },
        { status: 403 }
      )
    }

    // Verificar si el usuario está verificado
    if (!usuario.verificado) {
      return NextResponse.json(
        { success: false, message: 'Por favor verifica tu correo electrónico antes de iniciar sesión' },
        { status: 403 }
      )
    }

    // Verificar contraseña
    const contrasena_valida = await verificar_contrasena(contrasena, usuario.contrasena_hash)
    
    if (!contrasena_valida) {
      return NextResponse.json(
        { success: false, message: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Generar token de sesión
    const token = generar_token({
      id_usuario: usuario.id_usuario,
      correo: usuario.correo_electronico,
      tipo_usuario: usuario.tipo_usuario,
      nombre: usuario.nombre_completo
    })

    // Crear sesión en la base de datos
    const sesion = await prisma.sesion.create({
      data: {
        id_usuario: usuario.id_usuario,
        token_sesion: token,
        ip_address: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '',
        user_agent: request.headers.get('user-agent') || '',
        fecha_expiracion: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 días
      }
    })

    // Preparar datos del usuario para la respuesta
    let datos_adicionales = {}
    
    if (usuario.tipo_usuario === 'ALUMNO' && usuario.alumno) {
      datos_adicionales = {
        numero_control: usuario.alumno.numero_control,
        carrera: usuario.alumno.carrera,
        semestre: usuario.alumno.semestre
      }
    } else if (usuario.tipo_usuario === 'EMPRESA' && usuario.empresa) {
      datos_adicionales = {
        nombre_empresa: usuario.empresa.nombre_empresa,
        verificada: usuario.empresa.verificada
      }
    } else if (usuario.tipo_usuario === 'ADMINISTRADOR' && usuario.administrador) {
      datos_adicionales = {
        nivel_acceso: usuario.administrador.nivel_acceso,
        departamento: usuario.administrador.departamento
      }
    }

    // Establecer cookie de sesión
    const cookieStore = cookies()
    cookieStore.set('session_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 días
      path: '/'
    })

    return NextResponse.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: {
        usuario: {
          id_usuario: usuario.id_usuario,
          correo_electronico: usuario.correo_electronico,
          nombre_completo: usuario.nombre_completo,
          tipo_usuario: usuario.tipo_usuario,
          telefono: usuario.telefono,
          ...datos_adicionales
        },
        token
      }
    })

  } catch (error) {
    console.error('Error en login:', error)
    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
