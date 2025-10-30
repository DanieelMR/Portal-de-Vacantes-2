import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verificar_token } from '@/lib/auth'

// Rutas públicas que no requieren autenticación
const RUTAS_PUBLICAS = [
  '/',
  '/login',
  '/registro',
  '/recuperar-contrasena',
  '/verificar-correo',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/recuperar',
  '/api/auth/verificar'
]

// Rutas protegidas por rol
const RUTAS_POR_ROL = {
  ALUMNO: ['/dashboard', '/dashboard/vacantes', '/dashboard/solicitudes', '/dashboard/perfil'],
  EMPRESA: ['/dashboard', '/dashboard/vacantes', '/dashboard/publicar', '/dashboard/solicitudes', '/dashboard/perfil'],
  ADMINISTRADOR: ['/dashboard', '/dashboard/usuarios', '/dashboard/vacantes', '/dashboard/solicitudes', '/dashboard/reportes', '/dashboard/configuracion']
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Permitir acceso a archivos estáticos y rutas de Next.js
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/_') ||
    pathname.includes('.') ||
    pathname.startsWith('/favicon')
  ) {
    return NextResponse.next()
  }

  // Permitir acceso a rutas públicas
  const es_ruta_publica = RUTAS_PUBLICAS.some(ruta => 
    pathname === ruta || pathname.startsWith(`${ruta}/`)
  )
  
  if (es_ruta_publica) {
    return NextResponse.next()
  }

  // Verificar token de sesión
  const token = request.cookies.get('session_token')?.value
  
  if (!token) {
    // Redirigir a login si no hay token
    const url = request.nextUrl.clone()
    url.pathname = '/'
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
  }

  // Verificar validez del token
  const payload = verificar_token(token)
  
  if (!payload) {
    // Token inválido, limpiar cookie y redirigir
    const response = NextResponse.redirect(new URL('/', request.url))
    response.cookies.delete('session_token')
    return response
  }

  // Verificar permisos por rol
  const tipo_usuario = payload.tipo_usuario as keyof typeof RUTAS_POR_ROL
  const rutas_permitidas = RUTAS_POR_ROL[tipo_usuario] || []
  
  // Verificar si la ruta actual está permitida para el rol
  const tiene_acceso = rutas_permitidas.some(ruta => 
    pathname === ruta || pathname.startsWith(`${ruta}/`)
  )
  
  if (!tiene_acceso && pathname.startsWith('/dashboard')) {
    // Redirigir al dashboard principal si no tiene acceso a la ruta específica
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Agregar información del usuario a los headers para uso en las páginas
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-user-id', payload.id_usuario)
  requestHeaders.set('x-user-type', payload.tipo_usuario)
  requestHeaders.set('x-user-email', payload.correo)
  requestHeaders.set('x-user-name', payload.nombre)

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}
