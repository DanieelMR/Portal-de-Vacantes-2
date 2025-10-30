'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Briefcase, 
  Users, 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  XCircle,
  AlertCircle,
  GraduationCap,
  Building2,
  UserCog,
  LogOut,
  Bell,
  Settings,
  Home,
  Menu,
  X
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

// Tipos de datos
interface Usuario {
  id_usuario: string
  nombre_completo: string
  correo_electronico: string
  tipo_usuario: 'ALUMNO' | 'EMPRESA' | 'ADMINISTRADOR'
  telefono?: string
  // Datos específicos según rol
  numero_control?: string
  carrera?: string
  semestre?: number
  nombre_empresa?: string
  verificada?: boolean
  nivel_acceso?: string
  departamento?: string
}

interface Estadisticas {
  total_vacantes?: number
  vacantes_activas?: number
  solicitudes_pendientes?: number
  solicitudes_aprobadas?: number
  total_usuarios?: number
  nuevas_notificaciones?: number
}

export default function DashboardPage() {
  const router = useRouter()
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [estadisticas, setEstadisticas] = useState<Estadisticas>({})
  const [loading, setLoading] = useState(true)
  const [menuAbierto, setMenuAbierto] = useState(false)

  useEffect(() => {
    obtenerDatosUsuario()
    obtenerEstadisticas()
  }, [])

  const obtenerDatosUsuario = async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const data = await response.json()
        setUsuario(data.usuario)
      } else {
        router.push('/')
      }
    } catch (error) {
      console.error('Error obteniendo datos del usuario:', error)
      router.push('/')
    }
  }

  const obtenerEstadisticas = async () => {
    try {
      const response = await fetch('/api/dashboard/estadisticas')
      if (response.ok) {
        const data = await response.json()
        setEstadisticas(data)
      }
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error)
    } finally {
      setLoading(false)
    }
  }

  const cerrarSesion = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' })
      if (response.ok) {
        toast.success('Sesión cerrada exitosamente')
        router.push('/')
      }
    } catch (error) {
      console.error('Error cerrando sesión:', error)
      toast.error('Error al cerrar sesión')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  // Configuración del menú según el tipo de usuario
  const opcionesMenu = {
    ALUMNO: [
      { icon: Home, label: 'Inicio', href: '/dashboard' },
      { icon: Briefcase, label: 'Vacantes', href: '/dashboard/vacantes' },
      { icon: FileText, label: 'Mis Solicitudes', href: '/dashboard/solicitudes' },
      { icon: GraduationCap, label: 'Mi Perfil', href: '/dashboard/perfil' },
    ],
    EMPRESA: [
      { icon: Home, label: 'Inicio', href: '/dashboard' },
      { icon: Briefcase, label: 'Mis Vacantes', href: '/dashboard/vacantes' },
      { icon: FileText, label: 'Publicar Vacante', href: '/dashboard/publicar' },
      { icon: Users, label: 'Solicitudes', href: '/dashboard/solicitudes' },
      { icon: Building2, label: 'Mi Empresa', href: '/dashboard/perfil' },
    ],
    ADMINISTRADOR: [
      { icon: Home, label: 'Inicio', href: '/dashboard' },
      { icon: Users, label: 'Usuarios', href: '/dashboard/usuarios' },
      { icon: Briefcase, label: 'Vacantes', href: '/dashboard/vacantes' },
      { icon: FileText, label: 'Solicitudes', href: '/dashboard/solicitudes' },
      { icon: TrendingUp, label: 'Reportes', href: '/dashboard/reportes' },
      { icon: Settings, label: 'Configuración', href: '/dashboard/configuracion' },
    ],
  }

  const menuActual = usuario ? opcionesMenu[usuario.tipo_usuario] : []

  // Tarjetas de estadísticas según el rol
  const renderEstadisticas = () => {
    if (usuario?.tipo_usuario === 'ALUMNO') {
      return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vacantes Disponibles</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{estadisticas.vacantes_activas || 0}</div>
              <p className="text-xs text-muted-foreground">Para tu carrera</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Solicitudes Enviadas</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{estadisticas.solicitudes_pendientes || 0}</div>
              <p className="text-xs text-muted-foreground">En proceso</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aprobadas</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{estadisticas.solicitudes_aprobadas || 0}</div>
              <p className="text-xs text-muted-foreground">Solicitudes aceptadas</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Notificaciones</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{estadisticas.nuevas_notificaciones || 0}</div>
              <p className="text-xs text-muted-foreground">Sin leer</p>
            </CardContent>
          </Card>
        </div>
      )
    }

    if (usuario?.tipo_usuario === 'EMPRESA') {
      return (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vacantes Publicadas</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{estadisticas.total_vacantes || 0}</div>
              <p className="text-xs text-muted-foreground">Total publicadas</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vacantes Activas</CardTitle>
              <AlertCircle className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600">{estadisticas.vacantes_activas || 0}</div>
              <p className="text-xs text-muted-foreground">Recibiendo solicitudes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Solicitudes Nuevas</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{estadisticas.solicitudes_pendientes || 0}</div>
              <p className="text-xs text-muted-foreground">Por revisar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Estado Verificación</CardTitle>
              {usuario?.verificada ? 
                <CheckCircle className="h-4 w-4 text-green-600" /> :
                <Clock className="h-4 w-4 text-yellow-600" />
              }
            </CardHeader>
            <CardContent>
              <Badge variant={usuario?.verificada ? "success" : "warning"}>
                {usuario?.verificada ? "Verificada" : "Pendiente"}
              </Badge>
            </CardContent>
          </Card>
        </div>
      )
    }

    // Administrador
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Usuarios</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{estadisticas.total_usuarios || 0}</div>
            <p className="text-xs text-muted-foreground">Registrados en el sistema</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vacantes Activas</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{estadisticas.vacantes_activas || 0}</div>
            <p className="text-xs text-muted-foreground">En el portal</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Por Aprobar</CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{estadisticas.solicitudes_pendientes || 0}</div>
            <p className="text-xs text-muted-foreground">Vacantes y solicitudes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nivel de Acceso</CardTitle>
            <UserCog className="h-4 w-4 text-primary-600" />
          </CardHeader>
          <CardContent>
            <Badge variant="default">
              {usuario?.nivel_acceso || "ADMIN"}
            </Badge>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar para desktop */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col bg-white border-r">
          <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
            <div className="flex flex-shrink-0 items-center px-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold">ITC</span>
                </div>
                <span className="text-xl font-semibold">Portal Vacantes</span>
              </div>
            </div>
            
            <nav className="mt-8 flex-1 space-y-1 px-2">
              {menuActual.map((item) => (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className="group flex items-center px-2 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full"
                >
                  <item.icon className="mr-3 h-5 w-5 text-gray-600" />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
          
          <div className="flex flex-shrink-0 border-t p-4">
            <div className="flex items-center w-full">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{usuario?.nombre_completo}</p>
                <p className="text-xs text-gray-500">{usuario?.correo_electronico}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={cerrarSesion}
                className="ml-2"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      {/* Header móvil */}
      <div className="lg:hidden">
        <div className="bg-white shadow">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">ITC</span>
              </div>
              <span className="text-lg font-semibold">Portal Vacantes</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMenuAbierto(!menuAbierto)}
            >
              {menuAbierto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>
        
        {/* Menú móvil */}
        {menuAbierto && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white shadow-lg"
          >
            <nav className="px-2 py-3 space-y-1">
              {menuActual.map((item) => (
                <button
                  key={item.href}
                  onClick={() => {
                    router.push(item.href)
                    setMenuAbierto(false)
                  }}
                  className="group flex items-center px-2 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full"
                >
                  <item.icon className="mr-3 h-5 w-5 text-gray-600" />
                  {item.label}
                </button>
              ))}
              <button
                onClick={cerrarSesion}
                className="group flex items-center px-2 py-2 text-sm font-medium rounded-md hover:bg-gray-100 w-full text-red-600"
              >
                <LogOut className="mr-3 h-5 w-5" />
                Cerrar Sesión
              </button>
            </nav>
          </motion.div>
        )}
      </div>

      {/* Contenido principal */}
      <main className="lg:pl-64">
        <div className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900">
                ¡Bienvenido, {usuario?.nombre_completo}!
              </h1>
              <p className="mt-2 text-gray-600">
                {usuario?.tipo_usuario === 'ALUMNO' && `Estudiante de ${usuario.carrera} - ${usuario.semestre}° semestre`}
                {usuario?.tipo_usuario === 'EMPRESA' && usuario.nombre_empresa}
                {usuario?.tipo_usuario === 'ADMINISTRADOR' && `${usuario.nivel_acceso} - ${usuario.departamento || 'Administración'}`}
              </p>
            </div>

            {/* Estadísticas */}
            {renderEstadisticas()}

            {/* Acciones rápidas */}
            <div className="mt-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Acciones Rápidas</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {usuario?.tipo_usuario === 'ALUMNO' && (
                  <>
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/vacantes')}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Briefcase className="h-5 w-5" />
                          Explorar Vacantes
                        </CardTitle>
                        <CardDescription>
                          Descubre nuevas oportunidades para tu carrera
                        </CardDescription>
                      </CardHeader>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/solicitudes')}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="h-5 w-5" />
                          Ver Mis Solicitudes
                        </CardTitle>
                        <CardDescription>
                          Revisa el estado de tus aplicaciones
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </>
                )}
                
                {usuario?.tipo_usuario === 'EMPRESA' && (
                  <>
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/publicar')}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Briefcase className="h-5 w-5" />
                          Publicar Vacante
                        </CardTitle>
                        <CardDescription>
                          Crea una nueva oferta para estudiantes
                        </CardDescription>
                      </CardHeader>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/solicitudes')}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Revisar Candidatos
                        </CardTitle>
                        <CardDescription>
                          Gestiona las solicitudes recibidas
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </>
                )}
                
                {usuario?.tipo_usuario === 'ADMINISTRADOR' && (
                  <>
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/vacantes')}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <AlertCircle className="h-5 w-5" />
                          Aprobar Vacantes
                        </CardTitle>
                        <CardDescription>
                          Revisa y aprueba vacantes pendientes
                        </CardDescription>
                      </CardHeader>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/usuarios')}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Gestionar Usuarios
                        </CardTitle>
                        <CardDescription>
                          Administra cuentas y permisos
                        </CardDescription>
                      </CardHeader>
                    </Card>
                    
                    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => router.push('/dashboard/reportes')}>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <TrendingUp className="h-5 w-5" />
                          Ver Reportes
                        </CardTitle>
                        <CardDescription>
                          Analiza métricas y estadísticas
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
