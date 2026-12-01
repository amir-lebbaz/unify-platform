"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Compass,
  Crosshair,
  ExternalLink,
  Footprints,
  Layers,
  Loader2,
  Lock,
  MapPin,
  Navigation,
  Search,
  Unlock,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  formatWalkingEta,
  haversineMeters,
  matchCampusLocation,
  SIMULATED_CAMPUS_START,
} from "@/lib/campusGeo";
import type {
  CampusLocation,
  LocationCategory,
  MapTileStyle,
} from "@/types/unify";

const CampusSatelliteMap = dynamic(
  () => import("@/components/CampusSatelliteMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#0B1120] text-[#94A3B8]">
        <Loader2 className="h-7 w-7 animate-spin text-[#06B6D4]" />
      </div>
    ),
  }
);

const DEFAULT_CAPTURE_PIN =
  process.env.NEXT_PUBLIC_CAPTURE_PIN ?? "2026";

type FilterGroup = "ALL" | "AMPHI" | "TD_TP" | "LIB_ADMIN" | "SERVICES";

const FILTER_CHIPS: { id: FilterGroup; label: string }[] = [
  { id: "ALL", label: "الكل" },
  { id: "AMPHI", label: "مدرجات" },
  { id: "TD_TP", label: "قاعات ومخابر" },
  { id: "LIB_ADMIN", label: "مكتبة وإدارة" },
  { id: "SERVICES", label: "خدمات" },
];

const CATEGORY_LABELS: Record<LocationCategory, string> = {
  AMPHI: "مدرج محاضرات",
  TD_TP: "قاعات ومخابر",
  LIBRARY: "المكتبة المركزية",
  ADMIN: "الإدارة",
  SERVICES: "خدمات طلابية",
};

function CampusMapContent() {
  const searchParams = useSearchParams();
  const roomParam = searchParams.get("room");
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");
  const labelParam = searchParams.get("label");

  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] =
    useState<CampusLocation | null>(null);
  const [customPin, setCustomPin] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterGroup>("ALL");
  const [tileStyle, setTileStyle] = useState<MapTileStyle>("satellite");

  // GPS & Simulator state
  const [realGps, setRealGps] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
  } | null>(null);
  const [simulateGps, setSimulateGps] = useState(false);
  const [simulatedPos, setSimulatedPos] = useState<{
    lat: number;
    lng: number;
  }>(SIMULATED_CAMPUS_START);
  const [recenterSignal, setRecenterSignal] = useState(0);

  // Field Capture Mode state
  const [captureUnlocked, setCaptureUnlocked] = useState(false);
  const [showPinPrompt, setShowPinPrompt] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);

  const [captureModeTargetId, setCaptureModeTargetId] = useState<string>("NEW");
  const [captureDraftPin, setCaptureDraftPin] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [capName, setCapName] = useState("");
  const [capRoomCode, setCapRoomCode] = useState("");
  const [capCategory, setCapCategory] = useState<LocationCategory>("AMPHI");
  const [capFloor, setCapFloor] = useState("");
  const [capDesc, setCapDesc] = useState("");
  const [savingCapture, setSavingCapture] = useState(false);
  const [captureToast, setCaptureToast] = useState<string | null>(null);

  const fetchLocations = useCallback(async () => {
    const { data, error } = await supabase
      .from("campus_locations")
      .select("*")
      .order("name", { ascending: true });
    if (!error && data) {
      setLocations(data as CampusLocation[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  // Deep-link ?room=... auto-selection
  useEffect(() => {
    if (!roomParam || locations.length === 0) return;
    const matched = matchCampusLocation(roomParam, locations);
    if (matched) {
      setSelectedLocation(matched);
    }
  }, [roomParam, locations]);

  // Deep-link ?lat=&lng=&label= coordinate pin (Safeguard 2)
  useEffect(() => {
    if (!latParam || !lngParam) return;
    const lat = Number(latParam);
    const lng = Number(lngParam);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    ) {
      setCustomPin({
        lat,
        lng,
        label: (labelParam || "موقع البلاغ").slice(0, 60),
      });
    }
  }, [latParam, lngParam, labelParam]);

  // Continuous real GPS watchPosition
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setRealGps({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      () => {
        // Silently ignore permission denial; simulator remains available
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 10000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  const activeUserPos = simulateGps ? simulatedPos : realGps;

  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      if (activeFilter === "AMPHI" && loc.category !== "AMPHI") return false;
      if (activeFilter === "TD_TP" && loc.category !== "TD_TP") return false;
      if (
        activeFilter === "LIB_ADMIN" &&
        loc.category !== "LIBRARY" &&
        loc.category !== "ADMIN"
      ) {
        return false;
      }
      if (activeFilter === "SERVICES" && loc.category !== "SERVICES") {
        return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${loc.name} ${loc.room_code ?? ""} ${loc.description} ${loc.floor_or_zone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [locations, activeFilter, searchQuery]);

  const distanceInfo = useMemo(() => {
    if (
      !activeUserPos ||
      !selectedLocation ||
      selectedLocation.latitude == null ||
      selectedLocation.longitude == null
    ) {
      return null;
    }
    const meters = haversineMeters(
      activeUserPos.lat,
      activeUserPos.lng,
      selectedLocation.latitude,
      selectedLocation.longitude
    );
    return {
      meters,
      label: formatWalkingEta(meters),
    };
  }, [activeUserPos, selectedLocation]);

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === DEFAULT_CAPTURE_PIN) {
      setCaptureUnlocked(true);
      setShowPinPrompt(false);
      setPinInput("");
      setPinError(null);
      if (selectedLocation?.latitude && selectedLocation?.longitude) {
        setCaptureModeTargetId(selectedLocation.id);
        setCapName(selectedLocation.name);
        setCapRoomCode(selectedLocation.room_code ?? "");
        setCapCategory(selectedLocation.category);
        setCapFloor(selectedLocation.floor_or_zone);
        setCapDesc(selectedLocation.description);
        setCaptureDraftPin({
          lat: selectedLocation.latitude,
          lng: selectedLocation.longitude,
        });
      }
    } else {
      setPinError("رمز الفريق غير صحيح.");
    }
  };

  const handleSelectCaptureTarget = (targetId: string) => {
    setCaptureModeTargetId(targetId);
    if (targetId === "NEW") {
      setCapName("");
      setCapRoomCode("");
      setCapCategory("AMPHI");
      setCapFloor("");
      setCapDesc("");
      return;
    }
    const existing = locations.find((l) => l.id === targetId);
    if (existing) {
      setCapName(existing.name);
      setCapRoomCode(existing.room_code ?? "");
      setCapCategory(existing.category);
      setCapFloor(existing.floor_or_zone);
      setCapDesc(existing.description);
      if (existing.latitude != null && existing.longitude != null) {
        setCaptureDraftPin({ lat: existing.latitude, lng: existing.longitude });
      }
    }
  };

  const handleCaptureCurrentGps = () => {
    if (activeUserPos) {
      setCaptureDraftPin({ lat: activeUserPos.lat, lng: activeUserPos.lng });
      setCaptureToast("تم التقاط إحداثيات GPS الحالية.");
      setTimeout(() => setCaptureToast(null), 3000);
    } else {
      setCaptureToast("فعّل GPS أو وضع التجربة أولاً، أو انقر مباشرة على الخريطة.");
      setTimeout(() => setCaptureToast(null), 3500);
    }
  };

  const handleSaveCapture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captureDraftPin || !capName.trim()) return;
    setSavingCapture(true);

    if (captureModeTargetId === "NEW") {
      const { data, error } = await supabase
        .from("campus_locations")
        .insert({
          name: capName.trim(),
          room_code: capRoomCode.trim() || null,
          category: capCategory,
          floor_or_zone: capFloor.trim() || "الحرم الجامعي",
          description: capDesc.trim() || "موقع مضاف ميدانياً",
          x_percent: 50,
          y_percent: 50,
          latitude: captureDraftPin.lat,
          longitude: captureDraftPin.lng,
          verified_gps: true,
          updated_at: new Date().toISOString(),
        })
        .select("*")
        .single();

      setSavingCapture(false);
      if (!error && data) {
        await fetchLocations();
        setSelectedLocation(data as CampusLocation);
        setCaptureToast("تم حفظ الموقع الجديد وتوثيقه ميدانياً.");
      }
    } else {
      const { data, error } = await supabase
        .from("campus_locations")
        .update({
          name: capName.trim(),
          room_code: capRoomCode.trim() || null,
          category: capCategory,
          floor_or_zone: capFloor.trim(),
          description: capDesc.trim(),
          latitude: captureDraftPin.lat,
          longitude: captureDraftPin.lng,
          verified_gps: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", captureModeTargetId)
        .select("*")
        .single();

      setSavingCapture(false);
      if (!error && data) {
        await fetchLocations();
        setSelectedLocation(data as CampusLocation);
        setCaptureToast("تم تحديث الإحداثيات وتوثيقها ميدانياً ✓");
      }
    }
    setTimeout(() => setCaptureToast(null), 4000);
  };

  return (
    <div className="relative flex h-[calc(100vh-8.5rem)] min-h-[540px] flex-col overflow-hidden rounded-2xl border border-[#1E293B] bg-[#111827] md:h-[calc(100vh-6.5rem)]">
      {/* Safeguard 3: isolate z-0 wrapper keeps Leaflet panes below floating UI */}
      <div className="relative isolate z-0 h-full w-full flex-1">
        {!loading && (
          <CampusSatelliteMap
            locations={filteredLocations}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            tileStyle={tileStyle}
            userPos={activeUserPos}
            simulateGps={simulateGps}
            onSimulatedUserMove={(lat, lng) => setSimulatedPos({ lat, lng })}
            captureUnlocked={captureUnlocked}
            captureDraftPin={captureDraftPin}
            onCapturePick={(lat, lng) => setCaptureDraftPin({ lat, lng })}
            recenterSignal={recenterSignal}
            customPin={customPin}
          />
        )}
      </div>

      {/* Top Floating Search & Category Chips (z-20) */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-20 flex flex-col gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مدرج أو قاعة (Amphi A, Labo Info...)"
              className="w-full rounded-xl border border-[#1E293B] bg-[#111827]/95 py-2 pl-3 pr-9 text-xs text-[#F1F5F9] placeholder:text-[#94A3B8] shadow-lg backdrop-blur-md focus:border-[#06B6D4] focus:outline-none"
            />
          </div>

          {/* Tile Layer Switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-[#1E293B] bg-[#111827]/95 p-1 shadow-lg backdrop-blur-md">
            <Layers className="mx-1 h-3.5 w-3.5 text-[#06B6D4]" />
            {(
              [
                { id: "satellite", label: "قمر صناعي" },
                { id: "hybrid", label: "تسميات" },
                { id: "dark", label: "داكنة" },
              ] as { id: MapTileStyle; label: string }[]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTileStyle(t.id)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                  tileStyle === t.id
                    ? "bg-[#06B6D4] text-[#0B1120]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Field Capture Lock Toggle */}
          <button
            type="button"
            onClick={() => {
              if (captureUnlocked) {
                setCaptureUnlocked(false);
                setCaptureDraftPin(null);
              } else {
                setShowPinPrompt((v) => !v);
              }
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition ${
              captureUnlocked
                ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-300"
                : "border-[#1E293B] bg-[#111827]/95 text-[#94A3B8] hover:text-[#F1F5F9]"
            }`}
          >
            {captureUnlocked ? (
              <>
                <Unlock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">إنهاء الالتقاط</span>
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">التقاط ميداني</span>
              </>
            )}
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="pointer-events-auto flex gap-1.5 overflow-x-auto pb-1">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setActiveFilter(chip.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-semibold shadow backdrop-blur-md transition ${
                activeFilter === chip.id
                  ? "border-[#06B6D4] bg-[#06B6D4] text-[#0B1120]"
                  : "border-[#1E293B] bg-[#111827]/90 text-[#94A3B8] hover:text-[#F1F5F9]"
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Safeguard 2: Active Mode Banner for Field Capture */}
        {captureUnlocked && (
          <div className="pointer-events-auto flex items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-950/90 px-3 py-2 text-xs text-emerald-200 shadow-lg backdrop-blur-md">
            <span className="font-semibold">
              وضع الالتقاط الميداني نشط — انقر على الخريطة لتحديد موقع المبنى
            </span>
            <button
              type="button"
              onClick={handleCaptureCurrentGps}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-[#0B1120]"
            >
              <Crosshair className="h-3.5 w-3.5" />
              التقاط GPS الحالي
            </button>
          </div>
        )}
      </div>

      {/* Floating GPS & Simulator Controls (z-20) */}
      <div className="pointer-events-auto absolute bottom-4 right-3 z-20 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setSimulateGps((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition ${
            simulateGps
              ? "border-[#06B6D4] bg-[#06B6D4]/20 text-[#06B6D4]"
              : "border-[#1E293B] bg-[#111827]/95 text-[#94A3B8] hover:text-[#F1F5F9]"
          }`}
        >
          <Compass className="h-4 w-4" />
          <span>{simulateGps ? "محاكاة GPS نشطة" : "وضع التجربة داخل الجامعة"}</span>
        </button>

        <button
          type="button"
          onClick={() => setRecenterSignal((s) => s + 1)}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#111827]/95 px-3 py-2 text-xs font-semibold text-[#F1F5F9] shadow-lg backdrop-blur-md transition hover:border-[#06B6D4]"
        >
          <Navigation className="h-4 w-4 text-[#06B6D4]" />
          موقعي الحالي
        </button>
      </div>

      {/* PIN Unlock Modal */}
      {showPinPrompt && !captureUnlocked && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0B1120]/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleUnlockPin}
            className="w-full max-w-xs rounded-2xl border border-[#1E293B] bg-[#111827] p-5 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F1F5F9]">
                فتح وضع الالتقاط الميداني
              </h3>
              <button
                type="button"
                onClick={() => setShowPinPrompt(false)}
                className="text-[#94A3B8] hover:text-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 text-xs text-[#94A3B8]">
              أدخل رمز الفريق الميداني لتوثيق إحداثيات المباني الحقيقية.
            </p>
            <input
              type="password"
              dir="ltr"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN"
              autoFocus
              className="mb-3 w-full rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2 text-center text-sm text-[#F1F5F9] focus:border-[#06B6D4] focus:outline-none"
            />
            {pinError && (
              <p className="mb-2 text-xs text-rose-400">{pinError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#06B6D4] py-2 text-xs font-bold text-[#0B1120]"
            >
              تأكيد الرمز
            </button>
          </form>
        </div>
      )}

      {/* Field Capture Drawer */}
      {captureUnlocked && (
        <div className="absolute bottom-3 left-3 right-3 z-20 max-h-[55%] overflow-y-auto rounded-2xl border border-emerald-500/40 bg-[#111827]/95 p-4 shadow-2xl backdrop-blur-md md:left-auto md:top-28 md:w-80 md:max-h-[calc(100%-8rem)]">
          <h3 className="mb-2 text-sm font-bold text-emerald-300">
            حفظ إحداثيات مبنى (GPS)
          </h3>
          {captureToast && (
            <div className="mb-2 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] text-emerald-200">
              {captureToast}
            </div>
          )}
          <form onSubmit={handleSaveCapture} className="space-y-2.5 text-xs">
            <div>
              <label className="mb-1 block text-[#94A3B8]">الموقع المستهدف</label>
              <select
                value={captureModeTargetId}
                onChange={(e) => handleSelectCaptureTarget(e.target.value)}
                className="w-full rounded-lg border border-[#1E293B] bg-[#0B1120] px-2.5 py-2 text-[#F1F5F9]"
              >
                <option value="NEW">+ إضافة موقع جديد</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              value={capName}
              onChange={(e) => setCapName(e.target.value)}
              placeholder="اسم المبنى / المدرج"
              className="w-full rounded-lg border border-[#1E293B] bg-[#0B1120] px-2.5 py-2 text-[#F1F5F9]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                dir="ltr"
                value={capRoomCode}
                onChange={(e) => setCapRoomCode(e.target.value)}
                placeholder="room_code (Amphi A)"
                className="w-full rounded-lg border border-[#1E293B] bg-[#0B1120] px-2.5 py-2 text-[#F1F5F9]"
              />
              <select
                value={capCategory}
                onChange={(e) =>
                  setCapCategory(e.target.value as LocationCategory)
                }
                className="w-full rounded-lg border border-[#1E293B] bg-[#0B1120] px-2.5 py-2 text-[#F1F5F9]"
              >
                <option value="AMPHI">AMPHI</option>
                <option value="TD_TP">TD_TP</option>
                <option value="LIBRARY">LIBRARY</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SERVICES">SERVICES</option>
              </select>
            </div>
            <input
              type="text"
              value={capFloor}
              onChange={(e) => setCapFloor(e.target.value)}
              placeholder="المنطقة / الطابق"
              className="w-full rounded-lg border border-[#1E293B] bg-[#0B1120] px-2.5 py-2 text-[#F1F5F9]"
            />
            <div
              dir="ltr"
              className="rounded-lg border border-[#1E293B] bg-[#0B1120] px-2.5 py-1.5 text-[11px] text-[#06B6D4]"
            >
              {captureDraftPin
                ? `${captureDraftPin.lat.toFixed(6)}, ${captureDraftPin.lng.toFixed(6)}`
                : "انقر على الخريطة أو التقط GPS"}
            </div>
            <button
              type="submit"
              disabled={!captureDraftPin || savingCapture}
              className="w-full rounded-xl bg-emerald-500 py-2 text-xs font-bold text-[#0B1120] disabled:opacity-50"
            >
              {savingCapture ? "جاري الحفظ..." : "حفظ وتوثيق الموقع ✓"}
            </button>
          </form>
        </div>
      )}

      {/* Location Detail Sheet (Bottom Sheet on 375px, Side Panel on 1440px) */}
      {selectedLocation && !captureUnlocked && (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-[#1E293B] bg-[#111827]/95 p-4 shadow-2xl backdrop-blur-md md:bottom-auto md:left-3 md:right-auto md:top-28 md:w-80">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <span className="rounded-full border border-[#06B6D4]/30 bg-[#06B6D4]/15 px-2 py-0.5 text-[10px] font-bold text-[#06B6D4]">
                  {CATEGORY_LABELS[selectedLocation.category]}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                    selectedLocation.verified_gps
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      : "border-amber-500/30 bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {selectedLocation.verified_gps ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" />
                      إحداثيات موثقة ميدانياً
                    </>
                  ) : (
                    "موقع تقريبي"
                  )}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#F1F5F9]">
                {selectedLocation.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSelectedLocation(null)}
              className="rounded-lg border border-[#1E293B] bg-[#0B1120] p-1.5 text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-2 flex items-center gap-1.5 text-xs text-[#06B6D4]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {selectedLocation.floor_or_zone}
          </p>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            {selectedLocation.description}
          </p>

          {/* Live Walking Distance & ETA */}
          <div className="mt-3 rounded-xl border border-[#1E293B] bg-[#0B1120] p-3">
            {distanceInfo ? (
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-bold text-[#06B6D4]">
                  <Footprints className="h-4 w-4" />
                  {distanceInfo.label}
                </span>
                <span className="text-[10px] text-[#94A3B8]">
                  {simulateGps ? "محاكاة" : "GPS مباشر"}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                <span>فعّل GPS أو وضع التجربة لحساب المسافة</span>
                <button
                  type="button"
                  onClick={() => setSimulateGps(true)}
                  className="shrink-0 font-bold text-[#06B6D4] hover:underline"
                >
                  تفعيل المحاكاة
                </button>
              </div>
            )}
          </div>

          {/* Safeguard 4: Google Maps Walking Handoff */}
          {selectedLocation.latitude != null &&
            selectedLocation.longitude != null && (
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.latitude},${selectedLocation.longitude}&travelmode=walking`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2 text-xs font-semibold text-[#F1F5F9] transition hover:border-[#06B6D4]/50 hover:text-[#06B6D4]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                فتح في Google Maps
              </a>
            )}
        </div>
      )}

      {/* Coordinate Deep-Link Banner (?lat=&lng=&label=) */}
      {customPin && !selectedLocation && !captureUnlocked && (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-rose-500/40 bg-[#111827]/95 p-4 shadow-2xl backdrop-blur-md md:bottom-auto md:left-3 md:right-auto md:top-28 md:w-80">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <span className="mb-1 inline-block rounded-full border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                موقع مفقود / موجود
              </span>
              <h2 className="text-sm font-bold text-[#F1F5F9]">
                {customPin.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCustomPin(null)}
              aria-label="إغلاق الدبوس"
              className="rounded-lg border border-[#1E293B] bg-[#0B1120] p-1.5 text-[#94A3B8] hover:text-[#F1F5F9]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 rounded-xl border border-[#1E293B] bg-[#0B1120] p-2.5 text-xs">
            {activeUserPos ? (
              <span className="flex items-center gap-1.5 font-bold text-[#06B6D4]">
                <Footprints className="h-4 w-4" />
                {formatWalkingEta(
                  haversineMeters(
                    activeUserPos.lat,
                    activeUserPos.lng,
                    customPin.lat,
                    customPin.lng
                  )
                )}
              </span>
            ) : (
              <div className="flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
                <span>فعّل GPS أو المحاكاة لحساب المسافة</span>
                <button
                  type="button"
                  onClick={() => setSimulateGps(true)}
                  className="font-bold text-[#06B6D4] hover:underline"
                >
                  تفعيل
                </button>
              </div>
            )}
          </div>

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${customPin.lat},${customPin.lng}&travelmode=walking`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2 text-xs font-semibold text-[#F1F5F9] transition hover:border-[#06B6D4]/50 hover:text-[#06B6D4]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            فتح في Google Maps
          </a>
        </div>
      )}
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-[#94A3B8]">
          <Loader2 className="h-7 w-7 animate-spin text-[#06B6D4]" />
        </div>
      }
    >
      <CampusMapContent />
    </Suspense>
  );
}
