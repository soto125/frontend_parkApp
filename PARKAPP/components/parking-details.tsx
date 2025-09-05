'use client'

import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { MapPin, Clock, Star, Heart, Navigation, Car, Shield, Zap, PawPrint, Camera, Bus, MessageSquare, Send } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'
import { favoritesApi } from '@/lib/api'

interface ParkingDetailsProps {
  parking: any
  onClose: () => void
  onReserve: () => void
}

export default function ParkingDetails({ parking, onClose, onReserve }: ParkingDetailsProps) {
  const [isFavorite, setIsFavorite] = useState(false)
  const [showReviews, setShowReviews] = useState(false)
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' })
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const { toast } = useToast()
  const { user } = useAuth()

  // Normalize fields from backend/mocks
  const images: string[] = Array.isArray((parking as any)?.images)
    ? (parking as any).images
    : ((parking as any)?.imageUrl ? [(parking as any).imageUrl] : ["/placeholder.svg"]) 
  const safeImage = images[activeImageIndex] ?? images[0]
  const hourlyRate = Number((parking as any)?.hourlyRate ?? (parking as any)?.price ?? 0)
  const availableSpaces = Number((parking as any)?.availableSpaces ?? (parking as any)?.availableSpots ?? 0)
  const totalSpaces = Number((parking as any)?.totalSpaces ?? (parking as any)?.totalSpots ?? 0)
  const scheduleText = (parking as any)?.schedule 
    ?? (((parking as any)?.openingTime && (parking as any)?.closingTime)
      ? `${(parking as any).openingTime} - ${(parking as any).closingTime}`
      : 'No disponible')
  const rating = Number((parking as any)?.averageRating ?? (parking as any)?.rating ?? 0)
  const reviewCount = Number((parking as any)?.reviewCount ?? 0)
  const parkingType = (parking as any)?.type ?? 'public'

  const reviews = [
    {
      id: 1,
      user: "María González",
      rating: 5,
      comment: "Excelente parqueadero, muy seguro y bien ubicado. El personal es muy amable.",
      date: "2024-01-10"
    },
    {
      id: 2,
      user: "Carlos Rodríguez",
      rating: 4,
      comment: "Buen servicio, aunque a veces está muy lleno en horas pico.",
      date: "2024-01-08"
    },
    {
      id: 3,
      user: "Ana Martínez",
      rating: 5,
      comment: "Perfecto para ir de compras al centro comercial. Precios justos.",
      date: "2024-01-05"
    }
  ]

  const features = [
    { key: 'covered', icon: Shield, label: 'Cubierto' },
    { key: 'security', icon: Shield, label: 'Seguridad 24h' },
    { key: 'electric_charging', icon: Zap, label: 'Carga eléctrica' },
    { key: 'pets_allowed', icon: PawPrint, label: 'Mascotas permitidas' },
    { key: 'valet', icon: Car, label: 'Servicio valet' }
  ]
  
  // Initialize favorite state from backend
  useEffect(() => {
    const initFav = async () => {
      try {
        if (!user?.id || !(parking as any)?.id) return
        const res = await favoritesApi.isFavorite(user.id, (parking as any).id)
        setIsFavorite(!!res?.favorite)
      } catch {}
    }
    initFav()
  }, [user?.id, (parking as any)?.id])

  const toggleFavorite = async () => {
    if (!user?.id || !(parking as any)?.id) {
      toast({ title: 'Inicia sesión', description: 'Debes iniciar sesión para usar favoritos', variant: 'destructive' })
      return
    }
    try {
      if (isFavorite) {
        await favoritesApi.remove(user.id, (parking as any).id)
        setIsFavorite(false)
        toast({ title: 'Eliminado de favoritos', description: 'El parqueadero fue eliminado de tu lista' })
      } else {
        await favoritesApi.add(user.id, (parking as any).id)
        setIsFavorite(true)
        toast({ title: 'Agregado a favoritos', description: 'El parqueadero fue agregado a tu lista' })
      }
    } catch (err) {
      // Fallback localStorage toggle
      try {
        const key = `parkapp_favorites_${user.id}`
        const raw = localStorage.getItem(key)
        const arr = raw ? JSON.parse(raw) : []
        const pid = (parking as any).id
        const idx = Array.isArray(arr) ? arr.indexOf(pid) : -1
        if (idx >= 0) { arr.splice(idx, 1); setIsFavorite(false) } else { arr.push(pid); setIsFavorite(true) }
        localStorage.setItem(key, JSON.stringify(arr))
      } catch {}
    }
  }

  const submitReview = () => {
    if (!newReview.comment.trim()) {
      toast({
        title: "Error",
        description: "Por favor escribe un comentario",
        variant: "destructive"
      })
      return
    }

    toast({
      title: "Reseña enviada",
      description: "Tu reseña ha sido publicada exitosamente"
    })
    setNewReview({ rating: 5, comment: '' })
  }

  const navigateToParking = () => {
    const address = encodeURIComponent(parking.address)
    const url = `https://www.google.com/maps/dir/?api=1&destination=${address}&travelmode=driving`
    window.open(url, '_blank')
    
    toast({
      title: "🧭 Navegando...",
      description: `Te estamos llevando a ${parking.name}`
    })
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{parking.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Images */}
          <div className="relative">
            <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
              <img
                src={safeImage}
                alt={`${parking.name} - Imagen ${activeImageIndex + 1}`}
                className="w-full h-full object-cover"
              />
            </div>
      {images.length > 1 && (
              <div className="flex gap-2 mt-2">
        {images.map((_: any, index: any) => (
                  <button
                    key={index}
                    onClick={() => setActiveImageIndex(index)}
                    className={`w-16 h-12 rounded border-2 overflow-hidden ${
                      index === activeImageIndex ? 'border-[#3BAA6D]' : 'border-gray-300'
                    }`}
                  >
                    <img
            src={images[index] || "/placeholder.svg"}
                      alt={`Miniatura ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600">{parking.address}</span>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {(parking as any)?.timeToArrive ?? ''}
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  {rating} ({reviewCount || reviews.length} reseñas)
                </span>
              </div>
              <p className="text-gray-700 mb-4">{parking.description}</p>
            </div>
            <div className="text-right ml-4">
              <div className="text-3xl font-bold text-[#3BAA6D] mb-1">
                ${hourlyRate.toLocaleString()}
              </div>
              <div className="text-sm text-gray-500">por hora</div>
            </div>
          </div>

          {/* Features */}
          <div>
            <h3 className="font-semibold mb-3">Características</h3>
            <div className="flex flex-wrap gap-2">
              <Badge variant={parkingType === 'public' ? 'secondary' : 'default'}>
                {parkingType === 'public' ? 'Público' : 'Privado'}
              </Badge>
              {features.map((feature) => {
                const feats = Array.isArray((parking as any)?.features) ? (parking as any).features : []
                if (feats.includes(feature.key)) {
                  const Icon = feature.icon
                  return (
                    <Badge key={feature.key} variant="outline" className="flex items-center gap-1">
                      <Icon className="w-3 h-3" />
                      {feature.label}
                    </Badge>
                  )
                }
                return null
              })}
            </div>
          </div>

          {/* Availability */}
          <Card>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-medium">Disponibilidad</h4>
                  <p className="text-sm text-gray-600">Espacios libres ahora</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-[#3BAA6D]">{availableSpaces}</div>
                  <div className="text-sm text-gray-500">
                    de {totalSpaces} espacios
                  </div>
                </div>
              </div>
              <div className="mt-3 bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-[#3BAA6D] h-2 rounded-full"
                  style={{ width: `${(availableSpaces / Math.max(1, totalSpaces)) * 100}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Schedule and Restrictions */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Horarios
                </h4>
                <p className="text-sm text-gray-600">{scheduleText}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Restricciones
                </h4>
                <p className="text-sm text-gray-600">{(parking as any)?.restrictions ?? '—'}</p>
              </CardContent>
            </Card>
          </div>

          {/* Public Transport */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Bus className="w-4 h-4" />
                Transporte Público Cercano
              </h4>
              <p className="text-sm text-gray-600">{(parking as any)?.publicTransport ?? '—'}</p>
            </CardContent>
          </Card>

          {/* Reviews Section */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold">Reseñas ({reviews.length})</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowReviews(!showReviews)}
              >
                {showReviews ? 'Ocultar' : 'Ver todas'}
              </Button>
            </div>

            {/* Add Review */}
            <Card className="mb-4">
              <CardContent className="p-4">
                <h4 className="font-medium mb-3">Deja tu reseña</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">Calificación</label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setNewReview({...newReview, rating: star})}
                          className="p-1"
                        >
                          <Star 
                            className={`w-5 h-5 ${
                              star <= newReview.rating 
                                ? 'fill-yellow-400 text-yellow-400' 
                                : 'text-gray-300'
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Comentario</label>
                    <Textarea
                      placeholder="Comparte tu experiencia..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                      rows={3}
                    />
                  </div>
                  <Button
                    onClick={submitReview}
                    size="sm"
                    className="bg-[#3BAA6D] hover:bg-[#2d8f5a]"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Enviar Reseña
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Reviews List */}
            {showReviews && (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <Card key={review.id}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h5 className="font-medium">{review.user}</h5>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= review.rating
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <span className="text-sm text-gray-500">{review.date}</span>
                      </div>
                      <p className="text-sm text-gray-700">{review.comment}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={toggleFavorite}
              className="flex items-center gap-2"
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-red-500 text-red-500' : ''}`} />
              {isFavorite ? 'En Favoritos' : 'Agregar a Favoritos'}
            </Button>
            
            <Button
              variant="outline"
              onClick={navigateToParking}
              className="flex items-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              Cómo llegar
            </Button>
            
            <Button
              onClick={onReserve}
              className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a]"
            >
              Reservar Ahora
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
