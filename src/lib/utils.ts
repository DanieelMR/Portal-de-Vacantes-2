import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formatea una fecha a formato legible en español
 */
export function formatear_fecha(fecha: Date | string): string {
  const date = typeof fecha === 'string' ? new Date(fecha) : fecha
  return new Intl.DateTimeFormat('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date)
}

/**
 * Formatea un número como moneda mexicana
 */
export function formatear_moneda(cantidad: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(cantidad)
}

/**
 * Obtiene las iniciales de un nombre
 */
export function obtener_iniciales(nombre: string): string {
  return nombre
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

/**
 * Mapeo de carreras a nombre completo
 */
export const CARRERAS = {
  ISC: 'Ingeniería en Sistemas Computacionales',
  IM: 'Ingeniería Mecatrónica',
  IE: 'Ingeniería Electrónica',
  II: 'Ingeniería Industrial',
  IGE: 'Ingeniería en Gestión Empresarial',
  CP: 'Contador Público',
  IC: 'Ingeniería Civil'
} as const

/**
 * Mapeo de tipos de vacante
 */
export const TIPOS_VACANTE = {
  SERVICIO_SOCIAL: 'Servicio Social',
  RESIDENCIA_PROFESIONAL: 'Residencia Profesional',
  EMPLEO: 'Empleo',
  PRACTICAS: 'Prácticas Profesionales'
} as const

/**
 * Mapeo de modalidades
 */
export const MODALIDADES = {
  PRESENCIAL: 'Presencial',
  REMOTO: 'Remoto',
  HIBRIDO: 'Híbrido'
} as const

/**
 * Mapeo de estados de vacante
 */
export const ESTADOS_VACANTE = {
  PENDIENTE: 'Pendiente',
  APROBADA: 'Aprobada',
  RECHAZADA: 'Rechazada',
  PAUSADA: 'Pausada',
  FINALIZADA: 'Finalizada'
} as const

/**
 * Mapeo de estados de solicitud
 */
export const ESTADOS_SOLICITUD = {
  PENDIENTE: 'Pendiente',
  EN_REVISION: 'En Revisión',
  APROBADA: 'Aprobada',
  RECHAZADA: 'Rechazada',
  CANCELADA: 'Cancelada'
} as const

/**
 * Colores por estado
 */
export const COLOR_ESTADO = {
  PENDIENTE: 'bg-yellow-100 text-yellow-800',
  EN_REVISION: 'bg-blue-100 text-blue-800',
  APROBADA: 'bg-green-100 text-green-800',
  RECHAZADA: 'bg-red-100 text-red-800',
  CANCELADA: 'bg-gray-100 text-gray-800',
  PAUSADA: 'bg-orange-100 text-orange-800',
  FINALIZADA: 'bg-purple-100 text-purple-800'
} as const
