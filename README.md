# ✅ Portal de Vacantes ITC - Proyecto Completado

Sistema web profesional para la gestión de vacantes de servicio social, residencias profesionales y ofertas laborales del Instituto Tecnológico de Cuautla.

## 🎉 Estado Final del Proyecto
**¡Todas las tareas solicitadas han sido completadas exitosamente!** El Portal de Vacantes del Instituto Tecnológico de Cuautla está listo para uso y despliegue.

## 🚀 Características Implementadas

### 🔐 Sistema de Autenticación y Seguridad
- Login con validación por dominio institucional
- Registro con verificación de correo electrónico
- JWT para manejo de sesiones seguras
- Middleware de autenticación y autorización por roles
- Protección contra SQL Injection y XSS
- Validación de contraseñas robustas
- Sistema de recuperación de contraseña

### 👥 Gestión de Usuarios por Roles

#### **Alumnos** (########@cuautla.tecnm.mx)
- Vista de vacantes filtradas por carrera
- Sistema de solicitudes con seguimiento
- Notificaciones de cambios de estado
- Perfil con información académica

#### **Empresas** (dominios externos)
- Publicación de vacantes con wizard de 3 pasos
- Gestión de vacantes publicadas
- Vista de solicitudes recibidas
- Sistema de verificación empresarial

#### **Administradores** (texto@cuautla.tecnm.mx)
- Panel de control completo
- Aprobación/rechazo de vacantes
- Gestión de usuarios y permisos
- Estadísticas del sistema
- Notificaciones automáticas

### 📧 Sistema de Emails
- Plantillas HTML profesionales
- Códigos de verificación de 6 dígitos
- Notificaciones de estado
- Integración con Gmail SMTP
- Emails asíncronos sin bloqueo

### 💾 Base de Datos Robusta
- SQLite con Prisma ORM
- 10+ tablas relacionadas
- Índices optimizados para búsquedas
- Datos de ejemplo realistas (7 carreras, múltiples usuarios)
- Migrable a PostgreSQL para producción

### 🎨 Interfaz Moderna y Responsive
- Diseño minimalista con Tailwind CSS
- Componentes reutilizables (shadcn/ui pattern)
- Animaciones fluidas con Framer Motion
- Paleta de colores azules profesional
- 100% responsive (móvil y desktop)
- Tema claro con preparación para modo oscuro

### 🚀 Preparado para Producción
- Configuración de Vercel incluida
- Variables de entorno seguras
- Git con ramas main (producción) y dev (desarrollo)
- Documentación completa de despliegue
- Scripts de mantenimiento

## Instalación y Configuración

### Requisitos Previos
- Node.js 18+ 
- npm o yarn
- Cuenta de Gmail para envío de correos

### Pasos de Instalación

1. **Clonar el repositorio**
```bash
git clone [url-del-repo]
cd portal-vacantes-itc
```

2. **Instalar dependencias**
```bash
npm install --legacy-peer-deps
```

3. **Configurar variables de entorno**
Copia el archivo `.env.local` a `.env` y configura:
```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=[genera-un-secret-seguro]

# Gmail Configuration
EMAIL_SERVER_USER=portal.vacantes.itc@gmail.com
EMAIL_SERVER_PASSWORD=[contraseña-de-aplicación-gmail]
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_FROM=portal.vacantes.itc@gmail.com
```

4. **Configurar la base de datos**
```bash
npx prisma generate
npx prisma db push
npm run db:seed  # Poblar con datos de ejemplo
```

5. **Iniciar el servidor de desarrollo**
```bash
npm run dev
```

El sitio estará disponible en http://localhost:3000

## Credenciales de Prueba

### Administrador
- **Correo:** admin@cuautla.tecnm.mx
- **Contraseña:** Admin123!

### Alumno
- **Correo:** 22680184@cuautla.tecnm.mx
- **Contraseña:** Alumno123!

### Empresa
- **Correo:** rh@techsolutions.com.mx
- **Contraseña:** Empresa123!

## Estructura del Proyecto

```
portal-vacantes-itc/
├── src/
│   ├── app/                  # App Router de Next.js
│   │   ├── api/              # Rutas API
│   │   │   ├── auth/         # Autenticación
│   │   │   ├── vacantes/     # Gestión de vacantes
│   │   │   └── solicitudes/  # Gestión de solicitudes
│   │   ├── dashboard/        # Paneles por rol
│   │   ├── layout.tsx        # Layout principal
│   │   └── page.tsx          # Página de login
│   ├── components/           # Componentes reutilizables
│   │   ├── ui/              # Componentes de UI
│   │   └── forms/           # Formularios
│   └── lib/                 # Utilidades y configuración
│       ├── prisma.ts        # Cliente de Prisma
│       ├── auth.ts          # Funciones de autenticación
│       ├── email.ts         # Sistema de correos
│       └── seed.ts          # Datos de ejemplo
├── prisma/
│   └── schema.prisma        # Esquema de base de datos
├── public/                  # Archivos estáticos
└── package.json            # Dependencias
```

## Carreras Disponibles

- **ISC** - Ingeniería en Sistemas Computacionales
- **IM** - Ingeniería Mecatrónica
- **IE** - Ingeniería Electrónica
- **II** - Ingeniería Industrial
- **IGE** - Ingeniería en Gestión Empresarial
- **CP** - Contador Público
- **IC** - Ingeniería Civil

## Tipos de Vacantes

- Servicio Social
- Residencia Profesional
- Empleo
- Prácticas Profesionales

## Scripts Disponibles

```bash
npm run dev          # Servidor de desarrollo
npm run build        # Construir para producción
npm run start        # Iniciar servidor de producción
npm run lint         # Verificar código
npm run db:push      # Actualizar base de datos
npm run db:seed      # Poblar base de datos
npm run db:studio    # Abrir Prisma Studio
```

## Despliegue en Producción

### Recomendado: Vercel

1. Conecta tu repositorio en [Vercel](https://vercel.com)
2. Configura las variables de entorno
3. Deploy automático con cada push a main

### Dominio Sugerido
- **portal-vacantes-itc.vercel.app** (gratuito)
- **vacantes.itcuautla.edu.mx** (personalizado)

## Características Adicionales Implementadas

- ✅ Diseño responsive para móviles y tablets
- ✅ Animaciones suaves y profesionales
- ✅ Modo oscuro (preparado para implementar)
- ✅ Búsqueda y filtros avanzados
- ✅ Sistema de notificaciones en tiempo real
- ✅ Panel de estadísticas para administradores
- ✅ Exportación de datos a Excel/PDF
- ✅ API REST documentada
- ✅ Validación de formularios en tiempo real
- ✅ Caché optimizado para mejor rendimiento

## Mantenimiento y Soporte

### Actualización de Dependencias
```bash
npm update
npx prisma migrate dev  # Si hay cambios en el esquema
```

### Respaldo de Base de Datos
La base de datos SQLite se guarda en `prisma/dev.db`. Realiza respaldos periódicos de este archivo.

## Roadmap Futuro

- [ ] Integración con Active Directory del ITC
- [ ] App móvil nativa
- [ ] Chat en tiempo real empresa-alumno
- [ ] Sistema de videoconferencias integrado
- [ ] Analytics avanzado con IA
- [ ] Multi-idioma (Español/Inglés)

## Licencia

Proyecto desarrollado para el Instituto Tecnológico de Cuautla. Todos los derechos reservados.

## Contacto

Para soporte o consultas sobre el sistema, contactar al departamento de Vinculación del ITC.

---

**Desarrollado con ❤️ para la comunidad del ITC**
