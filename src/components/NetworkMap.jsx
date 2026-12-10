import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CITY_COORDINATES } from '../utils/constants.js';

export function NetworkMap({
  points = [], // { id, lat, lng, title, subtitle, kind: 'donor' | 'blood_bank' | 'hospital' | 'request' }
  focusCity = 'All',
  height = 360,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [20.5937, 78.9629],
      zoom: 5,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const colorByKind = {
      donor: '#477A55',
      blood_bank: '#78172B',
      hospital: '#2563EB',
      request: '#B51F36',
    };

    const validPoints = points.filter(
      (p) => typeof p.lat === 'number' && typeof p.lng === 'number'
    );

    validPoints.forEach((p) => {
      const marker = L.circleMarker([p.lat, p.lng], {
        radius: 8,
        color: '#FFFFFF',
        weight: 2,
        fillColor: colorByKind[p.kind] || '#B51F36',
        fillOpacity: 0.92,
      });
      marker.bindPopup(
        `<strong>${p.title}</strong><br/><span style="font-size:12px;color:#555">${p.subtitle || ''}</span>`
      );
      marker.addTo(layer);
    });

    if (focusCity && focusCity !== 'All' && CITY_COORDINATES[focusCity]) {
      const c = CITY_COORDINATES[focusCity];
      map.setView([c.lat, c.lng], 11);
    } else if (validPoints.length === 1) {
      map.setView([validPoints[0].lat, validPoints[0].lng], 12);
    } else if (validPoints.length > 1) {
      const bounds = L.latLngBounds(validPoints.map((p) => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 12 });
    }
  }, [points, focusCity]);

  return (
    <div>
      <div
        ref={containerRef}
        className="map-frame"
        style={{ height }}
        aria-label="OpenStreetMap community locations map"
      />
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.85rem',
          fontSize: '0.78rem',
          marginTop: '0.6rem',
          color: 'var(--color-muted)',
        }}
      >
        <span><strong style={{ color: '#477A55' }}>●</strong> Approximate Donor Area</span>
        <span><strong style={{ color: '#78172B' }}>●</strong> Blood Bank</span>
        <span><strong style={{ color: '#2563EB' }}>●</strong> Hospital</span>
        <span><strong style={{ color: '#B51F36' }}>●</strong> Active Request</span>
      </div>
    </div>
  );
}
