'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { User, Lock, Mail, Eye, EyeOff, Briefcase, GraduationCap } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

export default function LoginPage() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    correo_electronico: '',
    contrasena: '',
    nombre_completo: '',
    confirmar_contrasena: '',
    tipo_usuario: 'ALUMNO',
    telefono: ''
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isLogin) {
        // Proceso de login
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            correo_electronico: formData.correo_electronico,
            contrasena: formData.contrasena
          })
        })

        const data = await response.json()
        
        if (response.ok) {
          toast.success('Inicio de sesión exitoso')
          router.push('/dashboard')
        } else {
          toast.error(data.message || 'Error al iniciar sesión')
        }
      } else {
        // Proceso de registro
        if (formData.contrasena !== formData.confirmar_contrasena) {
          toast.error('Las contraseñas no coinciden')
          setLoading(false)
          return
        }

        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            correo_electronico: formData.correo_electronico,
            contrasena: formData.contrasena,
            nombre_completo: formData.nombre_completo,
            tipo_usuario: formData.tipo_usuario,
            telefono: formData.telefono
          })
        })

        const data = await response.json()
        
        if (response.ok) {
          toast.success('Registro exitoso. Revisa tu correo para verificar tu cuenta.')
          setIsLogin(true)
        } else {
          toast.error(data.message || 'Error en el registro')
        }
      }
    } catch (error) {
      toast.error('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const validateEmail = (email: string) => {
    const studentPattern = /^\d{8}@cuautla\.tecnm\.mx$/
    const adminPattern = /^[a-zA-Z.]+@cuautla\.tecnm\.mx$/
    const companyPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    
    if (studentPattern.test(email)) return 'ALUMNO'
    if (adminPattern.test(email) && !studentPattern.test(email)) return 'ADMIN'
    if (companyPattern.test(email) && !email.includes('cuautla.tecnm.mx')) return 'EMPRESA'
    return null
  }

  useEffect(() => {
    const userType = validateEmail(formData.correo_electronico)
    if (userType && !isLogin) {
      setFormData(prev => ({ ...prev, tipo_usuario: userType === 'ADMIN' ? 'ALUMNO' : userType }))
    }
  }, [formData.correo_electronico, isLogin])

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
      {/* Fondo animado */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary-200 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-secondary-200 rounded-full opacity-20 animate-pulse delay-1000"></div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Tarjeta de login */}
        <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-xl soft-shadow p-8">
          {/* Header con logos */}
          <div className="text-center mb-8">
            <div className="flex justify-center items-center gap-4 mb-4">
              {/* Espacio para logos */}
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-xs text-gray-500">TECNM</span>
              </div>
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-xs text-gray-500">ITC</span>
              </div>
            </div>
            <h1 className="text-3xl font-bold text-primary-600 mb-2">
              Portal de Vacantes
            </h1>
            <p className="text-gray-600 text-sm">
              Instituto Tecnológico de Cuautla
            </p>
          </div>

          {/* Tabs para Login/Registro */}
          <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-md transition-all ${
                isLogin 
                  ? 'bg-white text-primary-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-md transition-all ${
                !isLogin 
                  ? 'bg-white text-primary-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Registrarse
            </button>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="relative">
                  <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    name="nombre_completo"
                    placeholder="Nombre completo"
                    value={formData.nombre_completo}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    required={!isLogin}
                  />
                </div>
              </motion.div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="email"
                name="correo_electronico"
                placeholder="Correo electrónico"
                value={formData.correo_electronico}
                onChange={handleInputChange}
                className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                required
              />
            </div>

            {!isLogin && formData.correo_electronico && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm px-3 py-2 bg-blue-50 text-blue-700 rounded-lg"
              >
                Tipo de cuenta detectado: {
                  validateEmail(formData.correo_electronico) === 'ALUMNO' ? 
                    <><GraduationCap className="inline h-4 w-4 ml-1" /> Alumno</> :
                  validateEmail(formData.correo_electronico) === 'EMPRESA' ?
                    <><Briefcase className="inline h-4 w-4 ml-1" /> Empresa</> :
                    'Por definir'
                }
              </motion.div>
            )}

            <div className="relative">
              <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                name="contrasena"
                placeholder="Contraseña"
                value={formData.contrasena}
                onChange={handleInputChange}
                className="w-full pl-10 pr-10 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>

            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="confirmar_contrasena"
                    placeholder="Confirmar contraseña"
                    value={formData.confirmar_contrasena}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                    required={!isLogin}
                  />
                </div>

                <input
                  type="tel"
                  name="telefono"
                  placeholder="Teléfono (opcional)"
                  value={formData.telefono}
                  onChange={handleInputChange}
                  className="w-full px-3 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                />
              </motion.div>
            )}

            {isLogin && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => router.push('/recuperar-contrasena')}
                  className="text-sm text-primary-600 hover:text-primary-700 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-lg hover:from-primary-600 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Procesando...
                </span>
              ) : (
                isLogin ? 'Iniciar Sesión' : 'Registrarse'
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Al continuar, aceptas nuestros términos y condiciones
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
