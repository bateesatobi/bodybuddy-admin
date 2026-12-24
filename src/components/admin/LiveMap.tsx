import { Chip } from '@/components/Chip';
import { primitiveColors, shadows } from '@boda/tokens';
import type { LatLng, Rider, SosAlert, Trip } from '@boda/types';
import L from 'leaflet';
import { MapPin, Radio } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Polyline, Popup, TileLayer, ZoomControl, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const DEFAULT_CENTER: LatLng = { lat: 0.328, lng: 32.582 };

function FitBounds({ points }: { points: LatLng[] }) {
  const map = useMap();
  const key = points.map((p) => `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`).join('|');
  useEffect(() => {
    if (points.length === 0) return;
    const bounds = L.latLngBounds(points.map((p) => [p.lat, p.lng]));
    map.fitBounds(bounds.pad(0.2), { maxZoom: 15 });
  }, [map, key, points]);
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
  const riderDivIcon = useMemo(
    () =>
      L.divIcon({
        className: '',
        html: `<span style="display:block;width:14px;height:14px;border-radius:9999px;background:${primitiveColors.whatsappPrimary};border:2px solid ${primitiveColors.white};box-shadow:${shadows.card.css}"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      }),
    [],
  );

  const sosDivIcon = useMemo(
    () =>
      L.divIcon({
        className: 'sos-pulse rounded-full',
        html: `<span style="display:block;width:16px;height:16px;border-radius:9999px;background:${primitiveColors.danger};border:2px solid ${primitiveColors.dangerFg}"></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
    [],
  );

  const locatedRiders = useMemo(() => riders.filter((r) => Boolean(r.location)), [riders]);
  const locatedSos = useMemo(
    () => sosAlerts.filter((s) => s.hasCoordinates !== false),
    [sosAlerts],
  );

  const points = useMemo(() => {
    const pts: LatLng[] = [];
    locatedRiders.forEach((r) => r.location && pts.push(r.location));
    locatedSos.forEach((s) => pts.push(s.location));
    if (tripRoute) {
      pts.push(tripRoute.pickup, tripRoute.dropoff);
    }
    return pts.length ? pts : [DEFAULT_CENTER];
  }, [locatedRiders, locatedSos, tripRoute]);

  const badgeLabel = useMemo(() => {
    if (tripRoute) {
      return `${tripRoute.pickupName} → ${tripRoute.dropoffName}`;
    }
    const parts: string[] = [];
    if (locatedRiders.length > 0) {
      parts.push(`${locatedRiders.length} ${locatedRiders.length === 1 ? 'rider' : 'riders'}`);
    }
    if (locatedSos.length > 0) {
      parts.push(`${locatedSos.length} SOS`);
    }
    return parts.length > 0 ? parts.join(' · ') : 'No live markers';
  }, [locatedRiders.length, locatedSos.length, tripRoute]);

  return (
    <div
      role="region"
      aria-label="Live operations map"
      className={`relative overflow-hidden rounded-lg border border-border ${heightClass} ${className ?? ''}`}
    >
      <div className="absolute left-3 top-3 z-[500] flex flex-wrap gap-2">
        {liveCount !== undefined ? (
          <Chip tone="live" dot>
            <Radio className="h-3 w-3" aria-hidden />
            {liveCount} live
          </Chip>
        ) : null}
      </div>
      <div className="absolute bottom-3 right-3 z-[500] rounded-md bg-surface-elevated/95 px-3 py-2 text-xs shadow-card">
        <p className="mb-1 font-semibold text-ink">Legend</p>
        <ul className="space-y-1 text-text-muted">
          <li className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-primary-soft" aria-hidden />{' '}
            Rider
          </li>
          <li className="flex items-center gap-2">
            <span className="sos-pulse h-2.5 w-2.5 rounded-full bg-danger" aria-hidden /> SOS
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1 w-4 rounded bg-map-route" aria-hidden /> Route
          </li>
        </ul>
      </div>
      <MapContainer
        center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
        zoom={13}
        zoomControl={false}
        className="h-full w-full"
      >
        <ZoomControl position="topright" />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          subdomains="abcd"
          maxZoom={19}
        />
        <FitBounds points={points} />
        {locatedRiders.map(
          (r) =>
            r.location && (
              <Marker
                key={r.id}
                position={[r.location.lat, r.location.lng]}
                icon={riderDivIcon}
              >
                <Popup>
                  <strong>{r.name}</strong>
                  <br />
                  {r.plate} · {r.stage}
                </Popup>
              </Marker>
            ),
        )}
        {locatedSos.map((s) => (
          <Marker key={s.id} position={[s.location.lat, s.location.lng]} icon={sosDivIcon}>
            <Popup>
              <strong>SOS · {s.locationName}</strong>
              {s.passengerName ? (
                <>
                  <br />
                  {s.passengerName}
                </>
              ) : null}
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
      <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
        <span className="inline-flex max-w-[70%] items-center gap-1 truncate rounded-pill bg-ink/80 px-3 py-1 text-xs text-white">
          <MapPin className="h-3 w-3 shrink-0" aria-hidden />
          <span className="truncate">{badgeLabel}</span>
        </span>
      </div>
    </div>
  );
}
