import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { AvailabilityLevel, ParkingZone } from '../types';
import { NAGPUR_CENTER } from '../data/seedData';

interface MapItem {
  zone: ParkingZone;
  level: AvailabilityLevel;
  label: string;
}

interface ParkingMapProps {
  items: MapItem[];
  height?: string;
  center?: [number, number];
  zoom?: number;
  showCongestionRings?: boolean;
  onSelectZone?: (zoneId: string) => void;
  onPickCoords?: (lat: number, lng: number) => void;
  pickedCoords?: [number, number] | null;
}

const COLOR_MAP: Record<AvailabilityLevel, string> = {
  available: '#10B981',
  limited: '#F59E0B',
  full: '#EF4444',
  unknown: '#64748B',
};

export const ParkingMap: React.FC<ParkingMapProps> = ({
  items,
  height = '380px',
  center = NAGPUR_CENTER,
  zoom = 13,
  showCongestionRings = false,
  onSelectZone,
  onPickCoords,
  pickedCoords,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true }).setView(center, zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    if (onPickCoords) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onPickCoords(Number(e.latlng.lat.toFixed(5)), Number(e.latlng.lng.toFixed(5)));
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (showCongestionRings) {
      L.circle(NAGPUR_CENTER, { radius: 2600, color: '#F59E0B', fillColor: '#F59E0B', fillOpacity: 0.14, weight: 1 }).addTo(layer);
      L.circle(NAGPUR_CENTER, { radius: 1300, color: '#EF4444', fillColor: '#EF4444', fillOpacity: 0.2, weight: 1.5 }).addTo(layer);
    }

    items.forEach(({ zone, level, label }) => {
      const iconChar = level === 'full' ? '✕' : level === 'unknown' ? '?' : zone.source_type === 'private_shop' ? 'S' : 'P';
      const icon = L.divIcon({
        className: 'custom-pw-marker',
        html: `<div style="
          width:30px;height:30px;border-radius:9999px;
          background:${COLOR_MAP[level]};color:#fff;
          border:2.5px solid #fff;box-shadow:0 3px 10px rgba(15,27,45,.25);
          display:flex;align-items:center;justify-content:center;
          font-weight:800;font-size:13px;font-family:Inter,sans-serif;">
          ${iconChar}
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = L.marker([zone.latitude, zone.longitude], { icon });
      marker.bindTooltip(
        `<div style="font-size:12px;font-weight:600;color:#0F1B2D">${zone.name}</div>
         <div style="font-size:11px;color:#475569">${zone.source_type === 'private_shop' ? 'Shopkeeper Space' : 'Govt. Authorized'} &bull; ${label}</div>`,
        { direction: 'top', offset: [0, -14] }
      );
      if (onSelectZone) {
        marker.on('click', () => onSelectZone(zone.id));
      }
      marker.addTo(layer);
    });

    if (pickedCoords) {
      L.marker(pickedCoords).addTo(layer);
    }
  }, [items, pickedCoords, showCongestionRings, onSelectZone]);

  return <div ref={containerRef} style={{ height }} className="w-full h-full rounded-xl overflow-hidden bg-slate-100" />;
};
