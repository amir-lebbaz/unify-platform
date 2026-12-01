"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CAMPUS_CENTER } from "@/lib/campusGeo";
import type {
  CampusLocation,
  LocationCategory,
  MapTileStyle,
} from "@/types/unify";

interface UserPosition {
  lat: number;
  lng: number;
  accuracy?: number;
}

interface CampusSatelliteMapProps {
  locations: CampusLocation[];
  selectedLocation: CampusLocation | null;
  onSelectLocation: (loc: CampusLocation) => void;
  tileStyle: MapTileStyle;
  userPos: UserPosition | null;
  simulateGps: boolean;
  onSimulatedUserMove: (lat: number, lng: number) => void;
  captureUnlocked: boolean;
  captureDraftPin: { lat: number; lng: number } | null;
  onCapturePick: (lat: number, lng: number) => void;
  recenterSignal: number;
  customPin?: { lat: number; lng: number; label: string } | null;
}

const CATEGORY_COLORS: Record<LocationCategory, string> = {
  AMPHI: "#06B6D4",
  TD_TP: "#8B5CF6",
  LIBRARY: "#10B981",
  ADMIN: "#F59E0B",
  SERVICES: "#EC4899",
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export default function CampusSatelliteMap({
  locations,
  selectedLocation,
  onSelectLocation,
  tileStyle,
  userPos,
  simulateGps,
  onSimulatedUserMove,
  captureUnlocked,
  captureDraftPin,
  onCapturePick,
  recenterSignal,
  customPin,
}: CampusSatelliteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const userGroupRef = useRef<L.LayerGroup | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const captureMarkerRef = useRef<L.Marker | null>(null);
  const customPinMarkerRef = useRef<L.Marker | null>(null);

  // Keep latest callbacks/flags in refs for Leaflet click listener
  const clickStateRef = useRef({
    captureUnlocked,
    simulateGps,
    onCapturePick,
    onSimulatedUserMove,
  });
  clickStateRef.current = {
    captureUnlocked,
    simulateGps,
    onCapturePick,
    onSimulatedUserMove,
  };

  // 1. Initialize Leaflet Map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
      zoom: 17,
      minZoom: 14,
      maxZoom: 20,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomleft" }).addTo(map);

    tileGroupRef.current = L.layerGroup().addTo(map);
    markersGroupRef.current = L.layerGroup().addTo(map);
    userGroupRef.current = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const state = clickStateRef.current;
      // Mutually exclusive: Capture Mode takes priority and NEVER moves simulated GPS user
      if (state.captureUnlocked) {
        state.onCapturePick(e.latlng.lat, e.latlng.lng);
        return;
      }
      if (state.simulateGps) {
        state.onSimulatedUserMove(e.latlng.lat, e.latlng.lng);
      }
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 2. Switch Tile Layers (Safeguard 1: maxNativeZoom: 18, maxZoom: 20 on Esri)
  useEffect(() => {
    const group = tileGroupRef.current;
    if (!group) return;
    group.clearLayers();

    if (tileStyle === "dark") {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxNativeZoom: 19,
        maxZoom: 20,
        className: "unify-dark-tiles",
      }).addTo(group);
      return;
    }

    // Esri World Imagery (Satellite)
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri",
        maxNativeZoom: 18,
        maxZoom: 20,
      }
    ).addTo(group);

    if (tileStyle === "hybrid") {
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
          maxNativeZoom: 18,
          maxZoom: 20,
        }
      ).addTo(group);
    }
  }, [tileStyle]);

  // 3. Render Building Markers
  useEffect(() => {
    const group = markersGroupRef.current;
    if (!group) return;
    group.clearLayers();

    locations.forEach((loc) => {
      if (loc.latitude == null || loc.longitude == null) return;
      const color = CATEGORY_COLORS[loc.category] ?? "#06B6D4";
      const isSelected = selectedLocation?.id === loc.id;
      const shortName = loc.room_code || loc.name.split("—")[0].trim();

      const icon = L.divIcon({
        className: "unify-custom-marker",
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);pointer-events:auto;">
            <div style="
              background:${isSelected ? color : "#111827"};
              color:${isSelected ? "#0B1120" : "#F1F5F9"};
              border:2px solid ${color};
              padding:3px 8px;
              border-radius:9999px;
              font-size:11px;
              font-weight:700;
              white-space:nowrap;
              box-shadow:0 4px 14px rgba(0,0,0,0.6);
              display:flex;
              align-items:center;
              gap:4px;
            ">
              ${loc.verified_gps ? '<span style="color:#10B981;font-size:11px;">✓</span>' : ""}
              <span>${escapeHtml(shortName)}</span>
            </div>
            <div style="
              width:10px;
              height:10px;
              border-radius:9999px;
              background:${color};
              border:2px solid #0B1120;
              margin-top:2px;
              box-shadow:0 0 10px ${color};
            "></div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([loc.latitude, loc.longitude], { icon });
      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectLocation(loc);
      });
      marker.addTo(group);
    });
  }, [locations, selectedLocation, onSelectLocation]);

  // 4. FlyTo selected location
  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !selectedLocation ||
      selectedLocation.latitude == null ||
      selectedLocation.longitude == null
    ) {
      return;
    }
    map.flyTo([selectedLocation.latitude, selectedLocation.longitude], 18, {
      duration: 0.75,
    });
  }, [selectedLocation]);

  // 5. Render User GPS / Simulated Position + Walking Route Line
  useEffect(() => {
    const map = mapRef.current;
    const uGroup = userGroupRef.current;
    if (!map || !uGroup) return;
    uGroup.clearLayers();

    if (routeLineRef.current) {
      routeLineRef.current.remove();
      routeLineRef.current = null;
    }

    if (!userPos) return;

    L.circle([userPos.lat, userPos.lng], {
      radius: userPos.accuracy ? Math.min(userPos.accuracy, 45) : 18,
      color: "#06B6D4",
      weight: 1,
      fillColor: "#06B6D4",
      fillOpacity: 0.14,
    }).addTo(uGroup);

    const userIcon = L.divIcon({
      className: "unify-user-dot",
      html: `
        <div style="position:relative;width:20px;height:20px;transform:translate(-50%,-50%);">
          <div style="position:absolute;inset:0;border-radius:9999px;background:#06B6D4;opacity:0.45;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></div>
          <div style="position:absolute;inset:3px;border-radius:9999px;background:#06B6D4;border:2.5px solid #F1F5F9;box-shadow:0 0 12px #06B6D4;"></div>
        </div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    L.marker([userPos.lat, userPos.lng], { icon: userIcon }).addTo(uGroup);

    if (
      selectedLocation &&
      selectedLocation.latitude != null &&
      selectedLocation.longitude != null
    ) {
      routeLineRef.current = L.polyline(
        [
          [userPos.lat, userPos.lng],
          [selectedLocation.latitude, selectedLocation.longitude],
        ],
        {
          color: "#06B6D4",
          weight: 3.5,
          dashArray: "8, 8",
          opacity: 0.9,
        }
      ).addTo(map);
    } else if (customPin) {
      routeLineRef.current = L.polyline(
        [
          [userPos.lat, userPos.lng],
          [customPin.lat, customPin.lng],
        ],
        {
          color: "#F43F5E",
          weight: 3.5,
          dashArray: "8, 8",
          opacity: 0.9,
        }
      ).addTo(map);
    }
  }, [userPos, selectedLocation, customPin]);

  // 8. Render Custom Deep-Link Pin (?lat=&lng=&label=)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (customPinMarkerRef.current) {
      customPinMarkerRef.current.remove();
      customPinMarkerRef.current = null;
    }

    if (!customPin) return;

    const pinIcon = L.divIcon({
      className: "unify-custom-deeplink-pin",
      html: `
        <div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;">
          <div style="background:#F43F5E;color:#FFFFFF;padding:3px 10px;border-radius:9999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 14px rgba(244,63,94,0.5);">
            ${escapeHtml(customPin.label)}
          </div>
          <div style="position:relative;width:16px;height:16px;margin-top:3px;">
            <div style="position:absolute;inset:0;border-radius:9999px;background:#F43F5E;opacity:0.5;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></div>
            <div style="position:absolute;inset:2px;border-radius:9999px;background:#F59E0B;border:2px solid #FFFFFF;"></div>
          </div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });

    customPinMarkerRef.current = L.marker([customPin.lat, customPin.lng], {
      icon: pinIcon,
    }).addTo(map);

    map.flyTo([customPin.lat, customPin.lng], 18, { duration: 0.75 });
  }, [customPin]);

  // 6. Render Field Capture Draft Pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (captureMarkerRef.current) {
      captureMarkerRef.current.remove();
      captureMarkerRef.current = null;
    }

    if (captureUnlocked && captureDraftPin) {
      const draftIcon = L.divIcon({
        className: "unify-capture-pin",
        html: `
          <div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;">
            <div style="background:#10B981;color:#0B1120;padding:3px 8px;border-radius:9999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.6);">
              نقطة الالتقاط الجديدة
            </div>
            <div style="width:12px;height:12px;border-radius:9999px;background:#10B981;border:2px solid #F1F5F9;margin-top:2px;"></div>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      captureMarkerRef.current = L.marker(
        [captureDraftPin.lat, captureDraftPin.lng],
        { icon: draftIcon }
      ).addTo(map);
    }
  }, [captureUnlocked, captureDraftPin]);

  // 7. Recenter on demand
  useEffect(() => {
    const map = mapRef.current;
    if (!map || recenterSignal === 0) return;
    if (userPos) {
      map.flyTo([userPos.lat, userPos.lng], 18, { duration: 0.6 });
    } else {
      map.flyTo([CAMPUS_CENTER.lat, CAMPUS_CENTER.lng], 17, { duration: 0.6 });
    }
  }, [recenterSignal, userPos]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-[#0B1120]"
      style={{ minHeight: "100%" }}
    />
  );
}
