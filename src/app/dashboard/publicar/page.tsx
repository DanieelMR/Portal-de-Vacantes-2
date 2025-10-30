'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Briefcase,
  MapPin,
  Calendar,
  DollarSign,
  Clock,
  Users,
  FileText,
  CheckCircle,
  Info,
  Mail,
  Phone,
  Globe,
  Building,
  ArrowLeft
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { CARRERAS, TIPOS_VACANTE, MODALIDADES } from '@/lib/utils'

interface FormData {
  titulo: string
  descripcion: string
  tipo_vacante: string
  carreras_aplicables: string[]
  requisitos: string
  salario_min: string
  salario_max: string
  ubicacion: string
  modalidad: string
  fecha_inicio: string
  fecha_fin: string
  vacantes_disponibles: string
  horario: string
  beneficios: string
  contacto_nombre: string
  contacto_email: string
  contacto_telefono: string
}

export default function PublicarVacantePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [empresa, setEmpresa] = useState<any>(null)
  const [paso, setPaso] = useState(1)
  const [formData, setFormData] = useState<FormData>({
    titulo: '',
    descripcion: '',
    tipo_vacante: '',
    carreras_aplicables: [],
    requisitos: '',
    salario_min: '',
    salario_max: '',
    ubicacion: '',
    modalidad: '',
    fecha_inicio: '',
    fecha_fin: '',
    vacantes_disponibles: '1',
    horario: '',
    beneficios: '',
    contacto_nombre: '',
    contacto_email: '',
    contacto_telefono: ''
  })

  const [errores, setErrores] = useState<Partial<FormData>>({})

  useEffect(() => {
    obtenerDatosEmpresa()
  }, [])

  const obtenerDatosEmpresa = async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const data = await response.json()
        if (data.usuario.tipo_usuario !== 'EMPRESA') {
          router.push('/dashboard')
          return
        }
        setEmpresa(data.usuario)
        // Pre-llenar datos de contacto
        setFormData(prev => ({
          ...prev,
          contacto_nombre: data.usuario.nombre_completo,
          contacto_email: data.usuario.correo_electronico,
          contacto_telefono: data.usuario.telefono || '',
          ubicacion: `${data.usuario.ciudad}, ${data.usuario.estado}` || ''
        }))
      } else {
        router.push('/')
      }
    } catch (error) {
      console.error('Error:', error)
      router.push('/')
    }
  }

  const validarPaso = (numeroPaso: number): boolean => {
    const nuevosErrores: Partial<FormData> = {}

    if (numeroPaso === 1) {
      if (!formData.titulo) nuevosErrores.titulo = 'El título es requerido'
      if (!formData.descripcion) nuevosErrores.descripcion = 'La descripción es requerida'
      if (!formData.tipo_vacante) nuevosErrores.tipo_vacante = 'El tipo de vacante es requerido'
      if (formData.carreras_aplicables.length === 0) nuevosErrores.carreras_aplicables = [] 
    } else if (numeroPaso === 2) {
      if (!formData.requisitos) nuevosErrores.requisitos = 'Los requisitos son requeridos'
      if (!formData.ubicacion) nuevosErrores.ubicacion = 'La ubicación es requerida'
      if (!formData.modalidad) nuevosErrores.modalidad = 'La modalidad es requerida'
      if (!formData.vacantes_disponibles || parseInt(formData.vacantes_disponibles) < 1) {
        nuevosErrores.vacantes_disponibles = 'Debe haber al menos 1 vacante'
      }
    } else if (numeroPaso === 3) {
      if (!formData.contacto_nombre) nuevosErrores.contacto_nombre = 'El nombre de contacto es requerido'
      if (!formData.contacto_email) nuevosErrores.contacto_email = 'El email de contacto es requerido'
      
      // Validar formato de email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (formData.contacto_email && !emailRegex.test(formData.contacto_email)) {
        nuevosErrores.contacto_email = 'Email inválido'
      }

      // Validar que salario_min sea menor que salario_max si ambos existen
      if (formData.salario_min && formData.salario_max) {
        if (parseFloat(formData.salario_min) > parseFloat(formData.salario_max)) {
          nuevosErrores.salario_min = 'El salario mínimo debe ser menor al máximo'
        }
      }
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const handleSiguiente = () => {
    if (validarPaso(paso)) {
      setPaso(paso + 1)
    } else {
      toast.error('Por favor completa todos los campos requeridos')
    }
  }

  const handleAnterior = () => {
    setPaso(paso - 1)
  }

  const handleSubmit = async () => {
    if (!validarPaso(3)) {
      toast.error('Por favor completa todos los campos requeridos')
      return
    }

    setLoading(true)

    try {
      const dataToSend = {
        ...formData,
        salario_min: formData.salario_min ? parseFloat(formData.salario_min) : null,
        salario_max: formData.salario_max ? parseFloat(formData.salario_max) : null,
        vacantes_disponibles: parseInt(formData.vacantes_disponibles)
      }

      const response = await fetch('/api/vacantes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend)
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('Vacante publicada exitosamente. Está pendiente de aprobación.')
        router.push('/dashboard/vacantes')
      } else {
        toast.error(data.message || 'Error al publicar la vacante')
      }
    } catch (error) {
      console.error('Error:', error)
      toast.error('Error al publicar la vacante')
    } finally {
      setLoading(false)
    }
  }

  const handleCarreraToggle = (carrera: string) => {
    setFormData(prev => ({
      ...prev,
      carreras_aplicables: prev.carreras_aplicables.includes(carrera)
        ? prev.carreras_aplicables.filter(c => c !== carrera)
        : [...prev.carreras_aplicables, carrera]
    }))
  }

  if (!empresa) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/dashboard/vacantes')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Regresar
          </Button>
          
          <h1 className="text-3xl font-bold text-gray-900">Publicar Nueva Vacante</h1>
          <p className="mt-2 text-gray-600">Complete el formulario para publicar una nueva oferta</p>
        </div>

        {/* Indicador de progreso */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((numero) => (
              <div
                key={numero}
                className={`flex items-center ${numero < 3 ? 'flex-1' : ''}`}
              >
                <div
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold
                    ${paso >= numero ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-600'}
                  `}
                >
                  {paso > numero ? <CheckCircle className="h-5 w-5" /> : numero}
                </div>
                {numero < 3 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      paso > numero ? 'bg-primary-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            <span className="text-xs text-gray-600">Información básica</span>
            <span className="text-xs text-gray-600">Detalles y requisitos</span>
            <span className="text-xs text-gray-600">Contacto y revisión</span>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {paso === 1 && 'Información Básica'}
              {paso === 2 && 'Detalles y Requisitos'}
              {paso === 3 && 'Información de Contacto'}
            </CardTitle>
            <CardDescription>
              {paso === 1 && 'Describe la vacante y selecciona las carreras aplicables'}
              {paso === 2 && 'Especifica los requisitos y condiciones de la vacante'}
              {paso === 3 && 'Proporciona los datos de contacto y revisa la información'}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <motion.div
              key={paso}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Paso 1: Información básica */}
              {paso === 1 && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="titulo">Título de la vacante *</Label>
                    <Input
                      id="titulo"
                      value={formData.titulo}
                      onChange={(e) => setFormData({...formData, titulo: e.target.value})}
                      placeholder="Ej: Desarrollador Web Junior"
                      className={errores.titulo ? 'border-red-500' : ''}
                    />
                    {errores.titulo && (
                      <p className="text-sm text-red-500 mt-1">{errores.titulo}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="descripcion">Descripción detallada *</Label>
                    <textarea
                      id="descripcion"
                      value={formData.descripcion}
                      onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                      placeholder="Describe las responsabilidades, actividades y objetivos del puesto..."
                      className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                      rows={5}
                    />
                    {errores.descripcion && (
                      <p className="text-sm text-red-500 mt-1">{errores.descripcion}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="tipo_vacante">Tipo de vacante *</Label>
                    <select
                      id="tipo_vacante"
                      value={formData.tipo_vacante}
                      onChange={(e) => setFormData({...formData, tipo_vacante: e.target.value})}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Selecciona el tipo</option>
                      {Object.entries(TIPOS_VACANTE).map(([key, value]) => (
                        <option key={key} value={key}>{value}</option>
                      ))}
                    </select>
                    {errores.tipo_vacante && (
                      <p className="text-sm text-red-500 mt-1">{errores.tipo_vacante}</p>
                    )}
                  </div>

                  <div>
                    <Label>Carreras aplicables * (Selecciona al menos una)</Label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                      {Object.entries(CARRERAS).map(([key, value]) => (
                        <div
                          key={key}
                          onClick={() => handleCarreraToggle(key)}
                          className={`
                            p-3 rounded-lg border-2 cursor-pointer transition-all
                            ${formData.carreras_aplicables.includes(key)
                              ? 'border-primary-500 bg-primary-50'
                              : 'border-gray-200 hover:border-gray-300'
                            }
                          `}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-semibold text-sm">{key}</p>
                              <p className="text-xs text-gray-600 mt-1">{value}</p>
                            </div>
                            {formData.carreras_aplicables.includes(key) && (
                              <CheckCircle className="h-5 w-5 text-primary-500 flex-shrink-0" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Paso 2: Detalles y requisitos */}
              {paso === 2 && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="requisitos">Requisitos *</Label>
                    <textarea
                      id="requisitos"
                      value={formData.requisitos}
                      onChange={(e) => setFormData({...formData, requisitos: e.target.value})}
                      placeholder="Lista los requisitos necesarios para el puesto..."
                      className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                      rows={4}
                    />
                    {errores.requisitos && (
                      <p className="text-sm text-red-500 mt-1">{errores.requisitos}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="salario_min">Salario mínimo (opcional)</Label>
                      <Input
                        id="salario_min"
                        type="number"
                        value={formData.salario_min}
                        onChange={(e) => setFormData({...formData, salario_min: e.target.value})}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="salario_max">Salario máximo (opcional)</Label>
                      <Input
                        id="salario_max"
                        type="number"
                        value={formData.salario_max}
                        onChange={(e) => setFormData({...formData, salario_max: e.target.value})}
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="ubicacion">Ubicación *</Label>
                    <Input
                      id="ubicacion"
                      value={formData.ubicacion}
                      onChange={(e) => setFormData({...formData, ubicacion: e.target.value})}
                      placeholder="Ej: Cuautla, Morelos"
                    />
                    {errores.ubicacion && (
                      <p className="text-sm text-red-500 mt-1">{errores.ubicacion}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="modalidad">Modalidad *</Label>
                    <select
                      id="modalidad"
                      value={formData.modalidad}
                      onChange={(e) => setFormData({...formData, modalidad: e.target.value})}
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Selecciona la modalidad</option>
                      {Object.entries(MODALIDADES).map(([key, value]) => (
                        <option key={key} value={key}>{value}</option>
                      ))}
                    </select>
                    {errores.modalidad && (
                      <p className="text-sm text-red-500 mt-1">{errores.modalidad}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fecha_inicio">Fecha de inicio (opcional)</Label>
                      <Input
                        id="fecha_inicio"
                        type="date"
                        value={formData.fecha_inicio}
                        onChange={(e) => setFormData({...formData, fecha_inicio: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="fecha_fin">Fecha de fin (opcional)</Label>
                      <Input
                        id="fecha_fin"
                        type="date"
                        value={formData.fecha_fin}
                        onChange={(e) => setFormData({...formData, fecha_fin: e.target.value})}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="vacantes_disponibles">Número de vacantes *</Label>
                    <Input
                      id="vacantes_disponibles"
                      type="number"
                      min="1"
                      value={formData.vacantes_disponibles}
                      onChange={(e) => setFormData({...formData, vacantes_disponibles: e.target.value})}
                    />
                    {errores.vacantes_disponibles && (
                      <p className="text-sm text-red-500 mt-1">{errores.vacantes_disponibles}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="horario">Horario (opcional)</Label>
                    <Input
                      id="horario"
                      value={formData.horario}
                      onChange={(e) => setFormData({...formData, horario: e.target.value})}
                      placeholder="Ej: Lunes a Viernes 9:00 - 18:00"
                    />
                  </div>

                  <div>
                    <Label htmlFor="beneficios">Beneficios (opcional)</Label>
                    <textarea
                      id="beneficios"
                      value={formData.beneficios}
                      onChange={(e) => setFormData({...formData, beneficios: e.target.value})}
                      placeholder="Lista los beneficios adicionales del puesto..."
                      className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Paso 3: Información de contacto y revisión */}
              {paso === 3 && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="contacto_nombre">Nombre de contacto *</Label>
                    <Input
                      id="contacto_nombre"
                      value={formData.contacto_nombre}
                      onChange={(e) => setFormData({...formData, contacto_nombre: e.target.value})}
                      placeholder="Nombre completo"
                    />
                    {errores.contacto_nombre && (
                      <p className="text-sm text-red-500 mt-1">{errores.contacto_nombre}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="contacto_email">Email de contacto *</Label>
                    <Input
                      id="contacto_email"
                      type="email"
                      value={formData.contacto_email}
                      onChange={(e) => setFormData({...formData, contacto_email: e.target.value})}
                      placeholder="correo@empresa.com"
                    />
                    {errores.contacto_email && (
                      <p className="text-sm text-red-500 mt-1">{errores.contacto_email}</p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="contacto_telefono">Teléfono de contacto (opcional)</Label>
                    <Input
                      id="contacto_telefono"
                      type="tel"
                      value={formData.contacto_telefono}
                      onChange={(e) => setFormData({...formData, contacto_telefono: e.target.value})}
                      placeholder="10 dígitos"
                    />
                  </div>

                  {/* Resumen de la vacante */}
                  <div className="mt-8 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-lg mb-4 flex items-center">
                      <Info className="h-5 w-5 mr-2 text-primary-500" />
                      Resumen de la vacante
                    </h3>
                    
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Título:</span>
                        <span className="font-medium">{formData.titulo || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Tipo:</span>
                        <Badge variant="secondary">
                          {TIPOS_VACANTE[formData.tipo_vacante as keyof typeof TIPOS_VACANTE] || '-'}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Carreras:</span>
                        <span className="font-medium">
                          {formData.carreras_aplicables.join(', ') || '-'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Modalidad:</span>
                        <span className="font-medium">
                          {MODALIDADES[formData.modalidad as keyof typeof MODALIDADES] || '-'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Ubicación:</span>
                        <span className="font-medium">{formData.ubicacion || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Vacantes:</span>
                        <span className="font-medium">{formData.vacantes_disponibles}</span>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-yellow-50 rounded-md">
                      <p className="text-sm text-yellow-800 flex items-start">
                        <Info className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                        Tu vacante será revisada por un administrador antes de ser publicada. 
                        Recibirás una notificación cuando sea aprobada.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Botones de navegación */}
            <div className="mt-8 flex justify-between">
              <Button
                variant="outline"
                onClick={handleAnterior}
                disabled={paso === 1}
              >
                Anterior
              </Button>

              {paso < 3 ? (
                <Button onClick={handleSiguiente}>
                  Siguiente
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                      Publicando...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Publicar Vacante
                    </>
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
