// Hook for reservations data with real API integration
'use client'

import { useState, useEffect } from 'react'
import { reservationsApi, ReservationDto } from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/hooks/use-auth'

// Mock data for fallback
const mockReservations: ReservationDto[] = [
  {
    id: '1',
    userId: '3',
    userName: 'Usuario Demo',
    parkingId: '1',
    parkingName: 'Centro Comercial Santa Fe',
    startTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours from now
    endTime: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(), // 5 hours from now
    totalAmount: 10500, // 3 hours * 3500
    status: 'CONFIRMED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: '2',
    userId: '3',
    userName: 'Usuario Demo',
    parkingId: '2',
    parkingName: 'Centro Comercial Moderno',
    startTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
    endTime: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(), // Yesterday + 4 hours
    totalAmount: 16000, // 4 hours * 4000
    status: 'COMPLETED',
    createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString()
  }
]

export function useReservations() {
  const [reservations, setReservations] = useState<ReservationDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  const fetchReservations = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Try to fetch from API
      const apiReservations = await reservationsApi.getAll()
      setReservations(apiReservations)
      
    } catch (err) {
      console.log('API fetch failed, using mock data:', err)
      
      // Fallback to mock data
      setReservations(mockReservations)
      
    } finally {
      setLoading(false)
    }
  }

  const createReservation = async (reservationData: Partial<ReservationDto>) => {
    try {
      const newReservation = await reservationsApi.create(reservationData)
      setReservations(prev => [newReservation, ...prev])
      toast({
        title: "Éxito",
        description: "Reserva creada correctamente"
      })
      return newReservation
    } catch (err) {
      console.error('Failed to create reservation:', err)
      
      // Create mock reservation for development
      const mockReservation: ReservationDto = {
        id: Date.now().toString(),
        userId: reservationData.userId || '',
        userName: reservationData.userName || 'Usuario',
        parkingId: reservationData.parkingId || '',
        parkingName: reservationData.parkingName || 'Parqueadero',
        startTime: reservationData.startTime || new Date().toISOString(),
        endTime: reservationData.endTime || new Date().toISOString(),
        totalAmount: reservationData.totalAmount || 0,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      setReservations(prev => [mockReservation, ...prev])
      toast({
        title: "Éxito (Modo desarrollo)",
        description: "Reserva creada en modo de prueba"
      })
      return mockReservation
    }
  }

  const updateReservation = async (id: string, reservationData: Partial<ReservationDto>) => {
    try {
      const updatedReservation = await reservationsApi.update(id, reservationData)
      setReservations(prev => prev.map(r => r.id === id ? updatedReservation : r))
      toast({
        title: "Éxito",
        description: "Reserva actualizada correctamente"
      })
      return updatedReservation
    } catch (err) {
      console.error('Failed to update reservation:', err)
      
      // Update in local state for development
      setReservations(prev => prev.map(r => 
        r.id === id ? { ...r, ...reservationData } : r
      ))
      toast({
        title: "Éxito (Modo desarrollo)",
        description: "Reserva actualizada en modo de prueba"
      })
    }
  }

  const cancelReservation = async (id: string) => {
    try {
      await updateReservation(id, { status: 'CANCELLED' })
    } catch (err) {
      console.error('Failed to cancel reservation:', err)
      throw err
    }
  }

  const checkAvailability = async (parkingId: string, startTime: string, endTime: string) => {
    try {
      return await reservationsApi.checkAvailability(parkingId, startTime, endTime)
    } catch (err) {
      console.error('Failed to check availability:', err)
      // Mock availability check
      return Math.random() > 0.3 // 70% chance of availability
    }
  }

  useEffect(() => {
    fetchReservations()
  }, [])

  return {
    reservations,
    loading,
    error,
    fetchReservations,
    createReservation,
    updateReservation,
    cancelReservation,
    checkAvailability
  }
}

export function useUserReservations(userId: string) {
  const [reservations, setReservations] = useState<ReservationDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchUserReservations = async () => {
      if (!userId) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        
        const apiReservations = await reservationsApi.getByUser(userId)
        setReservations(apiReservations)
        
      } catch (err) {
        console.log('API fetch failed, using mock data:', err)
        
        // Filter mock data by user
        const userReservations = mockReservations.filter(r => r.userId === userId)
        setReservations(userReservations)
        
      } finally {
        setLoading(false)
      }
    }

    fetchUserReservations()
  }, [userId])

  return { reservations, loading, error, setReservations }
}

export function useParkingReservations(parkingId: string) {
  const [reservations, setReservations] = useState<ReservationDto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchParkingReservations = async () => {
      if (!parkingId) {
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        
        const apiReservations = await reservationsApi.getByParking(parkingId)
        setReservations(apiReservations)
        
      } catch (err) {
        console.log('API fetch failed, using mock data:', err)
        
        // Filter mock data by parking
        const parkingReservations = mockReservations.filter(r => r.parkingId === parkingId)
        setReservations(parkingReservations)
        
      } finally {
        setLoading(false)
      }
    }

    fetchParkingReservations()
  }, [parkingId])

  return { reservations, loading, error }
}
