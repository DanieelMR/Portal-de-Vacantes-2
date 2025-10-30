import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// Tipos de usuario permitidos
export type TipoUsuario = 'ALUMNO' | 'EMPRESA' | 'ADMINISTRADOR'

/**
 * Hashea una contraseña usando bcrypt
 */
export async function hashear_contrasena(contrasena: string): Promise<string> {
  return bcrypt.hash(contrasena, 12)
}

/**
 * Verifica si una contraseña coincide con su hash
 */
export async function verificar_contrasena(contrasena: string, hash: string): Promise<boolean> {
  return bcrypt.compare(contrasena, hash)
}

/**
 * Genera un código de verificación de 6 dígitos
 */
export function generar_codigo_verificacion(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Valida el formato del correo según el tipo de usuario
 */
export function validar_tipo_correo(correo: string): TipoUsuario | null {
  // Patrón para alumnos: 8 dígitos + @cuautla.tecnm.mx
  const patron_alumno = /^\d{8}@cuautla\.tecnm\.mx$/
  
  // Patrón para administradores: texto + @cuautla.tecnm.mx (pero no 8 dígitos)
  const patron_admin = /^[a-zA-Z][a-zA-Z0-9._-]*@cuautla\.tecnm\.mx$/
  
  // Patrón para empresas: cualquier correo válido que no sea del tecnm
  const patron_empresa = /^[a-zA-Z0-9._%+-]+@(?!cuautla\.tecnm\.mx)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

  if (patron_alumno.test(correo)) {
    return 'ALUMNO'
  }
  
  if (patron_admin.test(correo)) {
    return 'ADMINISTRADOR'
  }
  
  if (patron_empresa.test(correo)) {
    return 'EMPRESA'
  }
  
  return null
}

/**
 * Valida la fortaleza de una contraseña
 */
export function validar_contrasena(contrasena: string): { valida: boolean; mensaje?: string } {
  if (contrasena.length < 8) {
    return { valida: false, mensaje: 'La contraseña debe tener al menos 8 caracteres' }
  }
  
  if (!/[A-Z]/.test(contrasena)) {
    return { valida: false, mensaje: 'La contraseña debe contener al menos una mayúscula' }
  }
  
  if (!/[a-z]/.test(contrasena)) {
    return { valida: false, mensaje: 'La contraseña debe contener al menos una minúscula' }
  }
  
  if (!/[0-9]/.test(contrasena)) {
    return { valida: false, mensaje: 'La contraseña debe contener al menos un número' }
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(contrasena)) {
    return { valida: false, mensaje: 'La contraseña debe contener al menos un carácter especial' }
  }
  
  return { valida: true }
}

/**
 * Genera un token JWT para sesiones
 */
export function generar_token(payload: any): string {
  const secret = process.env.NEXTAUTH_SECRET || 'secret_key_desarrollo'
  return jwt.sign(payload, secret, { expiresIn: '7d' })
}

/**
 * Verifica un token JWT
 */
export function verificar_token(token: string): any {
  const secret = process.env.NEXTAUTH_SECRET || 'secret_key_desarrollo'
  try {
    return jwt.verify(token, secret)
  } catch (error) {
    return null
  }
}

/**
 * Sanitiza entradas para prevenir SQL injection
 */
export function sanitizar_entrada(input: string): string {
  // Remover caracteres peligrosos para SQL
  return input
    .replace(/['"`;\\]/g, '')
    .trim()
    .substring(0, 500) // Limitar longitud
}

/**
 * Valida número de control del ITC
 */
export function validar_numero_control(numero: string): boolean {
  // Formato: 8 dígitos, empezando típicamente con año (20-24)
  const patron = /^(20|21|22|23|24)\d{6}$/
  return patron.test(numero)
}

/**
 * Valida RFC mexicano
 */
export function validar_rfc(rfc: string): boolean {
  // RFC para personas morales: 3 letras + 6 dígitos + homoclave (3 caracteres)
  const patron = /^[A-ZÑ&]{3}\d{6}[A-Z0-9]{3}$/
  return patron.test(rfc.toUpperCase())
}

/**
 * Genera un token seguro para recuperación de contraseña
 */
export function generar_token_recuperacion(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let token = ''
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return token
}
