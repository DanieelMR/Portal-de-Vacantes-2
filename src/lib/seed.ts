import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Iniciando seed de la base de datos...')

  // Limpiar base de datos existente
  await prisma.solicitud.deleteMany()
  await prisma.vacante.deleteMany()
  await prisma.notificacion.deleteMany()
  await prisma.sesion.deleteMany()
  await prisma.alumno.deleteMany()
  await prisma.empresa.deleteMany()
  await prisma.administrador.deleteMany()
  await prisma.usuario.deleteMany()

  // Crear Administradores
  const adminPassword = await bcrypt.hash('Admin123!', 10)
  
  const admin1 = await prisma.usuario.create({
    data: {
      correo_electronico: 'admin@cuautla.tecnm.mx',
      contrasena_hash: adminPassword,
      nombre_completo: 'Administrador Principal',
      tipo_usuario: 'ADMINISTRADOR',
      telefono: '7351234567',
      verificado: true,
      administrador: {
        create: {
          nivel_acceso: 'SUPER_ADMIN',
          departamento: 'Dirección General'
        }
      }
    },
    include: {
      administrador: true
    }
  })

  const admin2 = await prisma.usuario.create({
    data: {
      correo_electronico: 'vinculacion@cuautla.tecnm.mx',
      contrasena_hash: adminPassword,
      nombre_completo: 'Coordinador de Vinculación',
      tipo_usuario: 'ADMINISTRADOR',
      telefono: '7351234568',
      verificado: true,
      administrador: {
        create: {
          nivel_acceso: 'ADMIN',
          departamento: 'Vinculación'
        }
      }
    },
    include: {
      administrador: true
    }
  })

  // Crear Alumnos
  const alumnoPassword = await bcrypt.hash('Alumno123!', 10)
  
  const alumnos = [
    {
      correo: '22680184@cuautla.tecnm.mx',
      nombre: 'Daniel Martínez García',
      numero_control: '22680184',
      carrera: 'ISC' as const,
      semestre: 7,
      promedio: 92.5
    },
    {
      correo: '22680185@cuautla.tecnm.mx',
      nombre: 'María Fernández López',
      numero_control: '22680185',
      carrera: 'IGE' as const,
      semestre: 6,
      promedio: 88.3
    },
    {
      correo: '22680186@cuautla.tecnm.mx',
      nombre: 'Carlos Rodríguez Pérez',
      numero_control: '22680186',
      carrera: 'IM' as const,
      semestre: 8,
      promedio: 90.7
    },
    {
      correo: '22680187@cuautla.tecnm.mx',
      nombre: 'Ana Sofía Gómez Ruiz',
      numero_control: '22680187',
      carrera: 'IE' as const,
      semestre: 5,
      promedio: 94.2
    },
    {
      correo: '22680188@cuautla.tecnm.mx',
      nombre: 'Luis Miguel Hernández Silva',
      numero_control: '22680188',
      carrera: 'II' as const,
      semestre: 7,
      promedio: 86.9
    },
    {
      correo: '22680189@cuautla.tecnm.mx',
      nombre: 'Valeria Jiménez Torres',
      numero_control: '22680189',
      carrera: 'CP' as const,
      semestre: 4,
      promedio: 91.8
    },
    {
      correo: '22680190@cuautla.tecnm.mx',
      nombre: 'Roberto Díaz Morales',
      numero_control: '22680190',
      carrera: 'IC' as const,
      semestre: 9,
      promedio: 87.5
    }
  ]

  const alumnosCreados = []
  for (const alumno of alumnos) {
    const user = await prisma.usuario.create({
      data: {
        correo_electronico: alumno.correo,
        contrasena_hash: alumnoPassword,
        nombre_completo: alumno.nombre,
        tipo_usuario: 'ALUMNO',
        telefono: `735${Math.floor(1000000 + Math.random() * 9000000)}`,
        verificado: true,
        alumno: {
          create: {
            numero_control: alumno.numero_control,
            carrera: alumno.carrera,
            semestre: alumno.semestre,
            promedio: alumno.promedio,
            habilidades: JSON.stringify([
              'Trabajo en equipo',
              'Responsabilidad',
              'Proactividad',
              'Comunicación efectiva'
            ])
          }
        }
      },
      include: {
        alumno: true
      }
    })
    alumnosCreados.push(user)
  }

  // Crear Empresas
  const empresaPassword = await bcrypt.hash('Empresa123!', 10)
  
  const empresas = [
    {
      correo: 'rh@techsolutions.com.mx',
      nombre_contacto: 'Laura Méndez Castillo',
      nombre_empresa: 'Tech Solutions México',
      rfc: 'TSM180315AB1',
      giro: 'Desarrollo de Software',
      direccion: 'Av. Tecnológico 123',
      ciudad: 'Cuautla',
      estado: 'Morelos',
      codigo_postal: '62740',
      sitio_web: 'www.techsolutions.mx',
      descripcion: 'Empresa líder en desarrollo de software empresarial'
    },
    {
      correo: 'contacto@industriasmex.com',
      nombre_contacto: 'Jorge Ramírez Soto',
      nombre_empresa: 'Industrias Mexicanas S.A.',
      rfc: 'IME150620CD2',
      giro: 'Manufactura Industrial',
      direccion: 'Parque Industrial Norte 456',
      ciudad: 'Yautepec',
      estado: 'Morelos',
      codigo_postal: '62730',
      sitio_web: 'www.industriasmex.com',
      descripcion: 'Manufactura de componentes electrónicos y mecánicos'
    },
    {
      correo: 'talento@constructoramorelos.mx',
      nombre_contacto: 'Patricia Vázquez Luna',
      nombre_empresa: 'Constructora Morelos',
      rfc: 'CMO170925EF3',
      giro: 'Construcción',
      direccion: 'Blvd. Principal 789',
      ciudad: 'Cuautla',
      estado: 'Morelos',
      codigo_postal: '62745',
      sitio_web: 'www.constructoramorelos.mx',
      descripcion: 'Construcción de infraestructura civil y comercial'
    },
    {
      correo: 'rrhh@consultoriafiscal.com',
      nombre_contacto: 'Alejandro Torres Medina',
      nombre_empresa: 'Consultoría Fiscal Integral',
      rfc: 'CFI190210GH4',
      giro: 'Consultoría',
      direccion: 'Centro Empresarial 321',
      ciudad: 'Cuautla',
      estado: 'Morelos',
      codigo_postal: '62741',
      descripcion: 'Asesoría contable y fiscal para empresas'
    }
  ]

  const empresasCreadas = []
  for (const empresa of empresas) {
    const user = await prisma.usuario.create({
      data: {
        correo_electronico: empresa.correo,
        contrasena_hash: empresaPassword,
        nombre_completo: empresa.nombre_contacto,
        tipo_usuario: 'EMPRESA',
        telefono: `777${Math.floor(1000000 + Math.random() * 9000000)}`,
        verificado: true,
        empresa: {
          create: {
            nombre_empresa: empresa.nombre_empresa,
            rfc: empresa.rfc,
            giro_empresarial: empresa.giro,
            direccion: empresa.direccion,
            ciudad: empresa.ciudad,
            estado: empresa.estado,
            codigo_postal: empresa.codigo_postal,
            sitio_web: empresa.sitio_web || null,
            descripcion: empresa.descripcion,
            verificada: true
          }
        }
      },
      include: {
        empresa: true
      }
    })
    empresasCreadas.push(user)
  }

  // Crear Vacantes
  const vacantes = [
    {
      empresa_index: 0, // Tech Solutions
      titulo: 'Desarrollador Web Jr - Servicio Social',
      descripcion: 'Buscamos estudiantes de ISC para realizar su servicio social apoyando en el desarrollo de aplicaciones web con React y Node.js',
      tipo_vacante: 'SERVICIO_SOCIAL' as const,
      carreras: ['ISC'],
      requisitos: 'Conocimientos básicos en HTML, CSS, JavaScript. Deseable conocimiento en React.',
      salario_min: 0,
      salario_max: 0,
      ubicacion: 'Cuautla, Morelos',
      modalidad: 'HIBRIDO' as const,
      vacantes_disponibles: 3,
      horario: 'Lunes a Viernes 9:00 - 14:00',
      beneficios: 'Capacitación constante, ambiente laboral agradable, posibilidad de contratación',
      contacto_nombre: 'Laura Méndez',
      contacto_email: 'rh@techsolutions.com.mx',
      contacto_telefono: '7771234567'
    },
    {
      empresa_index: 0, // Tech Solutions
      titulo: 'Residencia Profesional - Desarrollo de Software',
      descripcion: 'Proyecto de desarrollo de sistema ERP para gestión empresarial. Excelente oportunidad para aplicar conocimientos en desarrollo full-stack',
      tipo_vacante: 'RESIDENCIA_PROFESIONAL' as const,
      carreras: ['ISC', 'IM'],
      requisitos: 'Estudiante de último semestre, conocimientos en bases de datos, programación orientada a objetos, frameworks modernos',
      salario_min: 3000,
      salario_max: 5000,
      ubicacion: 'Cuautla, Morelos',
      modalidad: 'PRESENCIAL' as const,
      vacantes_disponibles: 2,
      horario: 'Lunes a Viernes 8:00 - 17:00',
      beneficios: 'Beca económica, capacitación especializada, carta de recomendación',
      contacto_nombre: 'Laura Méndez',
      contacto_email: 'rh@techsolutions.com.mx',
      contacto_telefono: '7771234567'
    },
    {
      empresa_index: 1, // Industrias Mexicanas
      titulo: 'Ingeniero de Procesos - Empleo',
      descripcion: 'Buscamos Ingeniero Industrial para optimización de procesos productivos en planta de manufactura',
      tipo_vacante: 'EMPLEO' as const,
      carreras: ['II', 'IM'],
      requisitos: 'Título profesional, experiencia mínima 1 año, conocimiento en Lean Manufacturing, Six Sigma deseable',
      salario_min: 15000,
      salario_max: 20000,
      ubicacion: 'Yautepec, Morelos',
      modalidad: 'PRESENCIAL' as const,
      vacantes_disponibles: 1,
      horario: 'Lunes a Viernes 7:00 - 17:00, Sábados 7:00 - 12:00',
      beneficios: 'Prestaciones de ley, seguro de gastos médicos mayores, vales de despensa, bonos por productividad',
      contacto_nombre: 'Jorge Ramírez',
      contacto_email: 'contacto@industriasmex.com',
      contacto_telefono: '7352468135'
    },
    {
      empresa_index: 1, // Industrias Mexicanas
      titulo: 'Prácticas Profesionales - Electrónica',
      descripcion: 'Programa de prácticas en área de mantenimiento electrónico y automatización industrial',
      tipo_vacante: 'PRACTICAS' as const,
      carreras: ['IE', 'IM'],
      requisitos: 'Estudiantes de 6to semestre en adelante, conocimientos en PLC, electrónica de potencia',
      salario_min: 2000,
      salario_max: 3000,
      ubicacion: 'Yautepec, Morelos',
      modalidad: 'PRESENCIAL' as const,
      vacantes_disponibles: 4,
      horario: 'Lunes a Viernes 14:00 - 18:00',
      beneficios: 'Apoyo económico, transporte, comedor subsidiado',
      contacto_nombre: 'Jorge Ramírez',
      contacto_email: 'contacto@industriasmex.com',
      contacto_telefono: '7352468135'
    },
    {
      empresa_index: 2, // Constructora Morelos
      titulo: 'Residente de Obra Jr - Residencia Profesional',
      descripcion: 'Proyecto de construcción de plaza comercial, excelente oportunidad para aplicar conocimientos en supervisión de obra',
      tipo_vacante: 'RESIDENCIA_PROFESIONAL' as const,
      carreras: ['IC'],
      requisitos: 'Estudiante de Ingeniería Civil último semestre, AutoCAD, conocimientos en normativa de construcción',
      salario_min: 4000,
      salario_max: 6000,
      ubicacion: 'Cuautla, Morelos',
      modalidad: 'PRESENCIAL' as const,
      vacantes_disponibles: 2,
      horario: 'Lunes a Sábado 7:00 - 15:00',
      beneficios: 'Beca económica, equipo de seguridad, capacitación en campo',
      contacto_nombre: 'Patricia Vázquez',
      contacto_email: 'talento@constructoramorelos.mx',
      contacto_telefono: '7359876543'
    },
    {
      empresa_index: 3, // Consultoría Fiscal
      titulo: 'Auxiliar Contable - Servicio Social',
      descripcion: 'Apoyo en actividades contables y fiscales, manejo de sistemas contables, elaboración de declaraciones',
      tipo_vacante: 'SERVICIO_SOCIAL' as const,
      carreras: ['CP', 'IGE'],
      requisitos: 'Estudiante de Contaduría o Gestión Empresarial, Excel intermedio, conocimientos básicos de contabilidad',
      salario_min: 0,
      salario_max: 0,
      ubicacion: 'Cuautla, Morelos',
      modalidad: 'PRESENCIAL' as const,
      vacantes_disponibles: 3,
      horario: 'Lunes a Viernes 9:00 - 14:00',
      beneficios: 'Capacitación en software contable, ambiente profesional, flexibilidad de horario',
      contacto_nombre: 'Alejandro Torres',
      contacto_email: 'rrhh@consultoriafiscal.com',
      contacto_telefono: '7351112233'
    },
    {
      empresa_index: 0, // Tech Solutions
      titulo: 'Desarrollador Full Stack - Empleo',
      descripcion: 'Buscamos desarrollador con experiencia en tecnologías web modernas para unirse a nuestro equipo de desarrollo',
      tipo_vacante: 'EMPLEO' as const,
      carreras: ['ISC'],
      requisitos: 'Título profesional, 2 años de experiencia, dominio de React, Node.js, bases de datos SQL y NoSQL',
      salario_min: 20000,
      salario_max: 30000,
      ubicacion: 'Cuautla, Morelos',
      modalidad: 'HIBRIDO' as const,
      vacantes_disponibles: 1,
      horario: 'Lunes a Viernes 9:00 - 18:00',
      beneficios: 'Prestaciones superiores, home office, capacitación constante, bonos por desempeño',
      contacto_nombre: 'Laura Méndez',
      contacto_email: 'rh@techsolutions.com.mx',
      contacto_telefono: '7771234567'
    }
  ]

  const vacantesCreadas = []
  for (const vacante of vacantes) {
    const empresa = empresasCreadas[vacante.empresa_index]
    const adminAprobador = Math.random() > 0.5 ? admin1 : admin2
    
    const nuevaVacante = await prisma.vacante.create({
      data: {
        id_usuario_publicador: empresa.id_usuario,
        id_empresa: empresa.empresa!.id_empresa,
        id_admin_aprobador: adminAprobador.administrador?.id_administrador,
        titulo: vacante.titulo,
        descripcion: vacante.descripcion,
        tipo_vacante: vacante.tipo_vacante,
        carreras_aplicables: JSON.stringify(vacante.carreras),
        requisitos: vacante.requisitos,
        salario_min: vacante.salario_min,
        salario_max: vacante.salario_max,
        ubicacion: vacante.ubicacion,
        modalidad: vacante.modalidad,
        estado: 'APROBADA',
        vacantes_disponibles: vacante.vacantes_disponibles,
        horario: vacante.horario,
        beneficios: vacante.beneficios,
        contacto_nombre: vacante.contacto_nombre,
        contacto_email: vacante.contacto_email,
        contacto_telefono: vacante.contacto_telefono,
        vistas: Math.floor(Math.random() * 100) + 10,
        fecha_inicio: new Date(),
        fecha_fin: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) // 60 días después
      }
    })
    vacantesCreadas.push(nuevaVacante)
  }

  // Crear algunas solicitudes de ejemplo
  const solicitudes = [
    {
      alumno_index: 0, // Daniel - ISC
      vacante_index: 0, // Servicio Social Tech Solutions
      estado: 'APROBADA' as const,
      carta: 'Me interesa mucho esta oportunidad para realizar mi servicio social...'
    },
    {
      alumno_index: 1, // María - IGE
      vacante_index: 5, // Servicio Social Consultoría
      estado: 'PENDIENTE' as const,
      carta: 'Considero que mi perfil se adapta perfectamente a los requisitos...'
    },
    {
      alumno_index: 2, // Carlos - IM
      vacante_index: 3, // Prácticas Industrias
      estado: 'EN_REVISION' as const,
      carta: 'Tengo gran interés en el área de automatización industrial...'
    },
    {
      alumno_index: 6, // Roberto - IC
      vacante_index: 4, // Residencia Constructora
      estado: 'APROBADA' as const,
      carta: 'Mi experiencia en proyectos de construcción me hace ideal para esta posición...'
    }
  ]

  for (const solicitud of solicitudes) {
    const alumno = alumnosCreados[solicitud.alumno_index]
    const vacante = vacantesCreadas[solicitud.vacante_index]
    
    await prisma.solicitud.create({
      data: {
        id_vacante: vacante.id_vacante,
        id_usuario_solicitante: alumno.id_usuario,
        id_alumno: alumno.alumno!.id_alumno,
        estado_solicitud: solicitud.estado,
        carta_presentacion: solicitud.carta,
        fecha_respuesta: solicitud.estado === 'APROBADA' ? new Date() : null
      }
    })
  }

  // Crear notificaciones de ejemplo
  const notificaciones = [
    {
      usuario_id: alumnosCreados[0].id_usuario,
      tipo: 'CAMBIO_ESTADO_SOLICITUD' as const,
      titulo: 'Solicitud Aprobada',
      mensaje: 'Tu solicitud para el servicio social en Tech Solutions ha sido aprobada'
    },
    {
      usuario_id: empresasCreadas[0].id_usuario,
      tipo: 'NUEVA_SOLICITUD' as const,
      titulo: 'Nueva Solicitud Recibida',
      mensaje: 'Has recibido una nueva solicitud para la vacante de Desarrollador Web Jr'
    },
    {
      usuario_id: alumnosCreados[1].id_usuario,
      tipo: 'NUEVA_VACANTE' as const,
      titulo: 'Nueva Vacante Disponible',
      mensaje: 'Se ha publicado una nueva vacante que podría interesarte'
    }
  ]

  for (const notif of notificaciones) {
    await prisma.notificacion.create({
      data: {
        id_usuario: notif.usuario_id,
        tipo_notificacion: notif.tipo,
        titulo: notif.titulo,
        mensaje: notif.mensaje,
        leida: false
      }
    })
  }

  console.log('Seed completado exitosamente!')
  console.log(`
    ✅ Creados:
    - ${2} Administradores
    - ${alumnos.length} Alumnos
    - ${empresas.length} Empresas
    - ${vacantes.length} Vacantes
    - ${solicitudes.length} Solicitudes
    - ${notificaciones.length} Notificaciones
    
    🔑 Credenciales de prueba:
    - Admin: admin@cuautla.tecnm.mx / Admin123!
    - Alumno: 22680184@cuautla.tecnm.mx / Alumno123!
    - Empresa: rh@techsolutions.com.mx / Empresa123!
  `)
}

main()
  .catch((e) => {
    console.error('Error en seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
