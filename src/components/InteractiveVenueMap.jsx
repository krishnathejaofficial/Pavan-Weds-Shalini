import { useCallback, useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Car, LocateFixed, Navigation, Plane, Route, Train } from 'lucide-react';
import { WEDDING_CONFIG } from '../data/weddingConfig';

const HUB_ICONS = { Plane, Train };

function formatDuration(seconds) {
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h} hr ${m} min` : `${h} hr`;
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function makePinIcon(label, isVenue = false) {
  return L.divIcon({
    className: 'custom-wedding-pin',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
      <div style="background:${isVenue ? '#B3162F' : '#0B1C3D'};color:#FFF3C4;border:2px solid #D4AF5A;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,0.45);">${label}</div>
      <div style="width:12px;height:12px;margin-top:3px;border-radius:999px;background:${isVenue ? '#FDE68A' : '#60A5FA'};border:2.5px solid #07142B;box-shadow:0 0 10px rgba(212,175,90,0.8);"></div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function InteractiveVenueMap({ t, onToast }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const routeLayerRef = useRef(null);
  const originMarkerRef = useRef(null);

  const [selectedId, setSelectedId] = useState('gpd');
  const [routeInfo, setRouteInfo] = useState({
    label: 'Gummidipoondi Railway (GPD)',
    distKm: '24.0 km',
    duration: '35 min',
    source: 'Estimated',
    origin: { lat: 13.4096, lon: 80.1236 },
  });
  const [loadingRoute, setLoadingRoute] = useState(false);

  const drawRoute = useCallback(async (fromLat, fromLon, label, id, signal) => {
    const dest = WEDDING_CONFIG.venueCoords;
    setSelectedId(id);
    setLoadingRoute(true);

    const map = mapRef.current;
    if (map) {
      if (originMarkerRef.current) {
        originMarkerRef.current.remove();
      }
      originMarkerRef.current = L.marker([fromLat, fromLon], {
        icon: makePinIcon(label.split(' (')[0], false),
      }).addTo(map);
    }

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${fromLon},${fromLat};${dest.lon},${dest.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url, { signal });
      if (!res.ok) throw new Error('OSRM error');
      const json = await res.json();
      const route = json.routes?.[0];
      if (!route?.geometry?.coordinates?.length) throw new Error('No route');

      const latLngs = route.geometry.coordinates.map(([lng, lt]) => [lt, lng]);

      if (map) {
        if (routeLayerRef.current) routeLayerRef.current.remove();
        routeLayerRef.current = L.polyline(latLngs, {
          color: '#D97706',
          weight: 5,
          opacity: 0.92,
        }).addTo(map);

        const bounds = L.latLngBounds(latLngs);
        map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
      }

      setRouteInfo({
        label,
        distKm: `${(route.distance / 1000).toFixed(1)} km`,
        duration: formatDuration(route.duration),
        source: 'OSRM Live Drive',
        origin: { lat: fromLat, lon: fromLon },
      });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      const straight = haversineKm(fromLat, fromLon, dest.lat, dest.lon);
      if (map) {
        if (routeLayerRef.current) routeLayerRef.current.remove();
        const line = [
          [fromLat, fromLon],
          [dest.lat, dest.lon],
        ];
        routeLayerRef.current = L.polyline(line, {
          color: '#D4AF5A',
          weight: 3.5,
          dashArray: '6 6',
        }).addTo(map);
        map.fitBounds(L.latLngBounds(line), { padding: [36, 36], maxZoom: 13 });
      }
      setRouteInfo({
        label,
        distKm: `~${Math.round(straight * 1.25)} km`,
        duration: `${Math.max(15, Math.round((straight * 1.25) * 1.5))} min`,
        source: 'Road Estimate',
        origin: { lat: fromLat, lon: fromLon },
      });
    } finally {
      setLoadingRoute(false);
    }
  }, []);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return undefined;

    const { lat, lon } = WEDDING_CONFIG.venueCoords;
    const map = L.map(mapElRef.current, {
      center: [lat, lon],
      zoom: 11,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.marker([lat, lon], {
      icon: makePinIcon(WEDDING_CONFIG.venueName, true),
    })
      .addTo(map)
      .bindPopup(`<b>${WEDDING_CONFIG.venueName}</b><br/>${WEDDING_CONFIG.venueCity}`);

    mapRef.current = map;

    const controller = new AbortController();
    const defaultHub = WEDDING_CONFIG.travelHubs.find((h) => h.id === 'gpd');
    if (defaultHub) {
      drawRoute(
        defaultHub.lat,
        defaultHub.lon,
        t.hubNames?.[defaultHub.id] || 'Gummidipoondi Railway',
        defaultHub.id,
        controller.signal
      );
    }

    return () => {
      controller.abort();
      map.remove();
      mapRef.current = null;
      routeLayerRef.current = null;
      originMarkerRef.current = null;
    };
  }, [drawRoute, t.hubNames]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      onToast?.('GPS not supported on this browser');
      return;
    }
    setLoadingRoute(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        drawRoute(pos.coords.latitude, pos.coords.longitude, 'Your Location', 'gps');
      },
      () => {
        setLoadingRoute(false);
        onToast?.('Location permission denied — tap any travel hub below');
      },
      { enableHighAccuracy: true, timeout: 9000 }
    );
  };

  const directionsHref = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${routeInfo.origin.lat},${routeInfo.origin.lon};${WEDDING_CONFIG.venueCoords.lat},${WEDDING_CONFIG.venueCoords.lon}`;

  return (
    <div className="mt-6 rounded-3xl border border-[#D4AF5A]/55 bg-theme-card/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF5A]">
            <Route className="h-3.5 w-3.5" />
            <span>Interactive Route Map</span>
          </p>
          <p className="mt-0.5 text-[11px] text-[#FBF7EE]/80">
            Tap GPS or a hub to calculate live road distance &amp; cab time
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseMyLocation}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#D4AF5A]/65 bg-theme-elevated/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FFF3C4] shadow transition hover:brightness-110 active:scale-95"
        >
          <LocateFixed className="h-3.5 w-3.5 text-[#D4AF5A]" />
          <span>My GPS</span>
        </button>
      </div>

      {/* Live Leaflet OpenStreetMap Viewport */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D4AF5A]/50 bg-[#0b182e] shadow-inner">
        <div ref={mapElRef} className="h-[245px] w-full z-10" />
      </div>

      {/* Live Route Telemetry Pill */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#D4AF5A]/40 bg-theme-deep/90 px-3.5 py-2.5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#D4AF5A]">
            {routeInfo.label} → {WEDDING_CONFIG.venueName}
          </p>
          <p className="mt-0.5 font-serif text-base font-bold text-[#FFF3C4]">
            {loadingRoute ? 'Calculating live route…' : `${routeInfo.distKm} · ${routeInfo.duration} drive`}
          </p>
        </div>

        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF5A]/60 bg-theme-surface/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F7E7B7] transition hover:bg-[#D4AF5A]/15"
        >
          <Navigation className="h-3 w-3 text-[#D4AF5A]" />
          <span>OSM Route</span>
        </a>
      </div>

      {/* Travel Hub Selectors */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        {WEDDING_CONFIG.travelHubs.map((hub) => {
          const Icon = HUB_ICONS[hub.iconName] || Car;
          const active = selectedId === hub.id;
          return (
            <button
              key={hub.id}
              type="button"
              onClick={() =>
                drawRoute(hub.lat, hub.lon, t.hubNames?.[hub.id] || hub.id, hub.id)
              }
              className={`rounded-2xl border p-2.5 text-left transition active:scale-[0.98] ${
                active
                  ? 'border-[#D4AF5A] bg-theme-elevated/90 shadow-md ring-1 ring-[#D4AF5A]/40'
                  : 'border-[#D4AF5A]/25 bg-theme-deep/85 hover:border-[#D4AF5A]/55'
              }`}
            >
              <div className="flex items-center gap-1.5 text-[#D4AF5A]">
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate text-[10.5px] font-semibold text-[#F7E7B7]">
                  {t.hubNames?.[hub.id]}
                </span>
              </div>
              <p className="mt-1 font-serif text-xs font-semibold text-[#FFF3C4]">
                {hub.dist} · {hub.time}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
