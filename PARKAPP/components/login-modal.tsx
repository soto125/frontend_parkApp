"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, Mail, Lock, Chrome, ArrowLeft } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { useToast } from "@/hooks/use-toast"

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  userType: "user" | "owner"
}

export default function LoginModal({ isOpen, onClose, userType }: LoginModalProps) {
  console.log('🎯 LoginModal rendered', { isOpen, userType })
  
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState("")
  const { login } = useAuth()
  const { toast } = useToast()

  const validateEmail = (email: string) => {
    const validDomains = ["gmail.com", "hotmail.com", "outlook.com"]
    const emailDomain = email.split("@")[1]
    return validDomains.includes(emailDomain)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('🎯 handleSubmit called!')
    e.preventDefault()
    setLoading(true)

    // Validaciones básicas
    if (!email || !password) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos",
        variant: "destructive",
      })
      setLoading(false)
      return
    }

    try {
      console.log('🔐 Iniciando login...', { email, userType })
      const success = await login(email, password, userType)
      console.log('✅ Login result:', success)
      
      if (success) {
        toast({
          title: "¡Bienvenido!",
          description: "Has iniciado sesión correctamente",
        })
        onClose()
        // Reset form
        setEmail("")
        setPassword("")
      } else {
        console.log('❌ Login failed - incorrect credentials')
        toast({
          title: "Error",
          description: "Credenciales incorrectas. Por favor, verifica tu email y contraseña.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error('🚨 Login error:', error)
      console.error('🚨 Error details:', JSON.stringify(error, null, 2))
      const errorMessage = (error as any)?.message || error?.toString() || 'Error desconocido'
      toast({
        title: "Error de conexión",
        description: `Error: ${errorMessage}. Por favor, intenta de nuevo.`,
        variant: "destructive",
      })
    }

    setLoading(false)
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateEmail(resetEmail)) {
      toast({
        title: "Error",
        description: "El correo debe ser de Gmail, Hotmail o Outlook",
        variant: "destructive",
      })
      return
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString()

    // Simulate API call delay
    setLoading(true)

    setTimeout(() => {
      // In a real app, this would send an actual email
      console.log(`Código de verificación para ${resetEmail}: ${verificationCode}`)

      toast({
        title: "✅ Correo enviado",
        description: `Se ha enviado un código de verificación a ${resetEmail}. Revisa tu bandeja de entrada.`,
      })

      // Store the verification code temporarily (in real app, this would be server-side)
      localStorage.setItem("reset_code", verificationCode)
      localStorage.setItem("reset_email", resetEmail)

      setShowForgotPassword(false)
      setResetEmail("")
      setLoading(false)
    }, 2000)
  }

  const handleGoogleLogin = async () => {
    try {
      setLoading(true)
      const success = await login("usuario@gmail.com", "password123", userType)
      if (success) {
        toast({
          title: "¡Bienvenido!",
          description: "Has iniciado sesión con Google",
        })
        onClose()
      } else {
        toast({
          title: "Error",
          description: "No se pudo iniciar sesión con Google (simulado)",
          variant: "destructive",
        })
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "Fallo al iniciar sesión con Google (simulado)",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  if (showForgotPassword) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-gray-900">Recuperar Contraseña</DialogTitle>
            <p className="text-center text-gray-600">Ingresa tu correo para recibir un enlace de recuperación</p>
          </DialogHeader>

          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resetEmail">Correo Electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="resetEmail"
                  type="email"
                  placeholder="usuario@gmail.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setShowForgotPassword(false)} className="flex-1">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Volver
              </Button>
              <Button type="submit" className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a] text-white" disabled={loading}>
                {loading ? "Enviando..." : "Enviar Código"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-gray-900">Iniciar Sesión</DialogTitle>
          <p className="text-center text-gray-600">Como {userType === "user" ? "Usuario" : "Propietario"}</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Correo Electrónico</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="usuario@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Contraseña</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Mínimo 8 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full bg-[#3BAA6D] hover:bg-[#2d8f5a] text-white" disabled={loading}>
            {loading ? "Iniciando..." : "Iniciar Sesión"}
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-2 text-gray-500">O continúa con</span>
            </div>
          </div>

          <Button type="button" variant="outline" className="w-full bg-transparent" onClick={handleGoogleLogin}>
            <Chrome className="mr-2 h-4 w-4" />
            Iniciar con Google
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowForgotPassword(true)}
              className="text-sm text-[#3BAA6D] hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
