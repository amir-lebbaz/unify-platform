"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  CAMPUS_CENTER,
  POLE2_CAMPUS_BOUNDS,
  POLE2_CAMPUS_POLYGON,
} from "@/lib/campusGeo";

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

    const campusBounds = L.latLngBounds(
      [POLE2_CAMPUS_BOUNDS.south, POLE2_CAMPUS_BOUNDS.west],
      [POLE2_CAMPUS_BOUNDS.north, POLE2_CAMPUS_BOUNDS.east]
    );

    const map = L.map(el, {
      center: initialCenter,
      zoom: value ? 18 : 16,
      minZoom: 15,
      maxZoom: 20,
      maxBounds: campusBounds,
      maxBoundsViscosity: 1.0,
      worldCopyJump: false,
      zoomControl: true,
    });

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri",
        maxNativeZoom: 18,
        maxZoom: 20,
        noWrap: true,
        bounds: campusBounds,
      }
    ).addTo(map);

    L.polygon(
      [
        [
          [-85, -180],
          [-85, 180],
          [85, 180],
          [85, -180],
        ],
        POLE2_CAMPUS_POLYGON,
      ],
      {
        interactive: false,
        stroke: false,
        fillColor: "#0F2342",
        fillOpacity: 0.82,
      }
    ).addTo(map);

    L.polygon(POLE2_CAMPUS_POLYGON, {
      interactive: false,
      color: "#2563EB",
      weight: 1.5,
      fill: false,
      opacity: 0.95,
    }).addTo(map);

    if (!value) {
      map.fitBounds(POLE2_CAMPUS_POLYGON, { padding: [16, 16] });
    }

    map.on("click", (e: L.LeafletMouseEvent) => {
      onChangeRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    mapRef.current = map;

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
          <div style="background:#2563EB;color:#FFFFFF;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 10px rgba(0,0,0,0.45);">
            موقع الغرض
          </div>
          <div style="width:12px;height:12px;border-radius:9999px;background:#2563EB;border:2px solid #0F2342;margin-top:2px;"></div>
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
    <div className="relative isolate z-0 h-48 w-full overflow-hidden rounded-xl border border-[rgba(234,239,237,0.1)] bg-[#F3F7FB]">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
