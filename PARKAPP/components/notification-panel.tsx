"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertTriangle, Bell } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"

interface NotificationPanelProps {
  isOpen: boolean
  onClose: () => void
}

export default function NotificationPanel({ isOpen, onClose }: NotificationPanelProps) {
  const [notifications, setNotifications] = useState<any[]>([])
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    const storedNotifications = localStorage.getItem(`parkapp_notifications_${user?.id}`)
    if (storedNotifications) {
      setNotifications(JSON.parse(storedNotifications))
    }
  }, [user?.id])

  useEffect(() => {
    if (user?.id && notifications.length > 0) {
      localStorage.setItem(`parkapp_notifications_${user.id}`, JSON.stringify(notifications))
    }
  }, [notifications, user?.id])

  const markAllAsRead = () => {
    if (notifications.length === 0) return

    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    toast({
      title: "✅ Notificaciones marcadas",
      description: "Todas las notificaciones han sido marcadas como leídas",
    })
  }

  const getIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />
      case "info":
        return <Bell className="w-5 h-5 text-blue-500" />
      default:
        return <Bell className="w-5 h-5 text-gray-500" />
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Notificaciones</span>
            {unreadCount > 0 && (
              <Badge variant="destructive" className="ml-2">
                {unreadCount}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3 max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Bell className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No tienes notificaciones</p>
              <p className="text-sm mt-2">Las notificaciones aparecerán cuando hagas reservas o pagos</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <Card key={notification.id} className={`${!notification.read ? "border-[#3BAA6D] bg-green-50" : ""}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    {getIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-sm">{notification.title}</h4>
                        <span className="text-xs text-gray-500">{notification.time}</span>
                      </div>
                      <p className="text-sm text-gray-600">{notification.message}</p>
                    </div>
                    {!notification.read && <div className="w-2 h-2 bg-[#3BAA6D] rounded-full mt-1"></div>}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <div className="flex gap-2 pt-4 border-t">
          <Button
            variant="outline"
            className="flex-1 bg-transparent"
            size="sm"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            Marcar todas como leídas
          </Button>
          <Button onClick={onClose} className="flex-1 bg-[#3BAA6D] hover:bg-[#2d8f5a]" size="sm">
            Cerrar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
