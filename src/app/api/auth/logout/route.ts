import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    // Obtener token de las cookies
    const token = request.cookies.get('session_token')?.value

    if (token) {
      // Marcar la sesión como inactiva en la base de datos
      await prisma.sesion.updateMany({
        where: {
          token_sesion: token,
          activa: true
        },
        data: {
          activa: false
        }
      })
    }

    // Limpiar cookie de sesión
    const cookieStore = cookies()
    cookieStore.delete('session_token')

    return NextResponse.json({
      success: true,
      message: 'Sesión cerrada exitosamente'
    })

  } catch (error) {
    console.error('Error cerrando sesión:', error)
    return NextResponse.json(
      { success: false, message: 'Error al cerrar sesión' },
      { status: 500 }
    )
  }
}
