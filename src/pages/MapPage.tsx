import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Map, MapMarker, MarkerContent, MarkerTooltip, MapControls, useMap } from '@/components/ui/map'
import { fetchProperties } from '../api/properties'
import type { ListingProperty, Availability } from '../types/properties'

const AVAILABILITY_COLOR: Record<string, string> = {
  'disponible-arriendo':      '#3b82f6',
  'arrendada':                '#10b981',
  'arrendada-administracion': '#0d9488',
  'disponible-venta':         '#f59e0b',
  'no-disponible':            '#9ca3af',
}

const AVAILABILITY_LABEL: Record<string, string> = {
  'disponible-arriendo':      'Disponible arriendo',
  'arrendada':                'Arrendada',
  'arrendada-administracion': 'Arrendada con Administración',
  'disponible-venta':         'Disponible venta',
  'no-disponible':            'No disponible',
}

type FilterType = Availability | 'todas'

const FILTERS: FilterType[] = [
  'todas', 'disponible-arriendo', 'disponible-venta', 'arrendada', 'arrendada-administracion', 'no-disponible',
]

const FILTER_LABELS: Record<FilterType, string> = {
  'todas':                    'Todas',
  'disponible-arriendo':      'Arriendo',
  'disponible-venta':         'Venta',
  'arrendada':                'Arrendada',
  'arrendada-administracion': 'Administración',
  'no-disponible':            'No disponible',
}

const FILTER_COLORS: Record<FilterType, string> = {
  'todas': '#6366f1',
  ...(AVAILABILITY_COLOR as Record<Availability, string>),
}

function createHousePin(hex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="52" viewBox="0 0 40 52">
    <path d="M20 50 C20 50 3 31 3 18 A17 17 0 1 1 37 18 C37 31 20 50 20 50Z"
      fill="${hex}" stroke="white" stroke-width="1.5"/>
    <polygon points="20,8 9,18 31,18" fill="white" opacity="0.95"/>
    <rect x="11" y="18" width="18" height="13" fill="white" opacity="0.95"/>
    <rect x="16" y="23" width="8" height="8" fill="${hex}"/>
  </svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

interface GeoProperty extends ListingProperty {
  lat: number
  lng: number
}

async function geocode(p: ListingProperty): Promise<{ lat: number; lng: number } | null> {
  const q = [p.address, p.commune?.name, p.city.name, p.region.name, p.country.name]
    .filter(Boolean).join(', ')
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1`,
      { headers: { 'User-Agent': 'explo-front/1.0' } },
    )
    const data = await res.json() as { lat: string; lon: string }[]
    if (data[0]) return { lat: +data[0].lat, lng: +data[0].lon }
  } catch { }
  return null
}

function FlyToBounds({ geoProps }: { geoProps: GeoProperty[] }) {
  const { map, isLoaded } = useMap()
  const hasFitBounds = useRef(false)

  useEffect(() => {
    if (!map || !isLoaded || hasFitBounds.current || geoProps.length === 0) return
    hasFitBounds.current = true
    const lats = geoProps.map(p => p.lat)
    const lngs = geoProps.map(p => p.lng)
    if (geoProps.length === 1) {
      map.flyTo({ center: [lngs[0], lats[0]], zoom: 13, duration: 2000 })
    } else {
      map.fitBounds(
        [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
        { padding: 80, duration: 2000 },
      )
    }
  }, [map, isLoaded, geoProps])

  return null
}

function HeatmapLayer({ geoProps, visible }: { geoProps: GeoProperty[]; visible: boolean }) {
  const { map, isLoaded } = useMap()

  useEffect(() => {
    if (!map || !isLoaded) return
    const SOURCE = 'properties-heat'
    const LAYER = 'properties-heatmap'
    if (map.getLayer(LAYER)) map.removeLayer(LAYER)
    if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    if (!visible || geoProps.length === 0) return
    map.addSource(SOURCE, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: geoProps.map(p => ({
          type: 'Feature' as const,
          geometry: { type: 'Point' as const, coordinates: [p.lng, p.lat] },
          properties: {},
        })),
      },
    })
    map.addLayer({
      id: LAYER, type: 'heatmap', source: SOURCE,
      paint: {
        'heatmap-weight': 1, 'heatmap-intensity': 1.2,
        'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'],
          0, 'rgba(0,0,0,0)', 0.3, 'rgba(251,146,60,0.45)',
          0.7, 'rgba(239,68,68,0.65)', 1, 'rgba(220,38,38,0.85)',
        ],
        'heatmap-radius': 40, 'heatmap-opacity': 0.85,
      },
    })
    return () => {
      if (map.getLayer(LAYER)) map.removeLayer(LAYER)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
  }, [map, isLoaded, geoProps, visible])

  return null
}

export default function MapaPage() {
  const [geoProps, setGeoProps]       = useState<GeoProperty[]>([])
  const [filter, setFilter]           = useState<FilterType>('todas')
  const [showHeatmap, setShowHeatmap] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    async function load() {
      const props = await fetchProperties()
      for (const p of props) {
        if (cancelled) return
        const coords = await geocode(p)
        if (coords) setGeoProps(prev => [...prev, { ...p, ...coords }])
        await new Promise(r => setTimeout(r, 1100))
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  return (
    <div className="p-6">
      <div style={{ height: '80vh', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)' }}>
        <Map center={[-70.6506, -33.4569]} zoom={5}>

          <MapControls position="top-right" showZoom showCompass />
          <FlyToBounds geoProps={geoProps} />
          <HeatmapLayer geoProps={geoProps} visible={showHeatmap} />

          {/* Filter panel */}
          <div
            className="absolute top-3 left-3 md:top-4 md:left-4 z-10 flex flex-col min-w-37 md:min-w-60"
            style={{
              background: 'rgba(255,255,255,0.92)',
              backdropFilter: 'blur(14px)',
              WebkitBackdropFilter: 'blur(14px)',
              border: '1px solid rgba(17,24,39,0.08)',
              borderRadius: '13px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
            }}
          >
            <div className="px-3.5 pt-3 pb-2.5" style={{ borderBottom: '1px solid rgba(17,24,39,0.07)' }}>
              <p style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.11em', textTransform: 'uppercase', color: '#6b7280' }}>
                Estado
              </p>
            </div>
            <div className="p-2 flex flex-col gap-0.5">
              {FILTERS.map(f => {
                const active = filter === f
                const color  = FILTER_COLORS[f]
                return (
                  <button key={f} onClick={() => setFilter(f)} className="flex items-center gap-2.5 rounded-lg transition-all text-left w-full cursor-pointer"
                    style={{ padding: '7px 10px', background: active ? 'rgba(17,24,39,0.04)' : 'transparent', borderLeft: `2.5px solid ${active ? color : 'transparent'}` }}
                  >
                    <span className="rounded-full flex-shrink-0" style={{ width: 7, height: 7, backgroundColor: color, opacity: active ? 1 : 0.38, boxShadow: active ? `0 0 7px ${color}` : 'none', transition: 'box-shadow 0.2s, opacity 0.2s' }} />
                    <span style={{ fontSize: '12px', fontWeight: active ? 600 : 400, color: active ? '#111827' : '#6b7280', transition: 'color 0.2s', letterSpacing: '0.01em' }}>
                      {FILTER_LABELS[f]}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="p-2 pt-1.5" style={{ borderTop: '1px solid rgba(17,24,39,0.07)' }}>
              <button onClick={() => setShowHeatmap(h => !h)} className="flex items-center gap-2.5 rounded-lg w-full transition-all cursor-pointer"
                style={{ padding: '7px 10px', background: showHeatmap ? 'rgba(239,68,68,0.07)' : 'transparent', borderLeft: `2.5px solid ${showHeatmap ? '#ef4444' : 'transparent'}` }}
              >
                <span className="rounded-full flex-shrink-0" style={{ width: 7, height: 7, backgroundColor: '#ef4444', opacity: showHeatmap ? 1 : 0.38, boxShadow: showHeatmap ? '0 0 7px #ef4444' : 'none', transition: 'box-shadow 0.2s, opacity 0.2s' }} />
                <span style={{ fontSize: '12px', fontWeight: showHeatmap ? 600 : 400, color: showHeatmap ? '#111827' : '#6b7280', transition: 'color 0.2s', letterSpacing: '0.01em' }}>
                  Heatmap
                </span>
              </button>
            </div>
          </div>

          {/* Property markers */}
          {geoProps.map(prop => {
            const color    = AVAILABILITY_COLOR[prop.availability] ?? '#6366f1'
            const isActive = filter === 'todas' || filter === prop.availability
            return (
              <MapMarker
                key={prop.id}
                longitude={prop.lng}
                latitude={prop.lat}
                onClick={() => navigate(`/propiedades/${prop.id}`)}
              >
                <MarkerContent>
                  <img
                    src={createHousePin(color)}
                    width={40}
                    height={52}
                    alt={prop.name}
                    style={{ opacity: isActive ? 1 : 0.2, transform: isActive ? 'scale(1)' : 'scale(0.75)', transition: 'opacity 0.2s, transform 0.2s', display: 'block' }}
                  />
                </MarkerContent>
                <MarkerTooltip>
                  <div style={{ minWidth: 180 }}>
                    <p className="font-semibold text-white text-[13px] leading-tight mb-0.5 truncate">{prop.name}</p>
                    <p className="text-[11px] text-white/70 mb-1 truncate capitalize">{prop.category}</p>
                    <p className="text-[11px] text-white/60 mb-1.5 truncate">{prop.address}</p>
                    <div className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                      <span className="text-[11px] font-semibold" style={{ color }}>{AVAILABILITY_LABEL[prop.availability] ?? prop.availability}</span>
                    </div>
                    {prop.financials && (
                      <div className="mt-1.5 pt-1.5 border-t border-white/20 text-[11px] font-bold text-emerald-400">
                        ${prop.financials.monthlyRentCLP.toLocaleString('es-CL')} CLP/mes
                      </div>
                    )}
                  </div>
                </MarkerTooltip>
              </MapMarker>
            )
          })}
        </Map>
      </div>
    </div>
  )
}
