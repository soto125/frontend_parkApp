// Hook for parking data with real API integration
'use client'

import { useState, useEffect } from 'react'
import { parkingsApi, ParkingDto, ParkingCreatePayload } from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import { useToast } from '@/hooks/use-toast'

// Mock data for fallback
const mockParkings: ParkingDto[] = [
  {
    id: '1',
    name: 'Centro Comercial Santa Fe',
    description: 'Parqueadero amplio y seguro en el corazón de la ciudad',
    address: 'Cra. 11 #93-07, Bogotá',
    latitude: 4.6704,
    longitude: -74.0531,
    hourlyRate: 3500,
    totalSpaces: 500,
    availableSpaces: 45,
    imageUrl: '/luxury-mall-parking-santa-fe.png',
    isActive: true,
    ownerId: '2',
    ownerName: 'Propietario Demo',
    features: ['Seguridad 24/7', 'Techado', 'CCTV', 'Acceso fácil'],
    averageRating: 4.5,
    reviewCount: 156,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    name: 'Centro Comercial Moderno',
    description: 'Parqueadero moderno con tecnología de punta',
    address: 'Calle 72 #10-34, Bogotá',
    latitude: 4.6531,
    longitude: -74.0602,
    hourlyRate: 4000,
    totalSpaces: 300,
    availableSpaces: 23,
    imageUrl: '/modern-shopping-mall-parking.png',
    isActive: true,
    ownerId: '2',
    ownerName: 'Propietario Demo',
    features: ['Techado', 'Vigilancia', 'Sensores de disponibilidad'],
    averageRating: 4.2,
    reviewCount: 89,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '3',
    name: 'Terminal de Transportes',
    description: 'Parqueadero cerca al terminal, ideal para viajeros',
    address: 'Diagonal 23 #69-60, Bogotá',
    latitude: 4.6367,
    longitude: -74.1327,
    hourlyRate: 2500,
    totalSpaces: 150,
    availableSpaces: 78,
    imageUrl: '/parking-lot-terminal.png',
    isActive: true,
    ownerId: '2',
    ownerName: 'Propietario Demo',
    features: ['Económico', 'Cerca al terminal'],
    averageRating: 3.8,
    reviewCount: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '4',
    name: 'Parqueadero Laureles',
    description: 'Parqueadero urbano en zona residencial',
    address: 'Carrera 70 #45-123, Medellín',
    latitude: 6.2442,
    longitude: -75.5812,
    hourlyRate: 3000,
    totalSpaces: 80,
    availableSpaces: 12,
    imageUrl: '/urban-parking-laureles.png',
    isActive: true,
    ownerId: '2',
    ownerName: 'Propietario Demo',
    features: ['Zona segura', 'Fácil acceso'],
    averageRating: 4.1,
    reviewCount: 67,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

export function useParkings() {
  const [parkings, setParkings] = useState<ParkingDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const { user } = useAuth()

  const fetchParkings = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Try to fetch from API
      const apiParkings = await parkingsApi.getAll() as any[]
      const mapped = apiParkings.map(p => ({
        id: String(p.id),
        name: p.name,
        description: p.description || '',
        address: p.address,
        latitude: Number(p.latitude),
        longitude: Number(p.longitude),
        hourlyRate: Number(p.pricePerHour),
        totalSpaces: Number(p.totalSpaces),
        availableSpaces: Number(p.availableSpaces),
        imageUrl: p.imageUrl,
        isActive: Boolean(p.isActive ?? true),
        ownerId: p.owner?.id || '',
        ownerName: p.owner?.name || '',
        features: Array.isArray(p.features) ? p.features : [],
        averageRating: Number(p.averageRating ?? 0),
        reviewCount: Number(p.totalReviews ?? 0),
        createdAt: p.createdAt || new Date().toISOString(),
        updatedAt: p.updatedAt || new Date().toISOString(),
      })) as ParkingDto[]
      setParkings(mapped)
      
    } catch (err) {
      console.log('API fetch failed, using mock data:', err)
      
      // Fallback to mock data
      setParkings(mockParkings)
      
      // Don't show error toast for development fallback
      // toast({
      //   title: "Modo de desarrollo",
      //   description: "Usando datos de prueba",
      //   variant: "default"
      // })
    } finally {
      setLoading(false)
    }
  }

  const createParking = async (parkingData: Partial<ParkingDto> & Partial<ParkingCreatePayload>) => {
    try {
      // Prefer real backend if owner is logged in
      if (user?.id) {
        const toTime = (t?: string) => {
          if (!t) return '06:00:00'
          return t.length === 5 ? `${t}:00` : t
        }
        // Map incoming data into backend payload shape
        const payload: ParkingCreatePayload = {
          name: String(parkingData.name || ''),
          description: parkingData.description,
          address: String(parkingData.address || ''),
          latitude: Number(parkingData.latitude ?? 0),
          longitude: Number(parkingData.longitude ?? 0),
          // @ts-ignore allow optional locationName to map on backend
          locationName: (parkingData as any).locationName,
          pricePerHour: Number(
            // support both fields from UI
            (parkingData as any).pricePerHour ?? parkingData.hourlyRate ?? 0
          ),
          totalSpaces: Number(parkingData.totalSpaces ?? 0),
          openingTime: toTime(String((parkingData as any).openingTime || '06:00:00')),
          closingTime: toTime(String((parkingData as any).closingTime || '22:00:00')),
          imageUrl: parkingData.imageUrl,
          features: parkingData.features,
        }

        const created = await parkingsApi.createForOwner(payload, user.id) as any
        // Map created item and optimistically add
        const createdMapped: ParkingDto = {
          id: String(created.id),
          name: created.name,
          description: created.description || '',
          address: created.address,
          latitude: Number(created.latitude),
          longitude: Number(created.longitude),
          hourlyRate: Number(created.pricePerHour),
          totalSpaces: Number(created.totalSpaces),
          availableSpaces: Number(created.availableSpaces),
          imageUrl: created.imageUrl,
          isActive: Boolean(created.isActive ?? true),
          ownerId: created.owner?.id || user.id,
          ownerName: created.owner?.name || user.name,
          features: Array.isArray(created.features) ? created.features : [],
          averageRating: Number(created.averageRating ?? 0),
          reviewCount: Number(created.totalReviews ?? 0),
          createdAt: created.createdAt || new Date().toISOString(),
          updatedAt: created.updatedAt || new Date().toISOString(),
        }
        setParkings(prev => [createdMapped, ...prev])
        toast({ title: 'Éxito', description: 'Parqueadero creado correctamente' })
        return createdMapped as any
      }

      // Fallback (no user): use generic create (may fail) and local state
      const newParking = await parkingsApi.create(parkingData)
      setParkings(prev => [newParking, ...prev])
      toast({
        title: "Éxito",
        description: "Parqueadero creado correctamente"
      })
      return newParking
    } catch (err) {
      console.error('Failed to create parking:', err)
      toast({
        title: "Error",
        description: (err as Error)?.message?.includes('400')
          ? 'Solicitud inválida. Verifica latitud/longitud, precio y horarios (HH:mm).'
          : 'Error al crear el parqueadero',
        variant: "destructive"
      })
      throw err
    }
  }

  const updateParking = async (id: string, parkingData: Partial<ParkingDto>) => {
    try {
      const updatedParking = await parkingsApi.update(id, parkingData)
      setParkings(prev => prev.map(p => p.id === id ? updatedParking : p))
      toast({
        title: "Éxito",
        description: "Parqueadero actualizado correctamente"
      })
      return updatedParking
    } catch (err) {
      console.error('Failed to update parking:', err)
      toast({
        title: "Error",
        description: "Error al actualizar el parqueadero",
        variant: "destructive"
      })
      throw err
    }
  }

  const deleteParking = async (id: string) => {
    try {
      await parkingsApi.delete(id)
      setParkings(prev => prev.filter(p => p.id !== id))
      toast({
        title: "Éxito",
        description: "Parqueadero eliminado correctamente"
      })
    } catch (err) {
      console.error('Failed to delete parking:', err)
      toast({
        title: "Error",
        description: "Error al eliminar el parqueadero",
        variant: "destructive"
      })
      throw err
    }
  }

  const searchParkings = async (lat: number, lng: number, radius: number = 5) => {
    try {
      setLoading(true)
      const results = await parkingsApi.search(lat, lng, radius)
      return results
    } catch (err) {
      console.error('Failed to search parkings:', err)
      // Return filtered mock data based on distance
      return mockParkings.filter(p => {
        const distance = Math.sqrt(
          Math.pow(p.latitude - lat, 2) + Math.pow(p.longitude - lng, 2)
        )
        return distance <= radius / 100 // Rough conversion
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchParkings()
  }, [])

  return {
    parkings,
    loading,
    error,
    fetchParkings,
    createParking,
    updateParking,
    deleteParking,
    searchParkings
  }
}

export function useParkingsByOwner(ownerId: string) {
  const [parkings, setParkings] = useState<ParkingDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchOwnerParkings = async () => {
    try {
      setLoading(true)
      setError(null)
      const apiParkings = await parkingsApi.getByOwner(ownerId) as any[]
      const mapped = apiParkings.map(p => ({
        id: String(p.id),
        name: p.name,
        description: p.description || '',
        address: p.address,
        latitude: Number(p.latitude),
        longitude: Number(p.longitude),
        hourlyRate: Number(p.pricePerHour),
        totalSpaces: Number(p.totalSpaces),
        availableSpaces: Number(p.availableSpaces),
        imageUrl: p.imageUrl,
        isActive: Boolean(p.isActive ?? true),
        ownerId: p.owner?.id || '',
        ownerName: p.owner?.name || '',
        features: Array.isArray(p.features) ? p.features : [],
        averageRating: Number(p.averageRating ?? 0),
        reviewCount: Number(p.totalReviews ?? 0),
        createdAt: p.createdAt || new Date().toISOString(),
        updatedAt: p.updatedAt || new Date().toISOString(),
      })) as ParkingDto[]
      setParkings(mapped)
    } catch (err) {
      console.log('API fetch failed, using mock data:', err)
      const ownerParkings = mockParkings.filter(p => p.ownerId === ownerId)
      setParkings(ownerParkings)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (ownerId) {
      fetchOwnerParkings()
    }
  }, [ownerId])

  return { parkings, loading, error, refetch: fetchOwnerParkings }
}
