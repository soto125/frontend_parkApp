"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Search, MapPin, Filter, Star, Clock, Car, Menu, Bell } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"
import { useParkings } from "@/hooks/use-parkings"
import { useUserReservations } from "@/hooks/use-reservations"
import { ParkingDto } from "@/lib/api"
import UserPanel from "@/components/user-panel"
import OwnerPanel from "@/components/owner-panel"
import ParkingMap from "@/components/parking-map"
import MapLeaflet from "@/components/map-leaflet"
import ReservationModal from "@/components/reservation-modal"
import ParkingDetails from "@/components/parking-details"
import NotificationPanel from "@/components/notification-panel"

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("")
  const [showUserPanel, setShowUserPanel] = useState(false)
  const [selectedParking, setSelectedParking] = useState<ParkingDto | null>(null)
  const [showReservation, setShowReservation] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    type: "all", // all, public, private
    maxPrice: 10000,
    features: [] as string[],
  })
  const [locationFilter, setLocationFilter] = useState<string | null>(null)

  const { user, logout } = useAuth()
  const { toast } = useToast()
  const { parkings, loading: parkingsLoading, searchParkings } = useParkings()
  const { reservations: userReservations } = useUserReservations(user?.id || '')

  // Filtered parkings based on search and filters
  const [filteredParkings, setFilteredParkings] = useState<ParkingDto[]>([])
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({ lat: 6.2442, lng: -75.5812 })

  useEffect(() => {
    if (!parkings) return

    // Fixed location coordinates map (must match backend mapping)
    const fixedCoords: Record<string, { lat: number; lng: number }> = {
      "El Poblado": { lat: 6.227259, lng: -75.57197 },
      "Laureles": { lat: 6.2419995, lng: -75.5958328 },
      "Envigado": { lat: 6.17591, lng: -75.59174 },
      "Itagüí": { lat: 6.18461, lng: -75.59913 },
      "Itagui": { lat: 6.18461, lng: -75.59913 },
      "Sabaneta": { lat: 6.15153, lng: -75.61657 },
      "Bello": { lat: 6.33732, lng: -75.55795 },
      "Caldas": { lat: 6.09106, lng: -75.63569 },
    }

    const within = (pLat?: number, pLng?: number, target?: { lat: number; lng: number }) => {
      if (!pLat && pLat !== 0) return false
      if (!pLng && pLng !== 0) return false
      if (!target) return true
      const EPS = 0.0005 // tolerance for decimal conversions
      return Math.abs(pLat - target.lat) <= EPS && Math.abs(pLng - target.lng) <= EPS
    }

    let filtered = parkings.filter(parking => {
      // Search filter
      const searchMatch = !searchQuery || 
        parking.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        parking.address.toLowerCase().includes(searchQuery.toLowerCase())

      // Price filter
      const priceMatch = parking.hourlyRate <= filters.maxPrice

      // Features filter
      const featuresMatch = filters.features.length === 0 || 
        filters.features.some(feature => parking.features.includes(feature))

  // Location fixed-coordinates filter
  const target = locationFilter ? fixedCoords[locationFilter] : undefined
      const coordMatch = target ? within(parking.latitude as any, parking.longitude as any, target) : true

      return searchMatch && priceMatch && featuresMatch && coordMatch
    })

    setFilteredParkings(filtered)
  }, [parkings, searchQuery, filters, locationFilter])

  // Fixed Label import and component structure
  const parkingData = [
    {
      id: 1,
      name: "Parqueadero Terminal del Norte",
      address: "Calle 78 #65-80, Medellín, Antioquia",
      neighborhood: "Terminal del Norte",
      zone: "norte",
      municipality: "Medellín",
      type: "public",
      price: 3000,
      rating: 4.2,
      distance: "2.5 km",
      timeToArrive: "8 min",
      availableSpots: 45,
      totalSpots: 100,
      features: ["24h", "security", "covered"],
      images: ["/parking-lot-terminal.png"],
      coordinates: { lat: 6.2742, lng: -75.5906 },
      description: "Parqueadero público del Terminal del Norte, ideal para viajeros.",
      schedule: "24 horas",
      restrictions: "Altura máxima: 2.5m",
      publicTransport: "Terminal de buses, Metro línea A",
    },
    {
      id: 2,
      name: "Parqueadero Laureles",
      address: "Carrera 76 #32-45, Medellín, Antioquia",
      neighborhood: "Laureles",
      zone: "centro",
      municipality: "Medellín",
      type: "private",
      price: 4500,
      rating: 4.5,
      distance: "1.8 km",
      timeToArrive: "6 min",
      availableSpots: 28,
      totalSpots: 80,
      features: ["covered", "security", "valet"],
      images: ["/modern-shopping-mall-parking.png"],
      coordinates: { lat: 6.2476, lng: -75.5947 },
      description: "Parqueadero privado en el corazón de Laureles.",
      schedule: "6:00 AM - 10:00 PM",
      restrictions: "Altura máxima: 2.2m",
      publicTransport: "Metro línea A - Estadio",
    },
    {
      id: 3,
      name: "Parqueadero El Tesoro",
      address: "Carrera 25A #1A Sur-45, Medellín, Antioquia",
      neighborhood: "El Poblado",
      zone: "sur",
      municipality: "Medellín",
      type: "private",
      price: 5000,
      rating: 4.8,
      distance: "3.2 km",
      timeToArrive: "12 min",
      availableSpots: 120,
      totalSpots: 300,
      features: ["covered", "security", "valet", "electric"],
      images: ["/modern-shopping-mall-parking.png"],
      coordinates: { lat: 6.2077, lng: -75.5636 },
      description: "Parqueadero del centro comercial El Tesoro.",
      schedule: "10:00 AM - 10:00 PM",
      restrictions: "Altura máxima: 2.0m",
      publicTransport: "Metro línea A - Poblado",
    },
    {
      id: 4,
      name: "Parqueadero Centro Envigado",
      address: "Carrera 43A #37 Sur-96, Envigado, Antioquia",
      neighborhood: "Centro",
      zone: "centro",
      municipality: "Envigado",
      type: "public",
      price: 2800,
      rating: 4.1,
      distance: "4.5 km",
      timeToArrive: "15 min",
      availableSpots: 35,
      totalSpots: 60,
      features: ["24h", "security", "pets"],
      images: ["/parking-lot-terminal.png"],
      coordinates: { lat: 6.1701, lng: -75.5847 },
      description: "Parqueadero público en el centro de Envigado.",
      schedule: "24 horas",
      restrictions: "Altura máxima: 2.5m",
      publicTransport: "Metro línea A - Envigado",
    },
    {
      id: 5,
      name: "Parqueadero Viva Envigado",
      address: "Calle 30 Sur #43A-1, Envigado, Antioquia",
      neighborhood: "Zona Rosa",
      zone: "centro",
      municipality: "Envigado",
      type: "private",
      price: 4200,
      rating: 4.6,
      distance: "4.8 km",
      timeToArrive: "16 min",
      availableSpots: 85,
      totalSpots: 200,
      features: ["covered", "security", "valet"],
      images: ["/modern-shopping-mall-parking.png"],
      coordinates: { lat: 6.1678, lng: -75.5889 },
      description: "Parqueadero del centro comercial Viva Envigado.",
      schedule: "10:00 AM - 10:00 PM",
      restrictions: "Altura máxima: 2.2m",
      publicTransport: "Metro línea A - Envigado",
    },
    {
      id: 6,
      name: "Parqueadero Mayorca Itagüí",
      address: "Carrera 48 #32-102, Itagüí, Antioquia",
      neighborhood: "Centro",
      zone: "centro",
      municipality: "Itagüí",
      type: "private",
      price: 3800,
      rating: 4.4,
      distance: "6.2 km",
      timeToArrive: "20 min",
      availableSpots: 95,
      totalSpots: 250,
      features: ["covered", "security", "electric"],
      images: ["/modern-shopping-mall-parking.png"],
      coordinates: { lat: 6.1644, lng: -75.6142 },
      description: "Parqueadero del centro comercial Mayorca.",
      schedule: "10:00 AM - 10:00 PM",
      restrictions: "Altura máxima: 2.0m",
      publicTransport: "Metro línea A - Itagüí",
    },
    {
      id: 7,
      name: "Parqueadero Villa Paula Itagüí",
      address: "Carrera 50 #55-31, Itagüí, Antioquia",
      neighborhood: "Villa Paula",
      zone: "norte",
      municipality: "Itagüí",
      type: "public",
      price: 2500,
      rating: 3.9,
      distance: "5.8 km",
      timeToArrive: "18 min",
      availableSpots: 22,
      totalSpots: 45,
      features: ["24h", "security"],
      images: ["/parking-lot-terminal.png"],
      coordinates: { lat: 6.1789, lng: -75.6089 },
      description: "Parqueadero público en Villa Paula.",
      schedule: "24 horas",
      restrictions: "Altura máxima: 2.5m",
      publicTransport: "Metro línea A - Itagüí",
    },
    {
      id: 8,
      name: "Parqueadero Central Caldas",
      address: "Carrera 48 #131 Sur-51, Caldas, Antioquia",
      neighborhood: "Centro",
      zone: "centro",
      municipality: "Caldas",
      type: "public",
      price: 2200,
      rating: 4.0,
      distance: "8.5 km",
      timeToArrive: "25 min",
      availableSpots: 18,
      totalSpots: 40,
      features: ["24h", "security"],
      images: ["/parking-lot-terminal.png"],
      coordinates: { lat: 6.0928, lng: -75.6347 },
      description: "Parqueadero público en el centro de Caldas.",
      schedule: "24 horas",
      restrictions: "Altura máxima: 2.5m",
      publicTransport: "Metro línea A - Caldas",
    },
    {
      id: 9,
      name: "Parqueadero Bello Centro",
      address: "Calle 50 #50-25, Bello, Antioquia",
      neighborhood: "Centro",
      zone: "centro",
      municipality: "Bello",
      type: "public",
      price: 2600,
      rating: 3.8,
      distance: "7.2 km",
      timeToArrive: "22 min",
      availableSpots: 30,
      totalSpots: 70,
      features: ["24h", "security"],
      images: ["/parking-lot-terminal.png"],
      coordinates: { lat: 6.3369, lng: -75.5553 },
      description: "Parqueadero público en el centro de Bello.",
      schedule: "24 horas",
      restrictions: "Altura máxima: 2.5m",
      publicTransport: "Metro línea A - Bello",
    },
    {
      id: 10,
      name: "Parqueadero Sabaneta Plaza",
      address: "Carrera 45 #70 Sur-15, Sabaneta, Antioquia",
      neighborhood: "Centro",
      zone: "centro",
      municipality: "Sabaneta",
      type: "private",
      price: 3500,
      rating: 4.3,
      distance: "5.5 km",
      timeToArrive: "17 min",
      availableSpots: 42,
      totalSpots: 90,
      features: ["covered", "security"],
      images: ["/modern-shopping-mall-parking.png"],
      coordinates: { lat: 6.1513, lng: -75.6169 },
      description: "Parqueadero privado en el centro de Sabaneta.",
      schedule: "8:00 AM - 8:00 PM",
      restrictions: "Altura máxima: 2.2m",
      publicTransport: "Metro línea A - Sabaneta",
    },
    {
      id: 11,
      name: "Parqueadero EcoPark Medellín",
      address: "Calle 10 #43-25, Medellín, Antioquia",
      neighborhood: "El Poblado",
      zone: "sur",
      municipality: "Medellín",
      type: "private",
      price: 6000,
      rating: 4.9,
      distance: "2.8 km",
      timeToArrive: "10 min",
      availableSpots: 25,
      totalSpots: 50,
      features: ["electric", "pets", "covered", "security"],
      images: ["/modern-shopping-mall-parking.png"],
      coordinates: { lat: 6.2088, lng: -75.5648 },
      description: "Parqueadero ecológico con estaciones de carga eléctrica y pet-friendly.",
      schedule: "24 horas",
      restrictions: "Solo vehículos eléctricos e híbridos",
      publicTransport: "Metro línea A - Poblado",
    },
    {
      id: 12,
      name: "Parqueadero Pet Friendly Laureles",
      address: "Carrera 70 #45-30, Medellín, Antioquia",
      neighborhood: "Laureles",
      zone: "centro",
      municipality: "Medellín",
      type: "public",
      price: 3500,
      rating: 4.3,
      distance: "2.1 km",
      timeToArrive: "7 min",
      availableSpots: 18,
      totalSpots: 35,
      features: ["pets", "24h", "security"],
      images: ["/parking-lot-terminal.png"],
      coordinates: { lat: 6.2456, lng: -75.5967 },
      description: "Parqueadero que acepta mascotas con área especial para paseo.",
      schedule: "24 horas",
      restrictions: "Mascotas deben estar con correa",
      publicTransport: "Metro línea A - Estadio",
    },
  ]

  const handleSearch = (query: string) => {
    setSearchQuery(query)
  }

  const applyFilters = () => {
    // Filtering is now handled by useEffect above
    setShowFilters(false)
    toast({
      title: "Filtros aplicados",
      description: `Se encontraron ${filteredParkings.length} parqueaderos`,
    })
  }

  const handleReserve = (parking: ParkingDto) => {
    setSelectedParking(parking)
    setShowReservation(true)
  }

  const requestLocationPermission = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          toast({
            title: "Ubicación activada",
            description: "Ahora puedes ver parqueaderos cercanos",
          })
        },
        (error) => {
          toast({
            title: "Permiso denegado",
            description: "No se pudo acceder a tu ubicación",
            variant: "destructive",
          })
        },
      )
    }
  }

  const handleQuickSearch = (location: string) => {
    // Clear text query and apply fixed-location coordinate filter
    setSearchQuery("")
    setLocationFilter(location)
    toast({ title: "Filtro por ubicación", description: `Mostrando parqueaderos en ${location}` })
    const fixedCoords: Record<string, { lat: number; lng: number }> = {
      "El Poblado": { lat: 6.227259, lng: -75.57197 },
      "Laureles": { lat: 6.2419995, lng: -75.5958328 },
      "Envigado": { lat: 6.17591, lng: -75.59174 },
      "Itagüí": { lat: 6.18461, lng: -75.59913 },
      "Sabaneta": { lat: 6.15153, lng: -75.61657 },
      "Bello": { lat: 6.33732, lng: -75.55795 },
      "Caldas": { lat: 6.09106, lng: -75.63569 },
    }
    if (fixedCoords[location]) setMapCenter(fixedCoords[location])
  }

  useEffect(() => {
    requestLocationPermission()
  }, [])

  if (user?.type === "owner") {
    return <OwnerPanel />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#3BAA6D] rounded-full flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">ParkApp</h1>
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => setShowNotifications(true)} className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
              </Button>

              <Button variant="ghost" size="sm" onClick={() => setShowUserPanel(true)}>
                <Menu className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Search Section */}
      <div className="bg-gradient-to-r from-white via-[#3BAA6D]/5 to-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">¿Dónde quieres parquear? 🚗</h2>
            <p className="text-gray-600">Busca por municipio, barrio o zona en el área metropolitana</p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 max-w-4xl mx-auto">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-4 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Ej: El Poblado, Envigado, Laureles, Centro..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch(searchQuery)}
                className="pl-12 h-14 text-lg border-2 border-gray-200 focus:border-[#3BAA6D] rounded-xl shadow-sm"
              />
            </div>
            <Button
              onClick={() => handleSearch(searchQuery)}
              className="bg-gradient-to-r from-[#3BAA6D] to-[#2d8f5a] hover:from-[#2d8f5a] hover:to-[#3BAA6D] h-14 px-8 text-lg rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              🔍 Buscar
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="h-14 px-6 border-2 border-gray-200 hover:border-[#3BAA6D] rounded-xl"
            >
              <Filter className="w-5 h-5 mr-2" />
              Filtros
            </Button>
          </div>

          {/* Quick Search Buttons */}
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {[
              { name: "El Poblado", emoji: "🏙️" },
              { name: "Laureles", emoji: "🏘️" },
              { name: "Envigado", emoji: "🌳" },
              { name: "Itagüí", emoji: "🏭" },
              { name: "Sabaneta", emoji: "🌸" },
              { name: "Bello", emoji: "🏔️" },
              { name: "Caldas", emoji: "🌿" },
              { name: "Centro", emoji: "🏛️" },
            ].map((location) => (
              <Button
                key={location.name}
                variant="outline"
                className="h-16 flex flex-col items-center justify-center gap-1 hover:bg-[#3BAA6D]/10 hover:border-[#3BAA6D] transition-all duration-200 group bg-transparent"
                onClick={() => handleQuickSearch(location.name)}
              >
                <span className="text-lg group-hover:scale-110 transition-transform">{location.emoji}</span>
                <span className="text-xs font-medium">{location.name}</span>
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-4">Filtros de Búsqueda</h3>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Tipo de Parqueadero</Label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant={filters.type === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilters({ ...filters, type: "all" })}
                    >
                      Todos
                    </Button>
                    <Button
                      variant={filters.type === "public" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilters({ ...filters, type: "public" })}
                    >
                      Público
                    </Button>
                    <Button
                      variant={filters.type === "private" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFilters({ ...filters, type: "private" })}
                    >
                      Privado
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">
                    Precio máximo por hora: ${filters.maxPrice.toLocaleString()}
                  </Label>
                  <Input
                    type="range"
                    min="1000"
                    max="20000"
                    step="1000"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: Number.parseInt(e.target.value) })}
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium">Características especiales</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {["Carga eléctrica", "Mascotas", "24 horas", "Vigilancia", "Techado"].map((feature) => (
                      <Button
                        key={feature}
                        variant={filters.features.includes(feature) ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                          const newFeatures = filters.features.includes(feature)
                            ? filters.features.filter((f) => f !== feature)
                            : [...filters.features, feature]
                          setFilters({ ...filters, features: newFeatures })
                        }}
                      >
                        {feature}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setShowFilters(false)} className="flex-1">
                    Cancelar
                  </Button>
                  <Button onClick={applyFilters} className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a]">
                    Aplicar Filtros
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {filteredParkings.length > 0 ? (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Results List */}
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">{filteredParkings.length} parqueaderos encontrados</h2>

              {filteredParkings.map((parking) => (
                <Card
                  key={parking.id}
                  className="hover:shadow-2xl transition-all duration-300 cursor-pointer border-0 shadow-lg bg-gradient-to-br from-white to-gray-50/50 overflow-hidden group"
                >
                  <CardContent className="p-0">
                    {/* Header con imagen de fondo */}
                    <div className="relative h-32 bg-gradient-to-r from-[#3BAA6D]/20 to-[#2d8f5a]/20 overflow-hidden">
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fillOpacity='0.1'%3E%3Cpath d='M20 20c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10z'/%3E%3C/g%3E%3C/svg%3E")`,
                          opacity: 0.3,
                        }}
                      ></div>
                      <div className="absolute top-4 left-4">
                        <Badge
                          variant="secondary"
                          className="bg-white/90 text-gray-800"
                        >
                          🏢 Parqueadero
                        </Badge>
                      </div>
                      <div className="absolute top-4 right-4 text-right">
                        <div className="text-2xl font-bold text-white drop-shadow-lg">
                          ${parking.hourlyRate.toLocaleString()}
                        </div>
                        <div className="text-sm text-white/90">por hora</div>
                      </div>
                      <div className="absolute bottom-4 left-4">
                        <div className="text-white/90 text-sm">📍 {parking.address.split(',')[1] || 'Bogotá'}</div>
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="font-bold text-xl mb-2 text-gray-900 group-hover:text-[#3BAA6D] transition-colors">
                            {parking.name}
                          </h3>
                          <p className="text-gray-600 text-sm mb-3 flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {parking.address}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-full">
                              <MapPin className="w-3 h-3 text-blue-500" />
                              Cerca
                            </span>
                            <span className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded-full">
                              <Clock className="w-3 h-3 text-green-500" />
                              Disponible
                            </span>
                            <span className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-full">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              {parking.averageRating.toFixed(1)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mb-4">
                        <div className="flex gap-2 flex-wrap">
                          {parking.features.includes("covered") && (
                            <Badge variant="outline" className="text-xs">
                              ☂️ Cubierto
                            </Badge>
                          )}
                          {parking.features.includes("security") && (
                            <Badge variant="outline" className="text-xs">
                              🛡️ Seguridad
                            </Badge>
                          )}
                          {parking.features.includes("electric") && (
                            <Badge variant="outline" className="text-xs">
                              ⚡ Carga eléctrica
                            </Badge>
                          )}
                          {parking.features.includes("pets") && (
                            <Badge variant="outline" className="text-xs">
                              🐶 Mascotas
                            </Badge>
                          )}
                          {parking.features.includes("valet") && (
                            <Badge variant="outline" className="text-xs">
                              🚗 Valet
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-sm">
                            <span className="text-[#3BAA6D] font-bold text-lg">{parking.availableSpaces}</span>
                            <span className="text-gray-500">/{parking.totalSpaces}</span>
                          </div>
                          <div className="text-xs text-gray-500">disponibles</div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          onClick={() => setSelectedParking(parking)}
                          variant="outline"
                          className="flex-1 border-[#3BAA6D] text-[#3BAA6D] hover:bg-[#3BAA6D] hover:text-white transition-all duration-300"
                        >
                          👁️ Ver detalles
                        </Button>
                        <Button
                          onClick={() => handleReserve(parking)}
                          className="flex-1 bg-gradient-to-r from-[#3BAA6D] to-[#2d8f5a] hover:from-[#2d8f5a] hover:to-[#3BAA6D] shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                        >
                          🎯 Reservar
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Map */}
            <div className="lg:sticky lg:top-24 h-96 lg:h-[600px]">
              <MapLeaflet
                parkings={filteredParkings as any}
                center={mapCenter}
                zoom={13}
                onSelect={(id) => {
                  const p = filteredParkings.find(pp => String(pp.id) === String(id))
                  if (p) setSelectedParking(p)
                }}
              />
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="relative inline-block mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto">
                <MapPin className="w-12 h-12 text-gray-400" />
              </div>
              <div className="absolute -top-1 -right-1 w-8 h-8 bg-[#3BAA6D] rounded-full flex items-center justify-center">
                <span className="text-white text-xs">🔍</span>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">🚗 Encuentra tu parqueadero ideal</h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Busca por municipio, barrio o zona en el área metropolitana de Medellín
            </p>
          </div>
        )}
      </div>

      {/* Modals and Panels */}
      <UserPanel isOpen={showUserPanel} onClose={() => setShowUserPanel(false)} />
      <NotificationPanel isOpen={showNotifications} onClose={() => setShowNotifications(false)} />

      {selectedParking && !showReservation && (
        <ParkingDetails
          parking={selectedParking}
          onClose={() => setSelectedParking(null)}
          onReserve={() => {
            setShowReservation(true)
          }}
        />
      )}

      {showReservation && selectedParking && (
        <ReservationModal
          parking={selectedParking}
          isOpen={showReservation}
          onClose={() => {
            setShowReservation(false)
            setSelectedParking(null)
          }}
        />
      )}
    </div>
  )
}
