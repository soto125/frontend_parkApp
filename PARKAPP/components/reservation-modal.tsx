"use client"

import type React from "react"

import { useState } from "react"
import apiClient from '@/lib/api'
import { useAuth } from '@/hooks/use-auth'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, CreditCard, QrCode, Download, Navigation, Smartphone, CheckCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ReservationModalProps {
  parking: any
  isOpen: boolean
  onClose: () => void
  isModifying?: boolean
  existingReservation?: any
}

export default function ReservationModal({
  parking,
  isOpen,
  onClose,
  isModifying = false,
  existingReservation,
}: ReservationModalProps) {
  const { user } = useAuth()
  // Normalize hourly rate from backend/frontend shapes
  const unitRate = Number((parking as any)?.hourlyRate ?? (parking as any)?.price ?? 0)
  const [step, setStep] = useState(1) // 1: form, 2: payment, 3: confirmation
  const [formData, setFormData] = useState({
    startDate: existingReservation?.startDate || "",
    startTime: existingReservation?.startTime || "",
    endDate: existingReservation?.endDate || "",
    endTime: existingReservation?.endTime || "",
    paymentMethod: "card",
  })
  const [paymentData, setPaymentData] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardName: "",
  })
  const [loading, setLoading] = useState(false)
  const [reservationCode, setReservationCode] = useState(existingReservation?.code || "")
  const { toast } = useToast()

  const calculateTotal = () => {
    if (!formData.startDate || !formData.startTime || !formData.endDate || !formData.endTime) {
      return 0
    }

    // Create date objects for start and end times
    const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`)
    const endDateTime = new Date(`${formData.endDate}T${formData.endTime}`)

    // Calculate difference in milliseconds
    const diffMs = endDateTime.getTime() - startDateTime.getTime()

    // Convert to hours (rounded up to next hour for parking billing)
    const hours = Math.ceil(diffMs / (1000 * 60 * 60))

    // Ensure minimum 1 hour charge
    const billableHours = Math.max(1, hours)

  return unitRate * billableHours
  }

  const getDuration = () => {
    if (!formData.startDate || !formData.startTime || !formData.endDate || !formData.endTime) {
      return "Selecciona fechas y horas"
    }

    const startDateTime = new Date(`${formData.startDate}T${formData.startTime}`)
    const endDateTime = new Date(`${formData.endDate}T${formData.endTime}`)
    const diffMs = endDateTime.getTime() - startDateTime.getTime()
    const hours = Math.ceil(diffMs / (1000 * 60 * 60))
    const billableHours = Math.max(1, hours)

    return `${billableHours} hora${billableHours !== 1 ? "s" : ""}`
  }

  const validateForm = () => {
    if (!formData.startDate || !formData.startTime || !formData.endDate || !formData.endTime) {
      toast({
        title: "Campos incompletos",
        description: "Por favor completa todos los campos de fecha y hora",
        variant: "destructive",
      })
      return false
    }
    return true
  }

  const validatePayment = () => {
    if (formData.paymentMethod === "card") {
      if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv || !paymentData.cardName) {
        toast({
          title: "Datos de pago incompletos",
          description: "Por favor completa todos los datos de la tarjeta",
          variant: "destructive",
        })
        return false
      }
      if (paymentData.cardNumber.replace(/\s/g, "").length < 16) {
        toast({
          title: "Número de tarjeta inválido",
          description: "El número de tarjeta debe tener 16 dígitos",
          variant: "destructive",
        })
        return false
      }
    }
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validatePayment()) {
      return
    }

    setLoading(true)

    try {
      // Build LocalDateTime strings without timezone (backend expects LocalDateTime)
      const start = `${formData.startDate}T${formData.startTime.length === 5 ? formData.startTime + ':00' : formData.startTime}`
      const end = `${formData.endDate}T${formData.endTime.length === 5 ? formData.endTime + ':00' : formData.endTime}`

      if (!user?.id) {
        throw new Error('Debes iniciar sesión para crear una reserva')
      }

      const payload = {
        userId: user.id,
        parkingId: (parking as any)?.id,
        startTime: start,
        endTime: end,
        totalPrice: Number(calculateTotal()),
        status: 'PENDING'
      }

      const created = await apiClient.post<any>('/reservations', payload)

      const code = created?.id || existingReservation?.code || `PK${Math.random().toString(36).substr(2, 8).toUpperCase()}`
      setReservationCode(String(code))
      setStep(3)

      toast({
        title: isModifying ? '¡Reserva modificada!' : '¡Reserva confirmada!',
        description: `Tu código de acceso es: ${code}`,
      })

      // Optional reminder
      setTimeout(() => {
        toast({
          title: '⏰ Recordatorio',
          description: 'Tu reserva vence en 30 minutos. ¡No olvides llegar a tiempo!',
        })
      }, 5000)
    } catch (err: any) {
      console.error('Error creando reserva:', err)
      toast({
        title: 'No se pudo crear la reserva',
        description: err?.message || 'Intenta de nuevo más tarde',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = () => {
    if (!validateForm()) {
      return
    }
    setStep(2)
  }

  const downloadReceipt = () => {
    const receiptContent = `
RECIBO DE RESERVA - PARKAPP
============================

Parqueadero: ${parking.name}
Dirección: ${parking.address}
Municipio: ${parking.municipality}
Tipo: ${parking.type === "public" ? "Público" : "Privado"}

DETALLES DE LA RESERVA:
Fecha entrada: ${formData.startDate}
Hora entrada: ${formData.startTime}
Fecha salida: ${formData.endDate}
Hora salida: ${formData.endTime}

Código de acceso: ${reservationCode}
Total pagado: $${calculateTotal().toLocaleString()}
Método de pago: ${formData.paymentMethod === "card" ? "Tarjeta" : "Nequi"}

SERVICIOS INCLUIDOS:
${parking.features?.join(", ") || "Estacionamiento básico"}

¡Gracias por usar ParkApp!
Soporte: soporte@parkapp.com
    `

    const element = document.createElement("a")
    const file = new Blob([receiptContent], { type: "text/plain" })

    element.href = URL.createObjectURL(file)
    element.download = `recibo-${reservationCode}.txt`
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)

    toast({
      title: "📄 Recibo descargado",
      description: "El recibo se ha guardado en tu dispositivo",
    })
  }

  const navigateToParking = () => {
    const address = encodeURIComponent(parking.address)
    const url = `https://www.google.com/maps/dir/?api=1&destination=${address}&travelmode=driving`
    window.open(url, "_blank")

    toast({
      title: "🧭 Navegando...",
      description: `Abriendo Google Maps para llegar a ${parking.name}`,
    })
  }

  if (step === 3) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold text-[#3BAA6D] flex items-center justify-center gap-2">
              <CheckCircle className="w-8 h-8" />
              ¡Reserva Confirmada!
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <Card className="bg-[#3BAA6D] text-white">
              <CardContent className="p-6 text-center">
                <QrCode className="w-16 h-16 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Código de Acceso</h3>
                <div className="text-3xl font-mono font-bold tracking-wider">{reservationCode}</div>
                <p className="text-green-100 mt-2">Presenta este código en el parqueadero</p>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Parqueadero:</span>
                <span className="font-medium">{parking.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Dirección:</span>
                <span className="font-medium text-right">{parking.address}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fecha:</span>
                <span className="font-medium">{formData.startDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Horario:</span>
                <span className="font-medium">
                  {formData.startTime} - {formData.endTime}
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-[#3BAA6D]">${calculateTotal().toLocaleString()}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button onClick={downloadReceipt} variant="outline" className="flex items-center gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                Descargar Recibo
              </Button>
              <Button onClick={navigateToParking} className="bg-[#3BAA6D] hover:bg-[#2d8f5a] flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                Continuar Navegando
              </Button>
            </div>

            <Button onClick={onClose} variant="outline" className="w-full bg-transparent">
              Ir al Inicio
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  if (step === 2) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-2xl font-bold">Método de Pago</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-3">
              <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={formData.paymentMethod === "card"}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <CreditCard className="w-5 h-5 text-gray-600" />
                <span>Tarjeta de Crédito/Débito</span>
              </label>

              <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="payment"
                  value="nequi"
                  checked={formData.paymentMethod === "nequi"}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                />
                <Smartphone className="w-5 h-5 text-purple-600" />
                <span>Nequi</span>
              </label>
            </div>

            {formData.paymentMethod === "card" && (
              <div className="space-y-3">
                <div>
                  <Label>Número de Tarjeta *</Label>
                  <Input
                    placeholder="1234 5678 9012 3456"
                    value={paymentData.cardNumber}
                    onChange={(e) => setPaymentData({ ...paymentData, cardNumber: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Vencimiento *</Label>
                    <Input
                      placeholder="MM/AA"
                      value={paymentData.expiryDate}
                      onChange={(e) => setPaymentData({ ...paymentData, expiryDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label>CVV *</Label>
                    <Input
                      placeholder="123"
                      value={paymentData.cvv}
                      onChange={(e) => setPaymentData({ ...paymentData, cvv: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label>Nombre del Titular *</Label>
                  <Input
                    placeholder="Como aparece en la tarjeta"
                    value={paymentData.cardName}
                    onChange={(e) => setPaymentData({ ...paymentData, cardName: e.target.value })}
                    required
                  />
                </div>
              </div>
            )}

            {formData.paymentMethod === "nequi" && (
              <div className="text-center p-6 bg-purple-50 rounded-lg">
                <Smartphone className="w-12 h-12 text-purple-600 mx-auto mb-3" />
                <p className="text-purple-800 font-medium">Serás redirigido a Nequi para completar el pago</p>
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total a pagar:</span>
                <span className="text-[#3BAA6D]">${calculateTotal().toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
                Volver
              </Button>
              <Button type="submit" disabled={loading} className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a]">
                {loading ? "Procesando..." : "Confirmar Pago"}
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
          <DialogTitle className="text-center text-2xl font-bold">
            {isModifying ? "Modificar Reserva" : "Reservar Parqueadero"}
          </DialogTitle>
        </DialogHeader>

        <div className="mb-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-2">{parking.name}</h3>
              <p className="text-sm text-gray-600 mb-2">{parking.address}</p>
              <div className="flex items-center justify-between">
                <Badge variant={parking.type === "public" ? "secondary" : "default"}>
                  {parking.type === "public" ? "Público" : "Privado"}
                </Badge>
                <span className="font-bold text-[#3BAA6D]">${unitRate.toLocaleString()}/hora</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            handlePayment()
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="startDate">Fecha de Entrada</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="startTime">Hora de Entrada</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="endDate">Fecha de Salida</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="endTime">Hora de Salida</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="endTime"
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-medium">Duración:</span>
              <span className="text-sm text-gray-600">{getDuration()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-medium">Estimado total:</span>
              <span className="text-xl font-bold text-[#3BAA6D]">${calculateTotal().toLocaleString()}</span>
            </div>
            <p className="text-sm text-gray-600 mt-1">*Cobro mínimo de 1 hora. Se redondea hacia arriba.</p>
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancelar
            </Button>
            <Button type="submit" className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a]">
              Continuar al Pago
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
