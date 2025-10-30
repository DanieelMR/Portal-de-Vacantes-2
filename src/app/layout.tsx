import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Portal de Vacantes - Instituto Tecnológico de Cuautla',
  description: 'Plataforma de gestión de vacantes para servicio social, residencias profesionales y ofertas laborales del Instituto Tecnológico de Cuautla',
  keywords: 'ITC, vacantes, empleo, servicio social, residencias profesionales, Instituto Tecnológico de Cuautla',
  authors: [{ name: 'ITC' }],
  viewport: 'width=device-width, initial-scale=1',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        {children}
        <Toaster 
          richColors 
          position="top-right" 
          toastOptions={{
            style: {
              background: '#fff',
              color: '#0066CC',
              border: '1px solid #E6F0FF',
            },
          }}
        />
      </body>
    </html>
  )
}
