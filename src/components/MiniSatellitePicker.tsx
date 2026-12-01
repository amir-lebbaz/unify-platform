"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CAMPUS_CENTER } from "@/lib/campusGeo";

interface MiniSatellitePickerProps {
  value: { lat: number; lng: number } | null;
  onChange: (coords: { lat: number; lng: number }) => void;
}

export default function MiniSatellitePicker({
  value,
  onChange,
}: MiniSatellitePickerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const initialCenter: [number, number] = value
      ? [value.lat, value.lng]
      : [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng];

    const map = L.map(el, {
      center: initialCenter,
      zoom: value ? 18 : 17,
      minZoom: 15,
      maxZoom: 20,
      zoomControl: true,
    });

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri",
        maxNativeZoom: 18,
        maxZoom: 20,
      }
    ).addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      onChangeRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    mapRef.current = map;

    // Safeguard 1: invalidateSize after modal mount + ResizeObserver
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 120);

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(el);

    return () => {
      clearTimeout(timer);
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync external pin updates (quick-pick chip or GPS capture) & flyTo
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }

    if (!value) return;

    const pinIcon = L.divIcon({
      className: "unify-lost-pin",
      html: `
        <div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;">
          <div style="background:#06B6D4;color:#0B1120;padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:700;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.6);">
            موقع الغرض
          </div>
          <div style="width:12px;height:12px;border-radius:9999px;background:#06B6D4;border:2px solid #F1F5F9;margin-top:2px;"></div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    markerRef.current = L.marker([value.lat, value.lng], {
      icon: pinIcon,
    }).addTo(map);

    map.flyTo([value.lat, value.lng], 18, { duration: 0.6 });
  }, [value]);

  return (
    <div className="relative isolate z-0 h-48 w-full overflow-hidden rounded-xl border border-[#1E293B] bg-[#0B1120]">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
