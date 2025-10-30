import nodemailer from 'nodemailer'

// Configurar el transporte de correo
const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: process.env.EMAIL_SERVER_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_SERVER_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD
  }
})

/**
 * Plantilla HTML para correos
 */
function plantilla_html(titulo: string, contenido: string, footer?: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${titulo}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          background-color: #f4f4f4;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 600px;
          margin: 40px auto;
          background: white;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
          background: linear-gradient(135deg, #0066CC 0%, #00A8E8 100%);
          color: white;
          padding: 30px;
          text-align: center;
        }
        .header h1 {
          margin: 0;
          font-size: 24px;
        }
        .content {
          padding: 30px;
        }
        .code-box {
          background: #f8f9fa;
          border: 2px solid #0066CC;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
          margin: 20px 0;
        }
        .code {
          font-size: 32px;
          font-weight: bold;
          color: #0066CC;
          letter-spacing: 5px;
        }
        .button {
          display: inline-block;
          padding: 12px 30px;
          background: #0066CC;
          color: white;
          text-decoration: none;
          border-radius: 5px;
          margin: 20px 0;
        }
        .footer {
          background: #f8f9fa;
          padding: 20px;
          text-align: center;
          font-size: 12px;
          color: #666;
        }
        .logo-container {
          margin-bottom: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Portal de Vacantes ITC</h1>
          <p style="margin: 5px 0; opacity: 0.9;">Instituto Tecnológico de Cuautla</p>
        </div>
        <div class="content">
          ${contenido}
        </div>
        <div class="footer">
          ${footer || '<p>Este es un correo automático, por favor no respondas a este mensaje.</p>'}
          <p>© 2024 Instituto Tecnológico de Cuautla. Todos los derechos reservados.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

/**
 * Enviar correo de verificación con código
 */
export async function enviar_correo_verificacion(correo: string, codigo: string): Promise<void> {
  const contenido = `
    <h2>¡Bienvenido al Portal de Vacantes del ITC!</h2>
    <p>Gracias por registrarte en nuestra plataforma. Para completar tu registro, por favor verifica tu correo electrónico.</p>
    <div class="code-box">
      <p style="margin: 0 0 10px 0; color: #666;">Tu código de verificación es:</p>
      <div class="code">${codigo}</div>
      <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">Este código expirará en 15 minutos</p>
    </div>
    <p>Si no solicitaste este registro, puedes ignorar este correo.</p>
  `

  const mailOptions = {
    from: `"Portal de Vacantes ITC" <${process.env.EMAIL_FROM}>`,
    to: correo,
    subject: 'Verifica tu cuenta - Portal de Vacantes ITC',
    html: plantilla_html('Verificación de Cuenta', contenido)
  }

  await transporter.sendMail(mailOptions)
}

/**
 * Enviar correo de recuperación de contraseña
 */
export async function enviar_correo_recuperacion(correo: string, token: string): Promise<void> {
  const url_recuperacion = `${process.env.NEXTAUTH_URL}/recuperar-contrasena?token=${token}`
  
  const contenido = `
    <h2>Recuperación de Contraseña</h2>
    <p>Hemos recibido una solicitud para restablecer tu contraseña en el Portal de Vacantes del ITC.</p>
    <p>Para crear una nueva contraseña, haz clic en el siguiente enlace:</p>
    <div style="text-align: center;">
      <a href="${url_recuperacion}" class="button">Restablecer Contraseña</a>
    </div>
    <p style="font-size: 14px; color: #666; margin-top: 20px;">
      O copia y pega este enlace en tu navegador:<br>
      <code style="background: #f8f9fa; padding: 5px; display: inline-block; margin-top: 5px;">
        ${url_recuperacion}
      </code>
    </p>
    <p><strong>Este enlace expirará en 1 hora.</strong></p>
    <p>Si no solicitaste restablecer tu contraseña, puedes ignorar este correo de manera segura.</p>
  `

  const mailOptions = {
    from: `"Portal de Vacantes ITC" <${process.env.EMAIL_FROM}>`,
    to: correo,
    subject: 'Recuperación de Contraseña - Portal de Vacantes ITC',
    html: plantilla_html('Recuperación de Contraseña', contenido)
  }

  await transporter.sendMail(mailOptions)
}

/**
 * Enviar notificación de nueva solicitud a empresa
 */
export async function enviar_notificacion_nueva_solicitud(
  correo_empresa: string,
  nombre_vacante: string,
  nombre_solicitante: string
): Promise<void> {
  const contenido = `
    <h2>Nueva Solicitud Recibida</h2>
    <p>Has recibido una nueva solicitud para la vacante:</p>
    <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
      <h3 style="color: #0066CC; margin: 0 0 10px 0;">${nombre_vacante}</h3>
      <p style="margin: 5px 0;"><strong>Solicitante:</strong> ${nombre_solicitante}</p>
    </div>
    <p>Ingresa a tu cuenta para revisar los detalles de la solicitud.</p>
    <div style="text-align: center;">
      <a href="${process.env.NEXTAUTH_URL}/dashboard" class="button">Ver Solicitud</a>
    </div>
  `

  const mailOptions = {
    from: `"Portal de Vacantes ITC" <${process.env.EMAIL_FROM}>`,
    to: correo_empresa,
    subject: `Nueva solicitud para: ${nombre_vacante}`,
    html: plantilla_html('Nueva Solicitud', contenido)
  }

  await transporter.sendMail(mailOptions)
}

/**
 * Enviar notificación de cambio de estado de solicitud
 */
export async function enviar_notificacion_cambio_estado(
  correo_alumno: string,
  nombre_vacante: string,
  nuevo_estado: string,
  mensaje_adicional?: string
): Promise<void> {
  const estado_texto = {
    'APROBADA': 'aprobada',
    'RECHAZADA': 'rechazada',
    'EN_REVISION': 'en revisión'
  }[nuevo_estado] || nuevo_estado.toLowerCase()

  const color_estado = {
    'APROBADA': '#28a745',
    'RECHAZADA': '#dc3545',
    'EN_REVISION': '#ffc107'
  }[nuevo_estado] || '#6c757d'

  const contenido = `
    <h2>Actualización de tu Solicitud</h2>
    <p>Tu solicitud para la vacante <strong>${nombre_vacante}</strong> ha sido:</p>
    <div style="text-align: center; margin: 30px 0;">
      <span style="
        display: inline-block;
        padding: 10px 30px;
        background: ${color_estado};
        color: white;
        border-radius: 25px;
        font-size: 18px;
        font-weight: bold;
      ">${estado_texto.toUpperCase()}</span>
    </div>
    ${mensaje_adicional ? `
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0;"><strong>Mensaje del evaluador:</strong></p>
        <p style="margin: 10px 0 0 0;">${mensaje_adicional}</p>
      </div>
    ` : ''}
    <p>Puedes ver más detalles ingresando a tu cuenta.</p>
    <div style="text-align: center;">
      <a href="${process.env.NEXTAUTH_URL}/dashboard" class="button">Ver Detalles</a>
    </div>
  `

  const mailOptions = {
    from: `"Portal de Vacantes ITC" <${process.env.EMAIL_FROM}>`,
    to: correo_alumno,
    subject: `Tu solicitud ha sido ${estado_texto} - ${nombre_vacante}`,
    html: plantilla_html('Estado de Solicitud', contenido)
  }

  await transporter.sendMail(mailOptions)
}

/**
 * Verificar la configuración del servidor de correo
 */
export async function verificar_configuracion_correo(): Promise<boolean> {
  try {
    await transporter.verify()
    console.log('Servidor de correo configurado correctamente')
    return true
  } catch (error) {
    console.error('Error en la configuración del servidor de correo:', error)
    return false
  }
}
