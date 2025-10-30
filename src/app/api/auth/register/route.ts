import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { 
  hashear_contrasena, 
  validar_tipo_correo, 
  validar_contrasena,
  generar_codigo_verificacion,
  sanitizar_entrada,
  validar_numero_control,
  validar_rfc
} from '@/lib/auth'
import { enviar_correo_verificacion } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      correo_electronico,
      contrasena,
      nombre_completo,
      telefono,
      // Datos específicos de alumno
      numero_control,
      carrera,
      semestre,
      // Datos específicos de empresa
      nombre_empresa,
      rfc,
      giro_empresarial,
      direccion,
      ciudad,
      estado,
      codigo_postal
    } = body

    // Validar campos requeridos básicos
    if (!correo_electronico || !contrasena || !nombre_completo) {
      return NextResponse.json(
        { success: false, message: 'Faltan campos requeridos' },
        { status: 400 }
      )
    }

    // Sanitizar entradas
    const correo_sanitizado = sanitizar_entrada(correo_electronico.toLowerCase())
    const nombre_sanitizado = sanitizar_entrada(nombre_completo)

    // Validar tipo de correo
    const tipo_usuario = validar_tipo_correo(correo_sanitizado)
    
    if (!tipo_usuario) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Formato de correo inválido. Usa tu correo institucional para alumnos/admin o correo empresarial para empresas' 
        },
        { status: 400 }
      )
    }

    // Validar fortaleza de contraseña
    const validacion_contrasena = validar_contrasena(contrasena)
    if (!validacion_contrasena.valida) {
      return NextResponse.json(
        { success: false, message: validacion_contrasena.mensaje },
        { status: 400 }
      )
    }

    // Verificar si el usuario ya existe
    const usuario_existente = await prisma.usuario.findUnique({
      where: { correo_electronico: correo_sanitizado }
    })

    if (usuario_existente) {
      return NextResponse.json(
        { success: false, message: 'El correo electrónico ya está registrado' },
        { status: 409 }
      )
    }

    // Validaciones específicas por tipo de usuario
    if (tipo_usuario === 'ALUMNO') {
      if (!numero_control || !carrera || !semestre) {
        return NextResponse.json(
          { success: false, message: 'Datos de alumno incompletos' },
          { status: 400 }
        )
      }

      if (!validar_numero_control(numero_control)) {
        return NextResponse.json(
          { success: false, message: 'Número de control inválido' },
          { status: 400 }
        )
      }

      // Verificar que el número de control no esté duplicado
      const alumno_existente = await prisma.alumno.findUnique({
        where: { numero_control }
      })

      if (alumno_existente) {
        return NextResponse.json(
          { success: false, message: 'El número de control ya está registrado' },
          { status: 409 }
        )
      }
    }

    if (tipo_usuario === 'EMPRESA') {
      if (!nombre_empresa || !rfc || !giro_empresarial || !direccion || !ciudad || !estado || !codigo_postal) {
        return NextResponse.json(
          { success: false, message: 'Datos de empresa incompletos' },
          { status: 400 }
        )
      }

      if (!validar_rfc(rfc)) {
        return NextResponse.json(
          { success: false, message: 'RFC inválido' },
          { status: 400 }
        )
      }

      // Verificar que el RFC no esté duplicado
      const empresa_existente = await prisma.empresa.findUnique({
        where: { rfc: rfc.toUpperCase() }
      })

      if (empresa_existente) {
        return NextResponse.json(
          { success: false, message: 'El RFC ya está registrado' },
          { status: 409 }
        )
      }
    }

    // Hashear contraseña
    const contrasena_hash = await hashear_contrasena(contrasena)

    // Generar código de verificación
    const codigo_verificacion = generar_codigo_verificacion()

    // Crear usuario con transacción
    const nuevo_usuario = await prisma.$transaction(async (tx) => {
      // Crear usuario base
      const usuario = await tx.usuario.create({
        data: {
          correo_electronico: correo_sanitizado,
          contrasena_hash,
          nombre_completo: nombre_sanitizado,
          tipo_usuario,
          telefono: telefono || null,
          codigo_verificacion,
          verificado: false // Los usuarios deben verificar su correo
        }
      })

      // Crear registro específico según tipo de usuario
      if (tipo_usuario === 'ALUMNO') {
        await tx.alumno.create({
          data: {
            id_usuario: usuario.id_usuario,
            numero_control,
            carrera,
            semestre: parseInt(semestre)
          }
        })
      } else if (tipo_usuario === 'EMPRESA') {
        await tx.empresa.create({
          data: {
            id_usuario: usuario.id_usuario,
            nombre_empresa: sanitizar_entrada(nombre_empresa),
            rfc: rfc.toUpperCase(),
            giro_empresarial: sanitizar_entrada(giro_empresarial),
            direccion: sanitizar_entrada(direccion),
            ciudad: sanitizar_entrada(ciudad),
            estado: sanitizar_entrada(estado),
            codigo_postal: sanitizar_entrada(codigo_postal),
            verificada: false // Las empresas deben ser verificadas por admin
          }
        })
      } else if (tipo_usuario === 'ADMINISTRADOR') {
        // Los administradores solo pueden ser creados por otros administradores
        // Por ahora solo permitimos el registro si es el primer admin
        const admin_count = await tx.administrador.count()
        
        if (admin_count > 0) {
          throw new Error('Los administradores deben ser creados por otros administradores')
        }

        await tx.administrador.create({
          data: {
            id_usuario: usuario.id_usuario,
            nivel_acceso: 'SUPER_ADMIN', // El primer admin es super admin
            departamento: 'Dirección'
          }
        })
      }

      return usuario
    })

    // Enviar correo de verificación (comentado por ahora, se implementará después)
    try {
      // await enviar_correo_verificacion(correo_sanitizado, codigo_verificacion)
      console.log(`Código de verificación para ${correo_sanitizado}: ${codigo_verificacion}`)
    } catch (error) {
      console.error('Error enviando correo de verificación:', error)
    }

    return NextResponse.json({
      success: true,
      message: 'Registro exitoso. Por favor verifica tu correo electrónico',
      data: {
        id_usuario: nuevo_usuario.id_usuario,
        tipo_usuario: nuevo_usuario.tipo_usuario,
        // En desarrollo, incluir el código para pruebas
        ...(process.env.NODE_ENV === 'development' && { codigo_verificacion })
      }
    })

  } catch (error: any) {
    console.error('Error en registro:', error)
    
    if (error.message === 'Los administradores deben ser creados por otros administradores') {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 403 }
      )
    }

    return NextResponse.json(
      { success: false, message: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
