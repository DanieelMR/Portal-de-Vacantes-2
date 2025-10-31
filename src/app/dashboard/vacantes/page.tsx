'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Search, 
  Filter, 
  MapPin, 
  Calendar,
  DollarSign,
  Clock,
  Building2,
  Users,
  Briefcase,
  ChevronRight,
  Eye,
  Send,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { 
  CARRERAS, 
  TIPOS_VACANTE, 
  MODALIDADES, 
  ESTADOS_VACANTE,
  COLOR_ESTADO,
  formatear_fecha,
  formatear_moneda
} from '@/lib/utils'

interface Vacante {
  id_vacante: string
  titulo: string
  descripcion: string
  tipo_vacante: string
  carreras_aplicables: string
  requisitos: string
  salario_min: number | null
  salario_max: number | null
  ubicacion: string
  modalidad: string
  fecha_inicio: string | null
  fecha_fin: string | null
  fecha_publicacion: string
  estado: string
  vacantes_disponibles: number
  horario: string | null
  beneficios: string | null
  contacto_nombre: string
  contacto_email: string
  contacto_telefono: string | null
  vistas: number
  empresa?: {
    id_empresa: string
    nombre_empresa: string
    logo_url: string | null
    verificada: boolean
  }
  _count?: {
    solicitudes: number
  }
}

interface Usuario {
  tipo_usuario: 'ALUMNO' | 'EMPRESA' | 'ADMINISTRADOR'
  carrera?: string
  empresa?: {
    id_empresa: string
  }
}

export default function VacantesPage() {
  const router = useRouter()
  const [vacantes, setVacantes] = useState<Vacante[]>([])
  const [vacantesFiltradas, setVacantesFiltradas] = useState<Vacante[]>([])
  const [loading, setLoading] = useState(true)
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [filtros, setFiltros] = useState({
    tipo_vacante: '',
    carrera: '',
    modalidad: '',
    estado: ''
  })
  const [mostrarFiltros, setMostrarFiltros] = useState(false)

  useEffect(() => {
    obtenerDatosUsuario()
    obtenerVacantes()
  }, [])

  useEffect(() => {
    aplicarFiltros()
  }, [busqueda, filtros, vacantes])

  const obtenerDatosUsuario = async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const data = await response.json()
        setUsuario(data.usuario)
      }
    } catch (error) {
      console.error('Error obteniendo datos del usuario:', error)
    }
  }

  const obtenerVacantes = async () => {
    try {
      const response = await fetch('/api/vacantes')
      if (response.ok) {
        const data = await response.json()
        setVacantes(data.vacantes)
        setVacantesFiltradas(data.vacantes)
      }
    } catch (error) {
      console.error('Error obteniendo vacantes:', error)
      toast.error('Error al cargar las vacantes')
    } finally {
      setLoading(false)
    }
  }

  const aplicarFiltros = () => {
    let filtradas = [...vacantes]

    // Búsqueda por texto
    if (busqueda) {
      filtradas = filtradas.filter(v => 
        v.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
        v.descripcion.toLowerCase().includes(busqueda.toLowerCase()) ||
        v.empresa?.nombre_empresa.toLowerCase().includes(busqueda.toLowerCase())
      )
    }

    // Filtro por tipo de vacante
    if (filtros.tipo_vacante) {
      filtradas = filtradas.filter(v => v.tipo_vacante === filtros.tipo_vacante)
    }

    // Filtro por carrera
    if (filtros.carrera) {
      filtradas = filtradas.filter(v => {
        const carreras = JSON.parse(v.carreras_aplicables)
        return carreras.includes(filtros.carrera)
      })
    }

    // Filtro por modalidad
    if (filtros.modalidad) {
      filtradas = filtradas.filter(v => v.modalidad === filtros.modalidad)
    }

    // Filtro por estado (solo para admin/empresa)
    if (filtros.estado && usuario?.tipo_usuario !== 'ALUMNO') {
      filtradas = filtradas.filter(v => v.estado === filtros.estado)
    }

    // Para alumnos, solo mostrar vacantes aprobadas de su carrera
    if (usuario?.tipo_usuario === 'ALUMNO') {
      filtradas = filtradas.filter(v => {
        const carreras = JSON.parse(v.carreras_aplicables)
        return v.estado === 'APROBADA' && carreras.includes(usuario.carrera)
      })
    }

    // Para empresas, solo mostrar sus propias vacantes
    if (usuario?.tipo_usuario === 'EMPRESA') {
      filtradas = filtradas.filter(v => v.empresa?.id_empresa === usuario.empresa?.id_empresa)
    }

    setVacantesFiltradas(filtradas)
  }

  const handleSolicitarVacante = async (id_vacante: string) => {
    try {
      const response = await fetch('/api/solicitudes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_vacante })
      })

      if (response.ok) {
        toast.success('Solicitud enviada exitosamente')
        obtenerVacantes() // Recargar para actualizar contador
      } else {
        const data = await response.json()
        toast.error(data.message || 'Error al enviar solicitud')
      }
    } catch (error) {
      console.error('Error enviando solicitud:', error)
      toast.error('Error al enviar la solicitud')
    }
  }

  const handleCambiarEstadoVacante = async (id_vacante: string, nuevo_estado: string) => {
    try {
      const response = await fetch(`/api/vacantes/${id_vacante}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevo_estado })
      })

      if (response.ok) {
        toast.success(`Vacante ${nuevo_estado.toLowerCase()}`)
        obtenerVacantes()
      } else {
        toast.error('Error al actualizar el estado')
      }
    } catch (error) {
      console.error('Error cambiando estado:', error)
      toast.error('Error al actualizar el estado')
    }
  }

  const handleEliminarVacante = async (id_vacante: string) => {
    if (!confirm('¿Estás seguro de eliminar esta vacante?')) return

    try {
      const response = await fetch(`/api/vacantes/${id_vacante}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        toast.success('Vacante eliminada')
        obtenerVacantes()
      } else {
        toast.error('Error al eliminar la vacante')
      }
    } catch (error) {
      console.error('Error eliminando vacante:', error)
      toast.error('Error al eliminar la vacante')
    }
  }

  const renderAccionesVacante = (vacante: Vacante) => {
    if (usuario?.tipo_usuario === 'ALUMNO') {
      return (
        <div className="flex gap-2">
          <Button
            variant="default"
            size="sm"
            onClick={() => router.push(`/dashboard/vacantes/${vacante.id_vacante}`)}
          >
            <Eye className="h-4 w-4 mr-1" />
            Ver Detalles
          </Button>
          <Button
            variant="gradient"
            size="sm"
            onClick={() => handleSolicitarVacante(vacante.id_vacante)}
          >
            <Send className="h-4 w-4 mr-1" />
            Solicitar
          </Button>
        </div>
      )
    }

    if (usuario?.tipo_usuario === 'EMPRESA') {
      return (
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`/dashboard/vacantes/${vacante.id_vacante}/editar`)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleEliminarVacante(vacante.id_vacante)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      )
    }

    // Administrador
    if (vacante.estado === 'PENDIENTE') {
      return (
        <div className="flex gap-2">
          <Button
            variant="default"
            size="sm"
            className="bg-green-600 hover:bg-green-700"
            onClick={() => handleCambiarEstadoVacante(vacante.id_vacante, 'APROBADA')}
          >
            <CheckCircle className="h-4 w-4 mr-1" />
            Aprobar
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleCambiarEstadoVacante(vacante.id_vacante, 'RECHAZADA')}
          >
            <XCircle className="h-4 w-4 mr-1" />
            Rechazar
          </Button>
        </div>
      )
    }

    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => router.push(`/dashboard/vacantes/${vacante.id_vacante}`)}
      >
        <Eye className="h-4 w-4 mr-1" />
        Ver Detalles
      </Button>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando vacantes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {usuario?.tipo_usuario === 'ALUMNO' && 'Vacantes Disponibles'}
            {usuario?.tipo_usuario === 'EMPRESA' && 'Mis Vacantes Publicadas'}
            {usuario?.tipo_usuario === 'ADMINISTRADOR' && 'Gestión de Vacantes'}
          </h1>
          <p className="text-gray-600">
            {usuario?.tipo_usuario === 'ALUMNO' && `Encuentra oportunidades para ${CARRERAS[usuario.carrera as keyof typeof CARRERAS]}`}
            {usuario?.tipo_usuario === 'EMPRESA' && 'Administra y gestiona tus ofertas publicadas'}
            {usuario?.tipo_usuario === 'ADMINISTRADOR' && 'Revisa y aprueba vacantes del sistema'}
          </p>
        </div>

        {/* Barra de búsqueda y filtros */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Buscar por título, descripción o empresa..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Button
              variant="outline"
              onClick={() => setMostrarFiltros(!mostrarFiltros)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>

            {usuario?.tipo_usuario === 'EMPRESA' && (
              <Button
                variant="gradient"
                onClick={() => router.push('/dashboard/publicar')}
              >
                <Briefcase className="h-4 w-4 mr-2" />
                Nueva Vacante
              </Button>
            )}
          </div>

          {/* Panel de filtros expandible */}
          {mostrarFiltros && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t grid grid-cols-1 md:grid-cols-4 gap-4"
            >
              <div>
                <Label>Tipo de Vacante</Label>
                <select
                  className="w-full mt-1 rounded-md border-gray-300"
                  value={filtros.tipo_vacante}
                  onChange={(e) => setFiltros({...filtros, tipo_vacante: e.target.value})}
                >
                  <option value="">Todos</option>
                  {Object.entries(TIPOS_VACANTE).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>

              {usuario?.tipo_usuario !== 'ALUMNO' && (
                <div>
                  <Label>Carrera</Label>
                  <select
                    className="w-full mt-1 rounded-md border-gray-300"
                    value={filtros.carrera}
                    onChange={(e) => setFiltros({...filtros, carrera: e.target.value})}
                  >
                    <option value="">Todas</option>
                    {Object.entries(CARRERAS).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <Label>Modalidad</Label>
                <select
                  className="w-full mt-1 rounded-md border-gray-300"
                  value={filtros.modalidad}
                  onChange={(e) => setFiltros({...filtros, modalidad: e.target.value})}
                >
                  <option value="">Todas</option>
                  {Object.entries(MODALIDADES).map(([key, value]) => (
                    <option key={key} value={key}>{value}</option>
                  ))}
                </select>
              </div>

              {usuario?.tipo_usuario !== 'ALUMNO' && (
                <div>
                  <Label>Estado</Label>
                  <select
                    className="w-full mt-1 rounded-md border-gray-300"
                    value={filtros.estado}
                    onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                  >
                    <option value="">Todos</option>
                    {Object.entries(ESTADOS_VACANTE).map(([key, value]) => (
                      <option key={key} value={key}>{value}</option>
                    ))}
                  </select>
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Contador de resultados */}
        <div className="mb-4 text-sm text-gray-600">
          Mostrando {vacantesFiltradas.length} de {vacantes.length} vacantes
        </div>

        {/* Grid de vacantes */}
        {vacantesFiltradas.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No se encontraron vacantes con los filtros aplicados</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {vacantesFiltradas.map((vacante: Vacante) => (
              <motion.div
                key={vacante.id_vacante}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="hover:shadow-lg transition-shadow h-full flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <Badge variant={vacante.tipo_vacante === 'EMPLEO' ? 'default' : 'secondary'}>
                        {TIPOS_VACANTE[vacante.tipo_vacante as keyof typeof TIPOS_VACANTE]}
                      </Badge>
                      {usuario?.tipo_usuario !== 'ALUMNO' && (
                        <Badge className={COLOR_ESTADO[vacante.estado as keyof typeof COLOR_ESTADO]}>
                          {ESTADOS_VACANTE[vacante.estado as keyof typeof ESTADOS_VACANTE]}
                        </Badge>
                      )}
                    </div>
                    
                    <CardTitle className="text-lg">{vacante.titulo}</CardTitle>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Building2 className="h-4 w-4" />
                      <span>{vacante.empresa?.nombre_empresa}</span>
                      {vacante.empresa?.verificada && (
                        <CheckCircle className="h-4 w-4 text-blue-500" />
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {vacante.descripcion}
                    </p>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>{vacante.ubicacion}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>{MODALIDADES[vacante.modalidad as keyof typeof MODALIDADES]}</span>
                      </div>

                      {(vacante.salario_min || vacante.salario_max) && (
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-gray-400" />
                          <span>
                            {vacante.salario_min && vacante.salario_max
                              ? `${formatear_moneda(vacante.salario_min)} - ${formatear_moneda(vacante.salario_max)}`
                              : vacante.salario_min
                              ? `Desde ${formatear_moneda(vacante.salario_min)}`
                              : `Hasta ${formatear_moneda(vacante.salario_max!)}`}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400" />
                        <span>{vacante.vacantes_disponibles} vacantes disponibles</span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1">
                      {JSON.parse(vacante.carreras_aplicables).map((carrera: string) => (
                        <Badge key={carrera} variant="outline" className="text-xs">
                          {carrera}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter className="flex justify-between items-center">
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {vacante.vistas}
                      </span>
                      {vacante._count && (
                        <span className="flex items-center gap-1">
                          <Send className="h-3 w-3" />
                          {vacante._count.solicitudes}
                        </span>
                      )}
                    </div>
                    
                    {renderAccionesVacante(vacante)}
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
