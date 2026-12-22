import { useMemo } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Warehouse marker icon
const warehouseIcon = new L.DivIcon({
  className: '',
  html: `
    <div style="
      width: 16px;
      height: 16px;
      background: #2563EB;
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 1px 5px rgba(0,0,0,0.4);
    "></div>
  `,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

// Get disaster marker colour
function getSeverityColor(severity) {
  switch ((severity ?? '').toLowerCase()) {
    case 'critical':
      return '#DC2626'
    case 'high':
      return '#F97316'
    case 'moderate':
      return '#F59E0B'
    default:
      return '#10B981'
  }
}

// Automatically fit map to available locations
function FitMapBounds({ warehouses, events }) {
  const map = useMap()

  const locations = [
    ...warehouses.map((w) => [Number(w.latitude), Number(w.longitude)]),
    ...events.map((e) => [Number(e.latitude), Number(e.longitude)]),
  ].filter(([lat, lng]) =>
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  )

  if (locations.length > 0) {
    const bounds = L.latLngBounds(locations)
    map.fitBounds(bounds, { padding: [35, 35], maxZoom: 7 })
  }

  return null
}

export default function DisasterMap({
  warehouses = [],
  events = [],
  height = '500px',
}) {
  const validWarehouses = useMemo(
    () => warehouses.filter((w) =>
      Number.isFinite(Number(w.latitude)) &&
      Number.isFinite(Number(w.longitude)) &&
      Math.abs(Number(w.latitude)) <= 90 &&
      Math.abs(Number(w.longitude)) <= 180
    ),
    [warehouses]
  )

  const validEvents = useMemo(
    () => events.filter((e) =>
      Number.isFinite(Number(e.latitude)) &&
      Number.isFinite(Number(e.longitude)) &&
      Math.abs(Number(e.latitude)) <= 90 &&
      Math.abs(Number(e.longitude)) <= 180
    ),
    [events]
  )

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0]">
      {/* Map legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 bg-white px-4 py-3 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <span className="w-3 h-3 rounded-full bg-[#2563EB]" />
          Warehouses ({validWarehouses.length})
        </div>

        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <span className="w-3 h-3 rounded-full bg-[#DC2626]" />
          Critical
        </div>

        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <span className="w-3 h-3 rounded-full bg-[#F97316]" />
          High
        </div>

        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <span className="w-3 h-3 rounded-full bg-[#F59E0B]" />
          Moderate
        </div>

        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <span className="w-3 h-3 rounded-full bg-[#10B981]" />
          Low
        </div>

        <span className="text-xs text-[#64748B] ml-auto">
          {validEvents.length} disaster events
        </span>
      </div>

      {/* Interactive map */}
      <MapContainer
        center={[22.5, 80]}
        zoom={5}
        scrollWheelZoom
        style={{ height, width: '100%', background: '#E2E8F0' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitMapBounds
          warehouses={validWarehouses}
          events={validEvents}
        />

        {/* Warehouse markers */}
        {validWarehouses.map((warehouse) => (
          <Marker
            key={`warehouse-${warehouse.id}`}
            position={[
              Number(warehouse.latitude),
              Number(warehouse.longitude),
            ]}
            icon={warehouseIcon}
          >
            <Popup>
              <div style={{ minWidth: 180 }}>
                <strong>{warehouse.name ?? 'Warehouse'}</strong>
                <p>Code: {warehouse.warehouse_code ?? '—'}</p>
                <p>Address: {warehouse.address ?? '—'}</p>
                <p>
                  Status:{' '}
                  {String(warehouse.is_active) === 'true'
                    ? 'Active'
                    : 'Inactive'}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Disaster event markers */}
        {validEvents.map((event) => {
          const color = getSeverityColor(event.severity)

          return (
            <CircleMarker
              key={`event-${event.event_id}`}
              center={[
                Number(event.latitude),
                Number(event.longitude),
              ]}
              radius={
                event.severity?.toLowerCase() === 'critical'
                  ? 9
                  : event.severity?.toLowerCase() === 'high'
                    ? 7
                    : 5
              }
              pathOptions={{
                color: '#FFFFFF',
                weight: 1.5,
                fillColor: color,
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <div style={{ minWidth: 190 }}>
                  <strong>{event.event_name}</strong>

                  <p>Type: {event.event_type}</p>
                  <p>Date: {event.event_date?.slice(0, 10) ?? '—'}</p>
                  <p>Magnitude: {event.magnitude ?? '—'}</p>

                  <p>
                    Impact score: {event.impact_score ?? '—'}
                  </p>

                  <p>
                    Severity:{' '}
                    <strong style={{ color }}>
                      {event.severity ?? 'Unknown'}
                    </strong>
                  </p>

                  <p>
                    Coordinates: {Number(event.latitude).toFixed(4)},{' '}
                    {Number(event.longitude).toFixed(4)}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          )
        })}
      </MapContainer>
    </div>
  )
}