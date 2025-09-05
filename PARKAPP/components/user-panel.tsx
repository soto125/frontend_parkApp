'use client'

import { useEffect, useMemo, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { User, Mail, History, Heart, MessageSquare, Settings, LogOut, Info, HelpCircle, Star, MapPin, Clock, Shield, Trash2, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { favoritesApi } from '@/lib/api'
import { useUserReservations } from '@/hooks/use-reservations'
import { useToast } from '@/hooks/use-toast'

interface UserPanelProps {
  isOpen: boolean
  onClose: () => void
}

export default function UserPanel({ isOpen, onClose }: UserPanelProps) {
  const [activeSection, setActiveSection] = useState('profile')
  const [showChangePassword, setShowChangePassword] = useState(false)
  const [passwordData, setPasswordData] = useState({
    current: '',
    new: '',
    confirm: ''
  })
  const [complaintData, setComplaintData] = useState({
    subject: '',
    message: ''
  })
  const [feedbackData, setFeedbackData] = useState({
    rating: 5,
    message: ''
  })
  
  const { user, logout } = useAuth()
  const { reservations, loading } = useUserReservations(user?.id || '')
  const [favoritesCount, setFavoritesCount] = useState(0)

  useEffect(() => {
    const loadFavs = async () => {
      if (!user?.id) { setFavoritesCount(0); return }
      try {
        const count = await favoritesApi.countByUser(user.id)
        setFavoritesCount(Number(count) || 0)
      } catch (e) {
        // Fallback localStorage if backend not available
        try {
          const raw = localStorage.getItem(`parkapp_favorites_${user.id}`)
          const arr = raw ? JSON.parse(raw) : []
          setFavoritesCount(Array.isArray(arr) ? arr.length : 0)
        } catch { setFavoritesCount(0) }
      }
    }
    loadFavs()
  }, [user?.id])

  const completedReservations = useMemo(() => {
    return (reservations || []).filter(r => (r as any)?.status === 'COMPLETED')
  }, [reservations])
  const { toast } = useToast()

  // Helper to format backend reservation into display fields
  const formatReservation = (r: any) => {
    const start = r.startTime ? new Date(r.startTime) : null
    const end = r.endTime ? new Date(r.endTime) : null
    const date = start ? start.toISOString().slice(0,10) : ''
    const pad = (n: number) => String(n).padStart(2, '0')
    const time = (start && end)
      ? `${pad(start.getHours())}:${pad(start.getMinutes())} - ${pad(end.getHours())}:${pad(end.getMinutes())}`
      : ''
    const total = Number((r as any)?.totalAmount ?? (r as any)?.totalPrice ?? 0)
    const status: string = (r.status || '').toString().toUpperCase()
    return {
      id: String(r.id),
      parking: r.parkingName || '—',
      address: r.parkingAddress || '—',
      date,
      time,
      status,
      total,
      code: String(r.id).slice(0, 10).toUpperCase(),
    }
  }

  const favoritesParkings: any[] = [] // Future: load real favorites when backend supports it

  const handleChangePassword = () => {
    if (passwordData.new !== passwordData.confirm) {
      toast({
        title: "Error",
        description: "Las contraseñas no coinciden",
        variant: "destructive"
      })
      return
    }

    if (passwordData.new.length < 8) {
      toast({
        title: "Error",
        description: "La nueva contraseña debe tener al menos 8 caracteres",
        variant: "destructive"
      })
      return
    }

    toast({
      title: "Contraseña actualizada",
      description: "Tu contraseña ha sido cambiada exitosamente"
    })
    setShowChangePassword(false)
    setPasswordData({ current: '', new: '', confirm: '' })
  }

  const handleComplaint = () => {
    if (!complaintData.subject || !complaintData.message) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos",
        variant: "destructive"
      })
      return
    }

    toast({
      title: "Queja enviada",
      description: "Hemos recibido tu queja y te contactaremos pronto"
    })
    setComplaintData({ subject: '', message: '' })
  }

  const handleFeedback = () => {
    toast({
      title: "Feedback enviado",
      description: "Gracias por tu retroalimentación"
    })
    setFeedbackData({ rating: 5, message: '' })
  }

  const handleDeleteAccount = () => {
    if (confirm('¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.')) {
      toast({
        title: "Cuenta eliminada",
        description: "Tu cuenta ha sido eliminada exitosamente"
      })
      logout()
      onClose()
    }
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="space-y-4">
            <div className="text-center pb-4 border-b">
              <div className="w-20 h-20 bg-[#3BAA6D] rounded-full flex items-center justify-center mx-auto mb-3">
                <User className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-xl font-semibold">{user?.name || 'Usuario'}</h3>
              <p className="text-gray-600">{user?.email}</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>Reservas completadas</span>
                <span className="font-semibold">{completedReservations.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>Parqueaderos favoritos</span>
                <span className="font-semibold">{favoritesCount}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span>Calificación promedio</span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-semibold">4.8</span>
                </div>
              </div>
            </div>
          </div>
        )

      case 'history':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Historial de Reservas</h3>
            {loading && <p className="text-sm text-gray-500">Cargando reservas...</p>}
            {!loading && (!reservations || reservations.length === 0) && (
              <p className="text-sm text-gray-500">No hay reservas registradas aún.</p>
            )}
            {!loading && (reservations || []).map(r => {
              const reservation = formatReservation(r)
              const statusClass = reservation.status === 'COMPLETED'
                ? 'bg-green-100 text-green-800'
                : reservation.status === 'CANCELLED'
                ? 'bg-red-100 text-red-800'
                : 'bg-yellow-100 text-yellow-800'
              const statusLabel = reservation.status === 'COMPLETED'
                ? 'Completada'
                : reservation.status === 'CANCELLED'
                ? 'Cancelada'
                : 'Pendiente'
              return (
                <Card key={reservation.id}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium">{reservation.parking}</h4>
                        <p className="text-sm text-gray-600">{reservation.address}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${statusClass}`}>
                        {statusLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <span>{reservation.date} • {reservation.time}</span>
                      <span className="font-semibold text-[#3BAA6D]">
                        ${reservation.total.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Código: {reservation.code}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )

      case 'favorites':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Parqueaderos Favoritos</h3>
            {favoritesParkings.map((parking) => (
              <Card key={parking.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-medium">{parking.name}</h4>
                      <p className="text-sm text-gray-600 mb-2">{parking.address}</p>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span>{parking.rating}</span>
                        </div>
                        <span className="text-[#3BAA6D] font-medium">
                          ${Number((parking as any)?.hourlyRate ?? (parking as any)?.price ?? 0).toLocaleString()}/hora
                        </span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )

      case 'complaints':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quejas y Sugerencias</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Asunto</label>
                <Input
                  placeholder="Describe brevemente tu queja"
                  value={complaintData.subject}
                  onChange={(e) => setComplaintData({...complaintData, subject: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Mensaje</label>
                <Textarea
                  placeholder="Describe detalladamente tu queja o sugerencia"
                  rows={4}
                  value={complaintData.message}
                  onChange={(e) => setComplaintData({...complaintData, message: e.target.value})}
                />
              </div>

              <Button 
                onClick={handleComplaint}
                className="w-full bg-[#3BAA6D] hover:bg-[#2d8f5a]"
              >
                Enviar Queja
              </Button>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Contacto Directo</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>soporte@parkapp.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 flex items-center justify-center text-xs">📞</span>
                  <span>5484131</span>
                </div>
              </div>
            </div>
          </div>
        )

      case 'feedback':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Feedback</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Calificación</label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setFeedbackData({...feedbackData, rating: star})}
                      className="p-1"
                    >
                      <Star 
                        className={`w-6 h-6 ${
                          star <= feedbackData.rating 
                            ? 'fill-yellow-400 text-yellow-400' 
                            : 'text-gray-300'
                        }`} 
                      />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Comentarios</label>
                <Textarea
                  placeholder="Cuéntanos sobre tu experiencia con ParkApp"
                  rows={4}
                  value={feedbackData.message}
                  onChange={(e) => setFeedbackData({...feedbackData, message: e.target.value})}
                />
              </div>

              <Button 
                onClick={handleFeedback}
                className="w-full bg-[#3BAA6D] hover:bg-[#2d8f5a]"
              >
                Enviar Feedback
              </Button>
            </div>
          </div>
        )

      case 'about':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Sobre Nosotros</h3>
            <div className="prose prose-sm">
              <p>
                Bienvenido a ParkApp, tu solución confiable para encontrar y gestionar 
                estacionamientos en entornos urbanos. Nuestra misión es hacer que estacionar 
                sea más fácil, rápido y conveniente para todos.
              </p>
              <p>
                Con ParkApp, puedes buscar parqueaderos cercanos, verificar disponibilidad 
                en tiempo real, reservar espacios y realizar pagos de manera segura.
              </p>
              <p>
                Utilizamos tecnología avanzada de localización y navegación para guiarte 
                directamente a tu destino, y nuestro sistema de calificaciones y comentarios 
                te ayuda a tomar decisiones informadas.
              </p>
              <p>
                Nos esforzamos por reducir el estrés de encontrar estacionamiento y contribuir 
                a una movilidad urbana más sostenible.
              </p>
              <p className="font-medium">
                Gracias por elegir ParkApp. Estamos comprometidos en mejorar tu experiencia 
                de estacionamiento.
              </p>
              <p className="text-sm text-gray-600">
                Saludos,<br />
                El Equipo de ParkApp
              </p>
            </div>
          </div>
        )

      case 'help':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Ayuda y Soporte</h3>
            <div className="prose prose-sm">
              <p>
                ¡Hola! Gracias por usar ParkApp. Si necesitas ayuda con la búsqueda y 
                reserva de estacionamientos, pagos, problemas técnicos o tienes alguna 
                sugerencia, contáctanos:
              </p>
              
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span className="font-medium">Correo:</span>
                  <span>soporte@parkapp.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-4 h-4 flex items-center justify-center text-xs">📞</span>
                  <span className="font-medium">Teléfono:</span>
                  <span>5484131</span>
                </div>
              </div>

              <p>
                Proporciónanos detalles específicos para asistirte mejor. ¡Estamos aquí 
                para ayudarte!
              </p>
              
              <p className="text-sm text-gray-600">
                Saludos,<br />
                El Equipo de Soporte de ParkApp
              </p>
            </div>
          </div>
        )

      case 'settings':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Configuración</h3>
            
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setShowChangePassword(true)}
              >
                <Shield className="w-4 h-4 mr-2" />
                Cambiar Contraseña
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setActiveSection('privacy')}
              >
                <Eye className="w-4 h-4 mr-2" />
                Política de Privacidad
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start text-red-600 hover:text-red-700"
                onClick={handleDeleteAccount}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Borrar Cuenta
              </Button>
            </div>

            {showChangePassword && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Cambiar Contraseña</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    type="password"
                    placeholder="Contraseña actual"
                    value={passwordData.current}
                    onChange={(e) => setPasswordData({...passwordData, current: e.target.value})}
                  />
                  <Input
                    type="password"
                    placeholder="Nueva contraseña (mín. 8 caracteres)"
                    value={passwordData.new}
                    onChange={(e) => setPasswordData({...passwordData, new: e.target.value})}
                  />
                  <Input
                    type="password"
                    placeholder="Confirmar nueva contraseña"
                    value={passwordData.confirm}
                    onChange={(e) => setPasswordData({...passwordData, confirm: e.target.value})}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowChangePassword(false)}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                    <Button
                      onClick={handleChangePassword}
                      className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a]"
                    >
                      Guardar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )

      case 'privacy':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Política de Privacidad</h3>
            <div className="prose prose-sm">
              <p>
                En ParkApp, valoramos su privacidad y seguridad. Recopilamos información 
                personal (nombre, correo electrónico, teléfono, datos de pago), información 
                de ubicación y datos técnicos para proporcionar y mejorar nuestros servicios.
              </p>
              <p>
                Utilizamos esta información para buscar y reservar espacios de estacionamiento, 
                procesar pagos, mejorar la experiencia del usuario y comunicar actualizaciones.
              </p>
              <p>
                Compartimos su información solo con proveedores de servicios esenciales y en 
                cumplimiento legal. Implementamos medidas de seguridad para proteger sus datos 
                y los retenemos mientras sea necesario para cumplir con nuestras obligaciones.
              </p>
              <p>
                Usted tiene derechos para acceder, corregir o eliminar su información personal 
                en cualquier momento.
              </p>
              <p>
                Para cualquier consulta sobre nuestra política de privacidad, puede contactarnos 
                en correo@parkapp.com.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => setActiveSection('settings')}
              className="w-full"
            >
              Volver a Configuración
            </Button>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold">
            Panel de Usuario
          </DialogTitle>
        </DialogHeader>

        <div className="flex h-96">
          {/* Sidebar */}
          <div className="w-48 border-r pr-4 space-y-2 overflow-y-auto">
            <Button
              variant={activeSection === 'profile' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('profile')}
            >
              <User className="w-4 h-4 mr-2" />
              Perfil
            </Button>
            
            <Button
              variant={activeSection === 'history' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('history')}
            >
              <History className="w-4 h-4 mr-2" />
              Historial
            </Button>
            
            <Button
              variant={activeSection === 'favorites' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('favorites')}
            >
              <Heart className="w-4 h-4 mr-2" />
              Favoritos
            </Button>
            
            <Button
              variant={activeSection === 'complaints' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('complaints')}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Quejas
            </Button>

            <Button
              variant={activeSection === 'feedback' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('feedback')}
            >
              <Star className="w-4 h-4 mr-2" />
              Feedback
            </Button>
            
            <Button
              variant={activeSection === 'about' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('about')}
            >
              <Info className="w-4 h-4 mr-2" />
              Sobre Nosotros
            </Button>
            
            <Button
              variant={activeSection === 'help' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('help')}
            >
              <HelpCircle className="w-4 h-4 mr-2" />
              Ayuda
            </Button>
            
            <Button
              variant={activeSection === 'settings' ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => setActiveSection('settings')}
            >
              <Settings className="w-4 h-4 mr-2" />
              Ajustes
            </Button>
            
            <Button
              variant="ghost"
              className="w-full justify-start text-red-600 hover:text-red-700"
              onClick={() => {
                logout()
                onClose()
              }}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>

          {/* Content */}
          <div className="flex-1 pl-4 overflow-y-auto">
            {renderContent()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
