# Guía de Despliegue - Portal de Vacantes ITC

## Despliegue en Vercel (Recomendado)

### Paso 1: Preparar el Proyecto

1. **Subir código a GitHub**
```bash
# Si aún no tienes un repositorio remoto
git remote add origin https://github.com/tu-usuario/portal-vacantes-itc.git
git push -u origin main
git push origin dev
```

### Paso 2: Configurar Vercel

1. **Crear cuenta en Vercel**
   - Ve a [vercel.com](https://vercel.com)
   - Inicia sesión con GitHub

2. **Importar proyecto**
   - Click en "New Project"
   - Selecciona tu repositorio `portal-vacantes-itc`
   - Framework: Next.js (auto-detectado)

3. **Configurar variables de entorno**
   En la sección "Environment Variables", agrega:

```env
DATABASE_URL=file:./dev.db
NEXTAUTH_URL=https://tu-dominio.vercel.app
NEXTAUTH_SECRET=[genera uno con: openssl rand -base64 32]

# Configuración de Gmail
EMAIL_SERVER_USER=portal.vacantes.itc@gmail.com
EMAIL_SERVER_PASSWORD=[contraseña de aplicación]
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_FROM=portal.vacantes.itc@gmail.com

# Dominios institucionales
INSTITUTION_DOMAIN=cuautla.tecnm.mx
ADMIN_DOMAIN=cuautla.tecnm.mx
```

### Paso 3: Configurar Gmail para Envío de Correos

1. **Habilitar verificación en 2 pasos**
   - Ve a [myaccount.google.com/security](https://myaccount.google.com/security)
   - Activa la verificación en 2 pasos

2. **Generar contraseña de aplicación**
   - En Seguridad, busca "Contraseñas de aplicaciones"
   - Selecciona "Correo" y "Otro"
   - Nombre: "Portal Vacantes ITC"
   - Copia la contraseña generada de 16 caracteres

3. **Actualizar variable de entorno**
   - En Vercel, actualiza `EMAIL_SERVER_PASSWORD` con la contraseña generada

### Paso 4: Configurar Build & Development

En Vercel, verifica estas configuraciones:

- **Build Command**: `npm run build`
- **Output Directory**: `.next`
- **Install Command**: `npm install --legacy-peer-deps`
- **Development Command**: `npm run dev`

### Paso 5: Desplegar

1. Click en "Deploy"
2. Espera a que termine el build (3-5 minutos)
3. Tu sitio estará disponible en: `https://[tu-proyecto].vercel.app`

## Configurar Dominio Personalizado

### Opción 1: Subdominio Gratuito
- URL generada: `portal-vacantes-itc.vercel.app`

### Opción 2: Dominio Personalizado

#### Dominios Sugeridos:
- `vacantes.itcuautla.edu.mx`
- `bolsadetrabajo.itcuautla.mx`
- `vinculacion.itcuautla.mx`
- `portal.itcuautla.edu.mx`

#### Configuración DNS:
1. En Vercel, ve a Settings → Domains
2. Agrega tu dominio personalizado
3. Configura los registros DNS en tu proveedor:

**Para subdominio (recomendado):**
```
Tipo: CNAME
Nombre: vacantes
Valor: cname.vercel-dns.com
```

**Para dominio raíz:**
```
Tipo: A
Nombre: @
Valor: 76.76.21.21
```

## Base de Datos en Producción

### Opción 1: SQLite (Actual - Para desarrollo y pruebas)
- Limitaciones: No recomendado para producción con múltiples usuarios concurrentes
- Ventaja: Sin costo adicional

### Opción 2: Migrar a PostgreSQL (Recomendado para producción)

1. **Crear base de datos en Neon.tech (Gratis)**
   - Registrarse en [neon.tech](https://neon.tech)
   - Crear proyecto
   - Copiar connection string

2. **Actualizar Prisma**
```prisma
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

3. **Migrar datos**
```bash
npx prisma migrate dev
npx prisma db seed
```

4. **Actualizar variable en Vercel**
```env
DATABASE_URL=postgresql://usuario:password@host/database
```

## Monitoreo y Mantenimiento

### Logs y Analytics
- Vercel proporciona logs en tiempo real
- Ve a Functions → Logs para ver errores

### Respaldos de Base de Datos
Para SQLite:
```bash
# Descargar backup
vercel env pull .env.production.local
# El archivo dev.db contiene todos los datos
```

Para PostgreSQL:
- Usar herramientas del proveedor (Neon, Supabase, etc.)

### Actualización de Código
```bash
# Desarrollo
git checkout dev
# Hacer cambios
git add .
git commit -m "descripción"
git push origin dev

# Producción (después de pruebas)
git checkout main
git merge dev
git push origin main
# Vercel desplegará automáticamente
```

## Variables de Entorno de Producción

### Seguridad
1. **NEXTAUTH_SECRET**: Generar uno único y seguro
```bash
openssl rand -base64 32
```

2. **Nunca compartir**:
   - EMAIL_SERVER_PASSWORD
   - NEXTAUTH_SECRET
   - DATABASE_URL con credenciales

### Configuración Completa

```env
# Base de datos
DATABASE_URL=tu_url_de_base_de_datos

# NextAuth
NEXTAUTH_URL=https://portal-vacantes-itc.vercel.app
NEXTAUTH_SECRET=tu_secret_super_seguro_generado

# Email (Gmail)
EMAIL_SERVER_USER=portal.vacantes.itc@gmail.com
EMAIL_SERVER_PASSWORD=tu_contraseña_de_aplicacion
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_FROM=portal.vacantes.itc@gmail.com

# Configuración adicional
NODE_ENV=production
```

## Solución de Problemas Comunes

### Error: "Database connection failed"
- Verificar DATABASE_URL está correctamente configurada
- Para SQLite, asegurarse que el archivo existe
- Para PostgreSQL, verificar credenciales y firewall

### Error: "Email sending failed"
- Verificar contraseña de aplicación de Gmail
- Asegurar que la verificación en 2 pasos está activa
- Revisar que el correo no esté bloqueado por Gmail

### Error: "Build failed"
- Verificar comando de instalación: `npm install --legacy-peer-deps`
- Revisar logs de Vercel para detalles específicos
- Asegurar que todas las variables de entorno están configuradas

### Error: "Authentication failed"
- Regenerar NEXTAUTH_SECRET
- Verificar NEXTAUTH_URL coincide con el dominio real
- Limpiar cookies del navegador

## Scripts de Mantenimiento

### Limpiar base de datos
```bash
npm run db:push  # Recrear esquema
npm run db:seed  # Repoblar con datos de ejemplo
```

### Actualizar dependencias
```bash
npm update
npm audit fix
```

### Generar reporte de métricas
```bash
# Crear script personalizado en package.json
"scripts": {
  "report": "tsx scripts/generate-report.ts"
}
```

## Contacto para Soporte

Para problemas técnicos con el despliegue:
1. Revisar logs en Vercel Dashboard
2. Consultar documentación oficial de Next.js
3. Abrir issue en el repositorio del proyecto

## Checklist Final de Despliegue

- [ ] Código subido a GitHub
- [ ] Cuenta de Vercel creada
- [ ] Proyecto importado en Vercel
- [ ] Variables de entorno configuradas
- [ ] Gmail con contraseña de aplicación
- [ ] Build exitoso en Vercel
- [ ] Dominio personalizado configurado (opcional)
- [ ] Base de datos poblada con datos iniciales
- [ ] Pruebas de login con cada tipo de usuario
- [ ] Verificación de envío de correos
- [ ] SSL/HTTPS activo
- [ ] Respaldo de base de datos configurado

---

**Nota**: Este proyecto está optimizado para despliegue en Vercel. Para otros proveedores (Netlify, Railway, Render), pueden requerirse ajustes adicionales.
