"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { DollarSign, Users, TrendingUp, BarChart3, Car, Menu, Bell, Settings, LogOut, User, Plus } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useParkings, useParkingsByOwner } from "@/hooks/use-parkings"
import { useToast } from "@/hooks/use-toast"

export default function OwnerPanel() {
  const [showOwnerPanel, setShowOwnerPanel] = useState(false)
  const [activeSection, setActiveSection] = useState("dashboard")
  const [isNewOwner, setIsNewOwner] = useState(true) // Derived from owner parkings
  const [showAddParking, setShowAddParking] = useState(false)
  const [newParkingForm, setNewParkingForm] = useState({
    name: "",
    address: "",
  locationName: "",
    totalSpaces: "",
    pricePerHour: "",
    type: "public",
    features: [] as string[],
    openingTime: "06:00",
    closingTime: "22:00",
    restrictions: "",
    description: "",
  })
  const { user, logout } = useAuth()
  const { parkings: ownerParkings, loading: ownerLoading, error: ownerError, refetch: refetchOwner } = useParkingsByOwner(user?.id || '')
  const { createParking } = useParkings()
  const { toast } = useToast()

  // Basic metrics placeholders (backend does not provide these fields yet)
  const totalRevenue = 0
  const totalVisitors = 0
  const avgRetention = 0

  const weeklyRevenueData = isNewOwner
    ? [
        { week: "Sem 1", revenue: 0 },
        { week: "Sem 2", revenue: 0 },
        { week: "Sem 3", revenue: 0 },
        { week: "Sem 4", revenue: 0 },
      ]
    : [
        { week: "Sem 1", revenue: 3500000 },
        { week: "Sem 2", revenue: 4200000 },
        { week: "Sem 3", revenue: 3800000 },
        { week: "Sem 4", revenue: 4500000 },
      ]

  const weeklyVisitorsData = isNewOwner
    ? [
        { week: "Sem 1", visitors: 0 },
        { week: "Sem 2", visitors: 0 },
        { week: "Sem 3", visitors: 0 },
        { week: "Sem 4", visitors: 0 },
      ]
    : [
        { week: "Sem 1", visitors: 280 },
        { week: "Sem 2", visitors: 320 },
        { week: "Sem 3", visitors: 290 },
        { week: "Sem 4", visitors: 360 },
      ]

  const handleAddParking = async () => {
    if (!newParkingForm.name || !newParkingForm.address || !newParkingForm.totalSpaces || !newParkingForm.pricePerHour) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos obligatorios",
        variant: "destructive",
      })
      return
    }
  // Coordinates are inferred by backend when locationName is provided
    if (!newParkingForm.openingTime || !newParkingForm.closingTime) {
      toast({ title: 'Error', description: 'Horario de apertura y cierre es obligatorio', variant: 'destructive' })
      return
    }
    try {
      await createParking({
        name: newParkingForm.name,
        description: newParkingForm.description,
        address: newParkingForm.address,
    // send location name; backend will map to coordinates
    // @ts-ignore
    locationName: newParkingForm.locationName,
        pricePerHour: Number(newParkingForm.pricePerHour),
        totalSpaces: Number(newParkingForm.totalSpaces),
        openingTime: newParkingForm.openingTime,
        closingTime: newParkingForm.closingTime,
        imageUrl: undefined,
        features: newParkingForm.features,
      })

      setIsNewOwner(false)
  // Refresh owner list after successful creation
  try { await refetchOwner?.() } catch {}
      setShowAddParking(false)
      setNewParkingForm({
        name: "",
        address: "",
  locationName: "",
        totalSpaces: "",
        pricePerHour: "",
        type: "public",
        features: [],
        openingTime: "06:00",
        closingTime: "22:00",
        restrictions: "",
        description: "",
      })

      toast({
        title: "¡Parqueadero agregado!",
        description: "Tu parqueadero ha sido registrado exitosamente",
      })
    } catch (e) {
      // Error toast already shown in hook
    }
  }

  // Derive if new owner when data arrives
  useEffect(() => {
    if (ownerParkings && ownerParkings.length > 0) {
      setIsNewOwner(false)
    }
  }, [ownerParkings])

  const renderDashboard = () => (
    <div className="space-y-6">
      {isNewOwner ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-[#3BAA6D] rounded-full flex items-center justify-center mx-auto mb-6">
            <Car className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold mb-4">¡Bienvenido a ParkApp!</h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Comienza agregando tu primer parqueadero para empezar a generar ingresos con nuestra plataforma.
          </p>
          <Button onClick={() => setShowAddParking(true)} className="bg-[#3BAA6D] hover:bg-[#2d8f5a] text-lg px-8 py-3">
            <Plus className="w-5 h-5 mr-2" />
            Agregar Mi Primer Parqueadero
          </Button>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-[#3BAA6D]">${totalRevenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Este mes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Visitantes</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalVisitors.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Este mes</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Retención Promedio</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{avgRetention.toFixed(1)}%</div>
                <p className="text-xs text-muted-foreground">Clientes recurrentes</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Gestión de Parqueaderos</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ownerParkings.map((parking) => (
                  <div key={parking.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-semibold">{parking.name}</h3>
                        <p className="text-sm text-gray-600">{parking.address}</p>
                      </div>
                      <Badge variant="outline">
                        {parking.availableSpaces}/{parking.totalSpaces} disponibles
                      </Badge>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mb-3">
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="text-lg font-bold text-[#3BAA6D]">$0</div>
                        <div className="text-xs text-gray-600">Ingresos</div>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="text-lg font-bold">0</div>
                        <div className="text-xs text-gray-600">Visitantes</div>
                      </div>
                      <div className="text-center p-2 bg-gray-50 rounded">
                        <div className="text-lg font-bold">0%</div>
                        <div className="text-xs text-gray-600">Retención</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm">Espacios disponibles: {parking.availableSpaces} de {parking.totalSpaces}</span>
                    </div>
                  </div>
                ))}
                  {/* Add new parking button below the list */}
                  <div className="pt-2">
                    <Button onClick={() => setShowAddParking(true)} className="w-full bg-[#3BAA6D] hover:bg-[#2d8f5a]">
                      <Plus className="w-4 h-4 mr-2" />
                      Añadir Nuevo parqueadero
                    </Button>
                  </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )

  const renderStatistics = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Estadísticas</h2>

      <Card>
        <CardHeader>
          <CardTitle>Ingresos Semanales</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {weeklyRevenueData.map((data, index) => (
              <div key={data.week} className="flex items-center gap-4">
                <div className="w-16 text-sm">{data.week}</div>
                <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                  <div
                    className="bg-[#3BAA6D] h-6 rounded-full flex items-center justify-end pr-2"
                    style={{ width: `${data.revenue === 0 ? 0 : (data.revenue / 5000000) * 100}%` }}
                  >
                    <span className="text-white text-xs font-medium">${(data.revenue / 1000000).toFixed(1)}M</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Visitantes Semanales</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {weeklyVisitorsData.map((data, index) => (
              <div key={data.week} className="flex items-center gap-4">
                <div className="w-16 text-sm">{data.week}</div>
                <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                  <div
                    className="bg-blue-500 h-6 rounded-full flex items-center justify-end pr-2"
                    style={{ width: `${data.visitors === 0 ? 0 : (data.visitors / 400) * 100}%` }}
                  >
                    <span className="text-white text-xs font-medium">{data.visitors}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-[#3BAA6D] rounded-full flex items-center justify-center">
                <Car className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">ParkApp</h1>
              <Badge variant="secondary">Propietario</Badge>
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="w-5 h-5" />
              </Button>

              <Button variant="ghost" size="sm" onClick={() => setShowOwnerPanel(true)}>
                <Menu className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveSection("dashboard")}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeSection === "dashboard"
                  ? "border-[#3BAA6D] text-[#3BAA6D]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveSection("statistics")}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeSection === "statistics"
                  ? "border-[#3BAA6D] text-[#3BAA6D]"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Estadísticas
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeSection === "dashboard" && renderDashboard()}
        {activeSection === "statistics" && renderStatistics()}
      </div>

      {showAddParking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold mb-6 text-center">Registrar Nuevo Parqueadero</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Nombre del Parqueadero *</label>
                <Input
                  value={newParkingForm.name}
                  onChange={(e) => setNewParkingForm({ ...newParkingForm, name: e.target.value })}
                  placeholder="Ej: Parqueadero Centro Comercial"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Dirección Completa *</label>
                <Input
                  value={newParkingForm.address}
                  onChange={(e) => setNewParkingForm({ ...newParkingForm, address: e.target.value })}
                  placeholder="Ej: Calle 50 # 45-30, Medellín, Antioquia"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Total de Espacios *</label>
                  <Input
                    type="number"
                    value={newParkingForm.totalSpaces}
                    onChange={(e) => setNewParkingForm({ ...newParkingForm, totalSpaces: e.target.value })}
                    placeholder="Ej: 50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Precio por Hora *</label>
                  <Input
                    type="number"
                    value={newParkingForm.pricePerHour}
                    onChange={(e) => setNewParkingForm({ ...newParkingForm, pricePerHour: e.target.value })}
                    placeholder="Ej: 3000"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Ubicación (elige una zona)</label>
                <select
                  className="w-full border rounded px-3 py-2"
                  value={newParkingForm.locationName}
                  onChange={(e) => setNewParkingForm({ ...newParkingForm, locationName: e.target.value })}
                >
                  <option value="">Selecciona una ubicación</option>
                  <option value="El Poblado">El Poblado</option>
                  <option value="Laureles">Laureles</option>
                  <option value="Envigado">Envigado</option>
                  <option value="Itagüí">Itagüí</option>
                  <option value="Sabaneta">Sabaneta</option>
                  <option value="Bello">Bello</option>
                  <option value="Caldas">Caldas</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">El backend asignará automáticamente las coordenadas.</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Tipo de Parqueadero</label>
                <div className="flex gap-2">
                  <Button
                    variant={newParkingForm.type === "public" ? "default" : "outline"}
                    onClick={() => setNewParkingForm({ ...newParkingForm, type: "public" })}
                  >
                    Público
                  </Button>
                  <Button
                    variant={newParkingForm.type === "private" ? "default" : "outline"}
                    onClick={() => setNewParkingForm({ ...newParkingForm, type: "private" })}
                  >
                    Privado
                  </Button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Características</label>
                <div className="flex flex-wrap gap-2">
                  {["24h", "security", "covered", "valet", "electric"].map((feature) => (
                    <Button
                      key={feature}
                      variant={newParkingForm.features.includes(feature) ? "default" : "outline"}
                      size="sm"
                      onClick={() => {
                        const newFeatures = newParkingForm.features.includes(feature)
                          ? newParkingForm.features.filter((f) => f !== feature)
                          : [...newParkingForm.features, feature]
                        setNewParkingForm({ ...newParkingForm, features: newFeatures })
                      }}
                    >
                      {feature === "24h"
                        ? "24 Horas"
                        : feature === "security"
                          ? "Vigilancia"
                          : feature === "covered"
                            ? "Techado"
                            : feature === "valet"
                              ? "Valet"
                              : feature === "electric"
                                ? "Carga Eléctrica"
                                : feature}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Apertura (HH:mm)</label>
                  <Input
                    type="time"
                    value={newParkingForm.openingTime}
                    onChange={(e) => setNewParkingForm({ ...newParkingForm, openingTime: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Cierre (HH:mm)</label>
                  <Input
                    type="time"
                    value={newParkingForm.closingTime}
                    onChange={(e) => setNewParkingForm({ ...newParkingForm, closingTime: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Restricciones</label>
                <Input
                  value={newParkingForm.restrictions}
                  onChange={(e) => setNewParkingForm({ ...newParkingForm, restrictions: e.target.value })}
                  placeholder="Ej: Altura máxima: 2.5m"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Descripción</label>
                <Input
                  value={newParkingForm.description}
                  onChange={(e) => setNewParkingForm({ ...newParkingForm, description: e.target.value })}
                  placeholder="Descripción breve del parqueadero"
                />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <Button variant="outline" onClick={() => setShowAddParking(false)} className="flex-1">
                Cancelar
              </Button>
              <Button onClick={handleAddParking} className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a]">
                Registrar Parqueadero
              </Button>
            </div>
          </div>
        </div>
      )}

      {showOwnerPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="text-center pb-4 border-b mb-4">
              <div className="w-16 h-16 bg-[#3BAA6D] rounded-full flex items-center justify-center mx-auto mb-3">
                <User className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold">{user?.name || "Propietario"}</h3>
              <p className="text-gray-600">{user?.email}</p>
            </div>

            <div className="space-y-2">
              <Button variant="ghost" className="w-full justify-start">
                <DollarSign className="w-4 h-4 mr-2" />
                Ingresos
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <BarChart3 className="w-4 h-4 mr-2" />
                Estadísticas
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Settings className="w-4 h-4 mr-2" />
                Configuración
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start text-red-600 hover:text-red-700"
                onClick={() => {
                  logout()
                  setShowOwnerPanel(false)
                }}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>

            <Button onClick={() => setShowOwnerPanel(false)} variant="outline" className="w-full mt-4">
              Cerrar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
