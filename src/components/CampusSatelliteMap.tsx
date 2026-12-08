"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  CAMPUS_CENTER,
  isWithinPole2Bounds,
  POLE2_CAMPUS_BOUNDS,
  POLE2_CAMPUS_POLYGON,
} from "@/lib/campusGeo";
import { getLandmarkPhotoUrl } from "@/data/campusLandmarks";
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
  onOpenPhotoLightbox?: (loc: CampusLocation) => void;
  canUploadPhoto?: boolean;
  uploadingPhotoId?: string | null;
  onRequestPhotoUpload?: (loc: CampusLocation) => void;
  tileStyle: MapTileStyle;
  userPos: UserPosition | null;
  simulateGps: boolean;
  onSimulatedUserMove: (lat: number, lng: number) => void;
  captureUnlocked: boolean;
  captureDraftPin: { lat: number; lng: number } | null;
  onCapturePick: (lat: number, lng: number) => void;
  recenterSignal: number;
  fitCampusSignal?: number;
  customPin?: { lat: number; lng: number; label: string } | null;
}

const CATEGORY_COLORS: Record<LocationCategory, string> = {
  AMPHI: "#2563EB",
  TD_TP: "#D97706",
  LIBRARY: "#16A34A",
  ADMIN: "#0F2342",
  SERVICES: "#DC2626",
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
  onOpenPhotoLightbox,
  canUploadPhoto = false,
  uploadingPhotoId = null,
  onRequestPhotoUpload,
  tileStyle,
  userPos,
  simulateGps,
  onSimulatedUserMove,
  captureUnlocked,
  captureDraftPin,
  onCapturePick,
  recenterSignal,
  fitCampusSignal = 0,
  customPin,
}: CampusSatelliteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [currentZoom, setCurrentZoom] = useState<number>(16);
  const mapRef = useRef<L.Map | null>(null);
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const userGroupRef = useRef<L.LayerGroup | null>(null);
  const routeLineRef = useRef<L.Polyline | null>(null);
  const captureMarkerRef = useRef<L.Marker | null>(null);
  const customPinMarkerRef = useRef<L.Marker | null>(null);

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

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const campusBounds = L.latLngBounds(
      [POLE2_CAMPUS_BOUNDS.south, POLE2_CAMPUS_BOUNDS.west],
      [POLE2_CAMPUS_BOUNDS.north, POLE2_CAMPUS_BOUNDS.east]
    );

    const map = L.map(containerRef.current, {
      center: [CAMPUS_CENTER.lat, CAMPUS_CENTER.lng],
      zoom: 16,
      minZoom: 15,
      maxZoom: 20,
      maxBounds: campusBounds,
      maxBoundsViscosity: 1.0,
      worldCopyJump: false,
      zoomControl: false,
    });

    L.control.zoom({ position: "bottomleft" }).addTo(map);
    map.on("zoomend", () => {
      setCurrentZoom(map.getZoom());
    });

    // Bespoke Diagonal Campus Isolation Mask: #07245F outside Pole 2, crisp #0864E8 perimeter border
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
        fillColor: "#07245F",
        fillOpacity: 0.8,
      }
    ).addTo(map);

    L.polygon(POLE2_CAMPUS_POLYGON, {
      interactive: false,
      color: "#0864E8",
      weight: 1.5,
      fill: false,
      opacity: 0.95,
    }).addTo(map);

    map.fitBounds(POLE2_CAMPUS_POLYGON, { padding: [20, 20] });

    tileGroupRef.current = L.layerGroup().addTo(map);
    markersGroupRef.current = L.layerGroup().addTo(map);
    userGroupRef.current = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      const state = clickStateRef.current;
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

  useEffect(() => {
    const group = tileGroupRef.current;
    if (!group) return;
    group.clearLayers();

    const campusBounds = L.latLngBounds(
      [POLE2_CAMPUS_BOUNDS.south, POLE2_CAMPUS_BOUNDS.west],
      [POLE2_CAMPUS_BOUNDS.north, POLE2_CAMPUS_BOUNDS.east]
    );

    if (tileStyle === "dark") {
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxNativeZoom: 19,
        maxZoom: 20,
        noWrap: true,
        bounds: campusBounds,
        className: "unify-dark-tiles",
      }).addTo(group);
      return;
    }

    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution: "Tiles &copy; Esri",
        maxNativeZoom: 18,
        maxZoom: 20,
        noWrap: true,
        bounds: campusBounds,
      }
    ).addTo(group);

    if (tileStyle === "hybrid") {
      L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
        {
          maxNativeZoom: 18,
          maxZoom: 20,
          noWrap: true,
          bounds: campusBounds,
        }
      ).addTo(group);
    }
  }, [tileStyle]);

  useEffect(() => {
    const group = markersGroupRef.current;
    if (!group) return;
    group.clearLayers();

    locations.forEach((loc) => {
      if (!loc.verified_gps || loc.latitude == null || loc.longitude == null)
        return;
      const color = CATEGORY_COLORS[loc.category] ?? "#2563EB";
      const isSelected = selectedLocation?.id === loc.id;
      const shortName = loc.room_code || loc.name.split("—")[0].trim();
      const showFullLabel = isSelected || currentZoom >= 17;

      const icon = L.divIcon({
        className: "unify-custom-marker",
        html: showFullLabel
          ? `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);pointer-events:auto;">
            <div style="
              background:${isSelected ? color : "#FFFFFF"};
              color:${isSelected ? "#FFFFFF" : "#0F2342"};
              border:1.5px solid ${color};
              padding:3px 9px;
              border-radius:9999px;
              font-size:12px;
              font-weight:700;
              white-space:nowrap;
              box-shadow:0 4px 12px rgba(0,0,0,0.35);
              display:flex;
              align-items:center;
              gap:4px;
            ">
              ${loc.verified_gps ? '<span style="color:#2563EB;font-size:11px;">✓</span>' : ""}
              <span>${escapeHtml(shortName)}</span>
            </div>
            <div style="
              width:9px;
              height:9px;
              border-radius:9999px;
              background:${color};
              border:2px solid #F3F7FB;
              margin-top:2px;
            "></div>
          </div>
        `
          : `
          <div style="
            width:14px;
            height:14px;
            border-radius:9999px;
            background:${color};
            border:2.5px solid #FFFFFF;
            box-shadow:0 2px 6px rgba(0,0,0,0.45);
            transform:translate(-50%,-50%);
            pointer-events:auto;
          "></div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const base3dUrl = (
        process.env.NEXT_PUBLIC_CAMPUS_3D_URL ||
        "https://pole2-techno-3d-campus.vercel.app"
      ).replace(/\/+$/, "");
      const currentHref =
        typeof window !== "undefined" ? window.location.href : "";
      const focusTarget = loc.name || loc.room_code || "";
      const url3d = `${base3dUrl}/?live=1&returnUrl=${encodeURIComponent(currentHref)}&focus=${encodeURIComponent(focusTarget)}`;

      const photoUrl = getLandmarkPhotoUrl(loc);
      const photoHtml = photoUrl
        ? `<div data-landmark-photo="1" style="position:relative;width:100%;aspect-ratio:16/9;border-radius:10px;overflow:hidden;margin-bottom:8px;cursor:pointer;background:linear-gradient(135deg,#07245F 0%,#0C3B8F 100%);">
            <img src="${escapeHtml(photoUrl)}" alt="${escapeHtml(loc.name)}" loading="lazy" decoding="async" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display='none';if(this.nextElementSibling){this.nextElementSibling.style.display='flex';}" />
            <div style="display:none;position:absolute;inset:0;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px;text-align:center;color:#E6EEFC;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
              <span style="font-size:11px;font-weight:700;line-height:1.2;">${escapeHtml(loc.name)}</span>
            </div>
          </div>`
        : "";

      const isUploadingThis = uploadingPhotoId === loc.id;
      const uploadBtnLabel = isUploadingThis
        ? "جاري ضغط ورفع الصورة..."
        : loc.photo_url
          ? "📸 تغيير الصورة"
          : "📸 إضافة صورة للمعلم";
      const uploadBtnHtml = canUploadPhoto
        ? `<button type="button" data-landmark-upload="1" style="margin-top:6px;width:100%;display:inline-flex;align-items:center;justify-content:center;gap:4px;background:#0864E8;color:#FFFFFF;border:none;border-radius:24px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;">${escapeHtml(uploadBtnLabel)}</button>`
        : "";

      const marker = L.marker([loc.latitude, loc.longitude], { icon });
      if (!showFullLabel) {
        marker.bindTooltip(escapeHtml(shortName), {
          direction: "top",
          offset: [0, -8],
        });
      }
      marker.bindPopup(
        `<div dir="rtl" style="font-family:inherit;min-width:190px;max-width:220px;text-align:right;">
          ${photoHtml}
          <div style="font-weight:700;color:#07245F;margin-bottom:6px;font-size:13px;">${escapeHtml(loc.name)}</div>
          <a href="${escapeHtml(url3d)}" style="display:inline-flex;align-items:center;justify-content:center;gap:4px;background:#E6EEFC;color:#07245F;border:1px solid #DDE8FA;border-radius:24px;padding:4px 12px;font-size:12px;font-weight:700;text-decoration:none;">معاينة 3D</a>
          ${uploadBtnHtml}
        </div>`
      );
      marker.on("popupopen", (ev) => {
        const el = ev.popup.getElement();
        const photoBox = el?.querySelector("[data-landmark-photo='1']");
        if (photoBox && onOpenPhotoLightbox) {
          photoBox.addEventListener(
            "click",
            () => {
              onOpenPhotoLightbox(loc);
            },
            { once: true }
          );
        }
        const uploadBtn = el?.querySelector("[data-landmark-upload='1']");
        if (uploadBtn && onRequestPhotoUpload) {
          uploadBtn.addEventListener("click", (clickEv) => {
            clickEv.stopPropagation();
            onRequestPhotoUpload(loc);
          });
        }
      });
      marker.on("click", (e) => {
        L.DomEvent.stopPropagation(e);
        onSelectLocation(loc);
      });
      marker.addTo(group);
    });
  }, [
    locations,
    selectedLocation,
    currentZoom,
    onSelectLocation,
    onOpenPhotoLightbox,
    canUploadPhoto,
    uploadingPhotoId,
    onRequestPhotoUpload,
  ]);

  useEffect(() => {
    const map = mapRef.current;
    if (
      !map ||
      !selectedLocation ||
      !selectedLocation.verified_gps ||
      selectedLocation.latitude == null ||
      selectedLocation.longitude == null
    ) {
      return;
    }
    map.flyTo([selectedLocation.latitude, selectedLocation.longitude], 18, {
      duration: 0.75,
    });
  }, [selectedLocation]);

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
      color: "#2563EB",
      weight: 1,
      fillColor: "#2563EB",
      fillOpacity: 0.16,
    }).addTo(uGroup);

    const userIcon = L.divIcon({
      className: "unify-user-dot",
      html: `
        <div style="position:relative;width:20px;height:20px;transform:translate(-50%,-50%);">
          <div style="position:absolute;inset:0;border-radius:9999px;background:#2563EB;opacity:0.45;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></div>
          <div style="position:absolute;inset:3px;border-radius:9999px;background:#2563EB;border:2.5px solid #0F2342;"></div>
        </div>
      `,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    L.marker([userPos.lat, userPos.lng], { icon: userIcon }).addTo(uGroup);

    if (
      selectedLocation &&
      selectedLocation.verified_gps &&
      selectedLocation.latitude != null &&
      selectedLocation.longitude != null
    ) {
      routeLineRef.current = L.polyline(
        [
          [userPos.lat, userPos.lng],
          [selectedLocation.latitude, selectedLocation.longitude],
        ],
        {
          color: "#2563EB",
          weight: 3.5,
          dashArray: "8, 8",
          opacity: 0.95,
        }
      ).addTo(map);
    } else if (customPin) {
      routeLineRef.current = L.polyline(
        [
          [userPos.lat, userPos.lng],
          [customPin.lat, customPin.lng],
        ],
        {
          color: "#DC2626",
          weight: 3.5,
          dashArray: "8, 8",
          opacity: 0.95,
        }
      ).addTo(map);
    }
  }, [userPos, selectedLocation, customPin]);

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
          <div style="background:#DC2626;color:#FFFFFF;padding:3px 10px;border-radius:9999px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.45);">
            ${escapeHtml(customPin.label)}
          </div>
          <div style="position:relative;width:16px;height:16px;margin-top:3px;">
            <div style="position:absolute;inset:0;border-radius:9999px;background:#DC2626;opacity:0.5;animation:ping 1.6s cubic-bezier(0,0,0.2,1) infinite;"></div>
            <div style="position:absolute;inset:2px;border-radius:9999px;background:#D97706;border:2px solid #0F2342;"></div>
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
            <div style="background:#2563EB;color:#FFFFFF;padding:3px 8px;border-radius:9999px;font-size:12px;font-weight:700;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.45);">
              نقطة الالتقاط الجديدة
            </div>
            <div style="width:12px;height:12px;border-radius:9999px;background:#2563EB;border:2px solid #0F2342;margin-top:2px;"></div>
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

  useEffect(() => {
    const map = mapRef.current;
    if (!map || recenterSignal === 0) return;
    if (userPos && isWithinPole2Bounds(userPos.lat, userPos.lng)) {
      map.flyTo([userPos.lat, userPos.lng], 18, { duration: 0.6 });
    } else {
      map.fitBounds(POLE2_CAMPUS_POLYGON, { padding: [20, 20] });
    }
  }, [recenterSignal, userPos]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitCampusSignal === 0) return;
    map.fitBounds(POLE2_CAMPUS_POLYGON, { padding: [20, 20] });
  }, [fitCampusSignal]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-[#F3F7FB]"
      style={{ minHeight: "100%" }}
    />
  );
}
