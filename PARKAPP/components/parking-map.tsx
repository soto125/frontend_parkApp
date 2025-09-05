'use client'

import { useEffect, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin, Navigation } from 'lucide-react'

interface ParkingMapProps {
  parkings: any[]
  onSelectParking: (parking: any) => void
}

export default function ParkingMap({ parkings, onSelectParking }: ParkingMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Simular carga de Google Maps
    if (mapRef.current && parkings.length > 0) {
      // En una implementación real, aquí cargarías Google Maps
      console.log('Loading Google Maps with parkings:', parkings)
    }
  }, [parkings])

  return (
    <Card className="h-96 lg:h-[600px]">
      <CardContent className="p-0 h-full">
        <div 
          ref={mapRef}
          className="w-full h-full bg-gray-100 rounded-lg relative overflow-hidden"
        >
          {/* Simulación del mapa */}
          <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-blue-100">
            <div className="absolute top-4 left-4 bg-white p-2 rounded-lg shadow-md">
              <div className="flex items-center gap-2 text-sm">
                <Navigation className="w-4 h-4 text-[#3BAA6D]" />
                <span>Medellín, Colombia</span>
              </div>
            </div>

            {/* Marcadores simulados */}
            {parkings.map((parking, index) => (
              <div
                key={parking.id}
                className="absolute cursor-pointer transform -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${30 + (index * 15)}%`,
                  top: `${40 + (index * 10)}%`
                }}
                onClick={() => onSelectParking(parking)}
              >
                <div className="bg-[#3BAA6D] text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white px-2 py-1 rounded shadow-md text-xs whitespace-nowrap">
                  ${Number(parking?.hourlyRate ?? parking?.price ?? 0).toLocaleString()}
                </div>
              </div>
            ))}

            {parkings.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center text-gray-500">
                  <MapPin className="w-12 h-12 mx-auto mb-2" />
                  <p>Realiza una búsqueda para ver parqueaderos en el mapa</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
