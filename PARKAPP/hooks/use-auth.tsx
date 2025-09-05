"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { authApi, BackendUserDto } from '@/lib/api'

interface User {
  id: string
  name: string
  email: string
  type: "user" | "owner" | "admin"
  firstName: string
  lastName: string
  phoneNumber: string
  role: 'USER' | 'OWNER' | 'ADMIN'
}

interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  phoneNumber: string
  role: 'USER' | 'OWNER'
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string, type: "user" | "owner") => Promise<boolean>
  logout: () => void
  register: (userData: RegisterData) => Promise<boolean>
  addNotification: (notification: any) => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem("parkapp_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const login = async (email: string, password: string, type: "user" | "owner"): Promise<boolean> => {
    setIsLoading(true)
    console.log('🔑 useAuth.login called with:', { email, type })
    
    try {
      // Try real API authentication first
      console.log('📡 Calling authApi.login...')
      const response = await authApi.login(email, password)
      console.log('📡 API Response:', response)
      
      if (response.success) {
        const userDto = response.user
        console.log('👤 User data from API:', userDto)
        const userData: User = {
          id: userDto.id,
          name: userDto.name,
          email: userDto.email,
          type: userDto.userType.toLowerCase() as "user" | "owner" | "admin",
          firstName: userDto.name.split(' ')[0] || userDto.name,
          lastName: userDto.name.split(' ').slice(1).join(' ') || '',
          phoneNumber: userDto.phone || '',
          role: userDto.userType
        }

        setUser(userData)
        localStorage.setItem("parkapp_user", JSON.stringify(userData))

        const loginNotification = {
          id: Date.now(),
          type: "success",
          title: "Sesión iniciada",
          message: `Bienvenido ${userData.name}. Has iniciado sesión correctamente`,
          time: "Ahora",
          read: false,
        }

        // Store the login notification
        const existingNotifications = JSON.parse(localStorage.getItem(`parkapp_notifications_${userData.id}`) || "[]")
        const updatedNotifications = [loginNotification, ...existingNotifications]
        localStorage.setItem(`parkapp_notifications_${userData.id}`, JSON.stringify(updatedNotifications))
        
        setIsLoading(false)
        console.log('✅ Login successful')
        return true
      } else {
        console.log('❌ API login failed:', response.message)
        throw new Error(response.message || 'Login failed')
      }
      
    } catch (error) {
      console.log('🚨 API authentication failed, trying mock authentication...', error)
      
      // Fallback to mock authentication for development
      let userData: User | null = null
      
      if (email === 'admin@parkapp.com' && password === 'admin') {
        userData = {
          id: '1',
          name: 'Admin User',
          email: 'admin@parkapp.com',
          type: 'admin',
          firstName: 'Admin',
          lastName: 'User',
          phoneNumber: '+57 300 123 4567',
          role: 'ADMIN'
        }
      } else if (email === 'owner@parkapp.com' && password === 'owner') {
        userData = {
          id: '2',
          name: 'Propietario Demo',
          email: 'owner@parkapp.com',
          type: 'owner',
          firstName: 'Propietario',
          lastName: 'Demo',
          phoneNumber: '+57 300 234 5678',
          role: 'OWNER'
        }
      } else if (email === 'user@parkapp.com' && password === 'user') {
        userData = {
          id: '3',
          name: 'Usuario Demo',
          email: 'user@parkapp.com',
          type: 'user',
          firstName: 'Usuario',
          lastName: 'Demo',
          phoneNumber: '+57 300 345 6789',
          role: 'USER'
        }
      }
      
      if (userData) {
        setUser(userData)
        localStorage.setItem("parkapp_user", JSON.stringify(userData))

        const loginNotification = {
          id: Date.now(),
          type: "success",
          title: "Sesión iniciada",
          message: `Bienvenido ${userData.name}. Has iniciado sesión correctamente`,
          time: "Ahora",
          read: false,
        }

        // Store the login notification
        const existingNotifications = JSON.parse(localStorage.getItem(`parkapp_notifications_${userData.id}`) || "[]")
        const updatedNotifications = [loginNotification, ...existingNotifications]
        localStorage.setItem(`parkapp_notifications_${userData.id}`, JSON.stringify(updatedNotifications))
        
        setIsLoading(false)
        return true
      }
      
      setIsLoading(false)
      return false
    }
  }

  const register = async (userData: RegisterData): Promise<boolean> => {
    setIsLoading(true)
    try {
      const response = await authApi.register({
        name: `${userData.firstName} ${userData.lastName}`,
        email: userData.email,
        phone: userData.phoneNumber,
        password: userData.password,
        userType: userData.role
      })

      if (!response.success) {
        throw new Error(response.message || 'No se pudo registrar el usuario')
      }

      const userDto = response.user
      const newUser: User = {
        id: userDto.id,
        name: userDto.name,
        email: userDto.email,
        type: userDto.userType.toLowerCase() as "user" | "owner" | "admin",
        firstName: userDto.name.split(' ')[0] || userDto.name,
        lastName: userDto.name.split(' ').slice(1).join(' ') || '',
        phoneNumber: userDto.phone || '',
        role: userDto.userType
      }

      setUser(newUser)
      localStorage.setItem("parkapp_user", JSON.stringify(newUser))

      const welcomeNotification = {
        id: Date.now(),
        type: "success",
        title: "Registro exitoso",
        message: `¡Bienvenido a ParkApp, ${newUser.name}!`,
        time: "Ahora",
        read: false,
      }
      localStorage.setItem(`parkapp_notifications_${newUser.id}`, JSON.stringify([welcomeNotification]))

      setIsLoading(false)
      return true
    } catch (error) {
      console.error('Registration failed:', error)
      setIsLoading(false)
      // Propaga el mensaje para que el modal lo muestre
      throw error
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("parkapp_user")
  }

  const addNotification = (notification: any) => {
    if (!user) return

    const existingNotifications = JSON.parse(localStorage.getItem(`parkapp_notifications_${user.id}`) || "[]")
    const updatedNotifications = [notification, ...existingNotifications]
    localStorage.setItem(`parkapp_notifications_${user.id}`, JSON.stringify(updatedNotifications))
  }

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        login, 
        logout, 
        register, 
        addNotification, 
        isLoading 
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
