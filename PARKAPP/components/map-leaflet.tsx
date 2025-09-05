'use client'

import { useEffect, useRef } from 'react'
import L, { Map as LeafletMap } from 'leaflet'
import 'leaflet/dist/leaflet.css'

type Parking = {
  id: string
  name: string
  latitude: number
  longitude: number
  hourlyRate?: number
}

interface MapLeafletProps {
  parkings: Parking[]
  center?: { lat: number; lng: number }
  zoom?: number
  onSelect?: (parkingId: string) => void
}

export default function MapLeaflet({ parkings, center = { lat: 6.2442, lng: -75.5812 }, zoom = 12, onSelect }: MapLeafletProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletRef = useRef<LeafletMap | null>(null)
  const markersRef = useRef<L.LayerGroup | null>(null)

  // init map
  useEffect(() => {
    if (!mapRef.current || leafletRef.current) return
    const map = L.map(mapRef.current).setView([center.lat, center.lng], zoom)
    leafletRef.current = map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map)
    markersRef.current = L.layerGroup().addTo(map)
  }, [])

  // update center/zoom
  useEffect(() => {
    const map = leafletRef.current
    if (!map) return
    map.setView([center.lat, center.lng], zoom)
  }, [center.lat, center.lng, zoom])

  // update markers
  useEffect(() => {
    const group = markersRef.current
    const map = leafletRef.current
    if (!group || !map) return
    group.clearLayers()
    // Simple inline marker icon to avoid external image dependencies
    const markerIcon = L.divIcon({
      className: 'parkapp-marker',
      html: `<div style="width:18px;height:18px;border-radius:50%;background:#3BAA6D;border:2px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.3)"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      popupAnchor: [0, -10]
    })
    parkings.forEach(p => {
      if (typeof p.latitude !== 'number' || typeof p.longitude !== 'number') return
      const m = L.marker([p.latitude, p.longitude], { icon: markerIcon })
      m.bindPopup(`<b>${p.name}</b><br/>$${Number(p.hourlyRate ?? 0).toLocaleString()} / hora`)
      m.on('click', () => onSelect?.(p.id))
      m.addTo(group)
    })
  }, [parkings])

  return <div ref={mapRef} className="w-full h-full rounded-lg overflow-hidden" />
}
