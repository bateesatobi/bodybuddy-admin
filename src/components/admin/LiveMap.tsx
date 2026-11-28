import { Chip } from '@/components/Chip';
import { primitiveColors, shadows } from '@boda/tokens';
import type { LatLng, Rider, SosAlert, Trip } from '@boda/types';
import L from 'leaflet';
import { MapPin, Radio } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const KAMPALA_CENTER: LatLng = { lat: 0.328, lng: 32.582 };

function riderIcon() {
  return L.divIcon({
    className: '',
    html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:${primitiveColors.yellow[400]};border:2px solid ${primitiveColors.ink};box-shadow:${shadows.card.css}"></span>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function sosIcon() {
  return L.divIcon({
    className: 'sos-pulse',
    html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${primitiveColors.danger};border:2px solid ${primitiveColors.dangerFg}"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
}

function FitBounds({ points }: { points: LatLng[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds.pad(0.2));
  }, [map, points]);
  return null;
}

interface LiveMapProps {
  riders?: Rider[];
  sosAlerts?: SosAlert[];
  tripRoute?: Trip | null;
  liveCount?: number;
  className?: string;
  heightClass?: string;
}

export function LiveMap({
  riders = [],
  sosAlerts = [],
  tripRoute,
  liveCount,
  className,
  heightClass = 'h-80',
}: LiveMapProps) {
  const points = useMemo(() => {
    const pts: LatLng[] = [];
    riders.forEach((r) => r.location && pts.push(r.location));
    sosAlerts.forEach((s) => pts.push(s.location));
    if (tripRoute) {
      pts.push(tripRoute.pickup, tripRoute.dropoff);
    }
    return pts.length ? pts : [KAMPALA_CENTER];
  }, [riders, sosAlerts, tripRoute]);

  return (
    <div className={`relative overflow-hidden rounded-lg border border-border ${heightClass} ${className ?? ''}`}>
      <div className="absolute left-3 top-3 z-[500] flex flex-wrap gap-2">
        {liveCount !== undefined ? (
          <Chip tone="live" dot>
            <Radio className="h-3 w-3" />
            {liveCount} live
          </Chip>
        ) : null}
      </div>
      <div className="absolute bottom-3 right-3 z-[500] rounded-md bg-surface-elevated/95 px-3 py-2 text-xs shadow-card">
        <p className="mb-1 font-semibold text-ink">Legend</p>
        <ul className="space-y-1 text-text-muted">
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-ink" /> Rider
          </li>
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-danger sos-pulse" /> SOS
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1 w-4 rounded bg-map-route" /> Route
          </li>
        </ul>
      </div>
      <MapContainer
        center={[KAMPALA_CENTER.lat, KAMPALA_CENTER.lng]}
        zoom={13}
        zoomControl={false}
        className="h-full w-full"
      >
        <ZoomControl position="topright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FitBounds points={points} />
        {riders.map(
          (r) =>
            r.location && (
              <Marker key={r.id} position={[r.location.lat, r.location.lng]} icon={riderIcon()}>
                <Popup>
                  <strong>{r.name}</strong>
                  <br />
                  {r.plate} · {r.stage}
                </Popup>
              </Marker>
            ),
        )}
        {sosAlerts.map((s) => (
          <Marker key={s.id} position={[s.location.lat, s.location.lng]} icon={sosIcon()}>
            <Popup>
              <strong>SOS · {s.locationName}</strong>
            </Popup>
          </Marker>
        ))}
        {tripRoute ? (
          <Polyline
            positions={[
              [tripRoute.pickup.lat, tripRoute.pickup.lng],
              [tripRoute.dropoff.lat, tripRoute.dropoff.lng],
            ]}
            pathOptions={{ color: primitiveColors.mapRoute, weight: 4 }}
          />
        ) : null}
      </MapContainer>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center pb-14">
        <span className="inline-flex items-center gap-1 rounded-pill bg-ink/80 px-3 py-1 text-xs text-white">
          <MapPin className="h-3 w-3" />
          Kampala
        </span>
      </div>
    </div>
  );
}