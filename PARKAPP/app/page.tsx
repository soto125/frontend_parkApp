'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin, Car, Clock, Shield, Star } from 'lucide-react'
import LoginModal from '@/components/login-modal'
import RegisterModal from '@/components/register-modal'
import Dashboard from '@/components/dashboard'
import { useAuth } from '@/hooks/use-auth'

export default function HomePage() {
  const [showLogin, setShowLogin] = useState(false)
  const [showRegister, setShowRegister] = useState(false)
  const [userType, setUserType] = useState<'user' | 'owner'>('user')
  const { user, logout } = useAuth()

  if (user) {
    return <Dashboard />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#3BAA6D] rounded-full flex items-center justify-center">
                <Car className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">ParkApp</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#3BAA6D]/5 via-white to-[#3BAA6D]/10"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fillRule='evenodd'%3E%3Cg fill='%233BAA6D' fillOpacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          opacity: 0.4
        }}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <div className="relative inline-block mb-8">
              <div className="w-32 h-32 bg-gradient-to-br from-[#3BAA6D] to-[#2d8f5a] rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <MapPin className="w-16 h-16 text-white" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center animate-bounce">
                <span className="text-xs">🚗</span>
              </div>
            </div>
            
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Encuentra tu
              <span className="block text-[#3BAA6D] bg-gradient-to-r from-[#3BAA6D] to-[#2d8f5a] bg-clip-text text-transparent">
                Parqueadero Perfecto
              </span>
            </h2>
            
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              La forma más fácil de encontrar, reservar y pagar parqueaderos en Medellín. 
              <br className="hidden md:block" />
              <span className="text-[#3BAA6D] font-semibold">¡Sin vueltas, sin estrés!</span>
            </p>

            {/* User Type Selection */}
            <div className="flex justify-center mb-12">
              <div className="bg-white p-2 rounded-2xl shadow-lg border border-gray-100">
                <button
                  onClick={() => setUserType('user')}
                  className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 ${
                    userType === 'user'
                      ? 'bg-gradient-to-r from-[#3BAA6D] to-[#2d8f5a] text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  👤 Usuario
                </button>
                <button
                  onClick={() => setUserType('owner')}
                  className={`px-8 py-4 rounded-xl font-semibold transition-all duration-300 ${
                    userType === 'owner'
                      ? 'bg-gradient-to-r from-[#3BAA6D] to-[#2d8f5a] text-white shadow-lg transform scale-105'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  🏢 Propietario
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
              <Button
                onClick={() => setShowLogin(true)}
                className="bg-gradient-to-r from-[#3BAA6D] to-[#2d8f5a] hover:from-[#2d8f5a] hover:to-[#3BAA6D] text-white px-10 py-4 text-lg rounded-2xl shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
              >
                ✨ Iniciar Sesión
              </Button>
              <Button
                onClick={() => setShowRegister(true)}
                variant="outline"
                className="border-2 border-[#3BAA6D] text-[#3BAA6D] hover:bg-[#3BAA6D] hover:text-white px-10 py-4 text-lg rounded-2xl shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
              >
                🚀 Registrarse
              </Button>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <MapPin className="w-12 h-12 text-[#3BAA6D] mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Encuentra Parqueaderos</h3>
                <p className="text-gray-600">
                  Localiza parqueaderos cercanos en tiempo real con disponibilidad actualizada
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Clock className="w-12 h-12 text-[#3BAA6D] mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Reserva Fácil</h3>
                <p className="text-gray-600">
                  Reserva tu espacio con anticipación y evita dar vueltas buscando
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <Shield className="w-12 h-12 text-[#3BAA6D] mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Pago Seguro</h3>
                <p className="text-gray-600">
                  Realiza pagos seguros con múltiples métodos de pago disponibles
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Stats */}
          <div className="bg-[#3BAA6D] rounded-2xl p-8 text-white text-center">
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <div className="text-3xl font-bold mb-2">500+</div>
                <div className="text-green-100">Parqueaderos Disponibles</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2">10,000+</div>
                <div className="text-green-100">Usuarios Activos</div>
              </div>
              <div>
                <div className="text-3xl font-bold mb-2">4.8</div>
                <div className="text-green-100 flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 fill-current" />
                  Calificación Promedio
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Modals */}
      <LoginModal 
        isOpen={showLogin} 
        onClose={() => setShowLogin(false)} 
        userType={userType}
      />
      <RegisterModal 
        isOpen={showRegister} 
        onClose={() => setShowRegister(false)} 
        userType={userType}
      />
    </div>
  )
}
