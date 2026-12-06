"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpLeft,
  Box,
  Camera,
  CheckCircle2,
  Compass,
  Crosshair,
  Footprints,
  Layers,
  Loader2,
  Lock,
  MapPin,
  Maximize2,
  Navigation,
  Search,
  SlidersHorizontal,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";
import {
  LOCKED_CAMPUS_LANDMARKS,
  getLandmarkPhotoUrl,
} from "@/data/campusLandmarks";
import { compressLandmarkImage } from "@/lib/compressImage";
import {
  formatWalkingEta,
  haversineMeters,
  isWithinPole2Bounds,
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
      <div className="flex h-full w-full items-center justify-center bg-[var(--background)] text-[var(--text-secondary)]">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--primary)]" />
      </div>
    ),
  }
);

const DEFAULT_CAPTURE_PIN = process.env.NEXT_PUBLIC_CAPTURE_PIN ?? "2026";
const CAMPUS_3D_BASE_URL = (
  process.env.NEXT_PUBLIC_CAMPUS_3D_URL ||
  "https://pole2-techno-3d-campus.vercel.app"
).replace(/\/+$/, "");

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
  const { profile } = useAuth();
  const searchParams = useSearchParams();
  const isProfessor =
    profile?.role === "professor" ||
    profile?.role === "admin" ||
    searchParams.get("admin") === "1";
  const roomParam = searchParams.get("room");
  const latParam = searchParams.get("lat");
  const lngParam = searchParams.get("lng");
  const labelParam = searchParams.get("label");

  const [locations, setLocations] = useState<CampusLocation[]>(
    () => LOCKED_CAMPUS_LANDMARKS as unknown as CampusLocation[]
  );
  const [loading, setLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] =
    useState<CampusLocation | null>(null);
  const [lightboxLoc, setLightboxLoc] = useState<CampusLocation | null>(null);
  const [detailPhotoFailed, setDetailPhotoFailed] = useState(false);
  const [lightboxPhotoFailed, setLightboxPhotoFailed] = useState(false);
  const [customPin, setCustomPin] = useState<{
    lat: number;
    lng: number;
    label: string;
  } | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterGroup>("ALL");
  const [tileStyle, setTileStyle] = useState<MapTileStyle>("satellite");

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
  const [fitCampusSignal, setFitCampusSignal] = useState(0);
  const [showFilterPopover, setShowFilterPopover] = useState(false);
  const [dismissZeroPinPill, setDismissZeroPinPill] = useState(false);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);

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
  const [uploadingPhotoForId, setUploadingPhotoForId] = useState<string | null>(
    null
  );
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const uploadTargetLocRef = useRef<CampusLocation | null>(null);

  const triggerLandmarkPhotoUpload = useCallback((loc: CampusLocation) => {
    uploadTargetLocRef.current = loc;
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
      photoInputRef.current.click();
    }
  }, []);

  const handlePhotoFileSelected = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      const targetLoc = uploadTargetLocRef.current;
      if (!file || !targetLoc) return;

      setUploadingPhotoForId(targetLoc.id);
      setCaptureToast(null);
      try {
        const { blob, mimeType } = await compressLandmarkImage(file, 900, 0.75);
        const ext = mimeType === "image/jpeg" ? "jpg" : "webp";
        const compressedFile = new File(
          [blob],
          `${targetLoc.id}.${ext}`,
          { type: mimeType }
        );

        const form = new FormData();
        form.append("locationId", targetLoc.id);
        form.append("pin", DEFAULT_CAPTURE_PIN);
        form.append("file", compressedFile);

        const {
          data: { session },
        } = await supabase.auth.getSession();

        const res = await fetch("/api/map/upload-photo", {
          method: "POST",
          headers: session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : undefined,
          body: form,
        });

        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.error || "فشل رفع صورة المعلم.");
        }

        const newPhotoUrl = payload.photo_url as string;
        setLocations((prev) =>
          prev.map((item) =>
            item.id === targetLoc.id ? { ...item, photo_url: newPhotoUrl } : item
          )
        );
        setSelectedLocation((prev) =>
          prev && prev.id === targetLoc.id
            ? { ...prev, photo_url: newPhotoUrl }
            : prev
        );
        setLightboxLoc((prev) =>
          prev && prev.id === targetLoc.id
            ? { ...prev, photo_url: newPhotoUrl }
            : prev
        );
        setDetailPhotoFailed(false);
        setLightboxPhotoFailed(false);
        setCaptureToast("تم حفظ صورة المعلم بنجاح");
        setTimeout(() => setCaptureToast(null), 3500);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "حدث خطأ أثناء رفع الصورة.";
        setCaptureToast(msg);
        setTimeout(() => setCaptureToast(null), 4000);
      } finally {
        setUploadingPhotoForId(null);
      }
    },
    []
  );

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

  useEffect(() => {
    setDetailPhotoFailed(false);
  }, [selectedLocation?.id]);

  useEffect(() => {
    setLightboxPhotoFailed(false);
  }, [lightboxLoc?.id]);

  useEffect(() => {
    if (!roomParam || locations.length === 0) return;
    const matched = matchCampusLocation(roomParam, locations);
    if (matched) {
      setSelectedLocation(matched);
    }
  }, [roomParam, locations]);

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
      () => {},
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

  const pinnedLocationsCount = useMemo(
    () =>
      locations.filter(
        (loc) =>
          loc.verified_gps && loc.latitude != null && loc.longitude != null
      ).length,
    [locations]
  );

  const unpinnedLocations = useMemo(
    () =>
      locations.filter(
        (loc) =>
          !loc.verified_gps || loc.latitude == null || loc.longitude == null
      ),
    [locations]
  );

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
      if (!isWithinPole2Bounds(activeUserPos.lat, activeUserPos.lng)) {
        setCaptureToast(
          "موقعك الحالي خارج حدود القطب الجامعي الثاني — انقر مباشرة داخل الخريطة."
        );
        setTimeout(() => setCaptureToast(null), 4000);
        return;
      }
      setCaptureDraftPin({ lat: activeUserPos.lat, lng: activeUserPos.lng });
      setCaptureToast("تم التقاط إحداثيات GPS الحالية.");
      setTimeout(() => setCaptureToast(null), 3000);
    } else {
      setCaptureToast("فعّل GPS أو وضع التجربة أولاً، أو انقر مباشرة على الخريطة.");
      setTimeout(() => setCaptureToast(null), 3500);
    }
  };

  const handleRecenterGps = () => {
    if (
      activeUserPos &&
      !isWithinPole2Bounds(activeUserPos.lat, activeUserPos.lng)
    ) {
      setGpsNotice("أنت خارج حدود القطب الجامعي الثاني حالياً");
      setTimeout(() => setGpsNotice(null), 4500);
    } else {
      setGpsNotice(null);
    }
    setRecenterSignal((s) => s + 1);
  };

  const handleDeletePin = async () => {
    if (captureModeTargetId === "NEW") return;
    setSavingCapture(true);
    const targetId = captureModeTargetId;

    const { data: deletedRows, error: deleteErr } = await supabase
      .from("campus_locations")
      .delete()
      .eq("id", targetId)
      .select("id");

    if (deleteErr || !deletedRows || deletedRows.length === 0) {
      await supabase
        .from("campus_locations")
        .update({
          latitude: null,
          longitude: null,
          verified_gps: false,
          updated_at: new Date().toISOString(),
        })
        .eq("id", targetId);
    }

    await fetchLocations();
    setSavingCapture(false);
    setSelectedLocation(null);
    setCaptureDraftPin(null);
    setCaptureModeTargetId("NEW");
    setCapName("");
    setCapRoomCode("");
    setCapFloor("");
    setCapDesc("");
    setCaptureToast("تم حذف الدبوس من الخريطة.");
    setTimeout(() => setCaptureToast(null), 3500);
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

  const cycleTileStyle = () => {
    setTileStyle((prev) =>
      prev === "satellite"
        ? "hybrid"
        : prev === "hybrid"
          ? "dark"
          : "satellite"
    );
  };

  const tileStyleLabel =
    tileStyle === "satellite"
      ? "قمر صناعي"
      : tileStyle === "hybrid"
        ? "تسميات"
        : "داكنة";

  return (
    <div className="flex flex-col gap-2.5">
      {/* Single Compact Toolbar OUTSIDE (Above) the Map Canvas */}
      <div className="relative z-30 flex flex-col gap-2 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-2 md:flex-row md:items-center">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--background)] p-0.5">
            <Link
              href="/map"
              className="rounded-full bg-[var(--primary)] px-3 py-1 text-[12px] font-bold text-white"
            >
              الخريطة
            </Link>
            <Link
              href="/map/rooms"
              className="rounded-full px-3 py-1 text-[12px] font-semibold text-[var(--text-primary)] hover:text-[var(--primary)]"
            >
              نبض القاعات
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const url = `${CAMPUS_3D_BASE_URL}/?live=1&returnUrl=${encodeURIComponent(window.location.href)}`;
                window.location.href = url;
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-[24px] bg-[var(--primary)] px-3 py-1.5 text-[12px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
            >
              <Box className="h-3.5 w-3.5" />
              <span className="whitespace-nowrap">جولة ثلاثية الأبعاد (3D)</span>
            </button>

            {isProfessor && (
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
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition md:hidden ${
                  captureUnlocked
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] hover:border-[var(--border)]"
                }`}
              >
                {captureUnlocked ? (
                  <>
                    <Unlock className="h-3.5 w-3.5" />
                    <span>إنهاء</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    <span>التقاط ميداني</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute right-3 top-2.5 h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مدرج أو قاعة..."
              className="w-full rounded-full border border-[var(--border)] bg-[var(--background)] py-1.5 pl-3 pr-9 text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--primary)] focus:outline-none"
            />
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowFilterPopover((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition ${
                activeFilter !== "ALL" || showFilterPopover
                  ? "border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]"
                  : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] hover:border-[var(--border)]"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>تصفية</span>
            </button>

            {showFilterPopover && (
              <div className="absolute left-0 top-10 z-40 flex w-48 flex-col gap-1 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-2 shadow-xl">
                {FILTER_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      setActiveFilter(chip.id);
                      setShowFilterPopover(false);
                    }}
                    className={`rounded-xl px-3 py-1.5 text-right text-[13px] font-semibold transition ${
                      activeFilter === chip.id
                        ? "bg-[var(--primary)] text-white"
                        : "text-[var(--text-secondary)] hover:bg-[var(--primary-light)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isProfessor && (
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
              className={`hidden shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition md:inline-flex ${
                captureUnlocked
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] hover:border-[var(--border)]"
              }`}
            >
              {captureUnlocked ? (
                <>
                  <Unlock className="h-3.5 w-3.5" />
                  <span>إنهاء الالتقاط</span>
                </>
              ) : (
                <>
                  <Lock className="h-3.5 w-3.5" />
                  <span>التقاط ميداني</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Unobstructed Full-Canvas Map Container */}
      <div className="relative flex h-[calc(100dvh-250px)] min-h-[400px] flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] md:h-[calc(100dvh-185px)] md:min-h-[500px]">
        {/* isolate z-0 keeps Leaflet panes below floating overlays and mobile dock */}
        <div className="relative isolate z-0 h-full w-full flex-1">
          {!loading && (
            <CampusSatelliteMap
              locations={filteredLocations}
              selectedLocation={selectedLocation}
              onSelectLocation={setSelectedLocation}
              onOpenPhotoLightbox={setLightboxLoc}
              canUploadPhoto={isProfessor && captureUnlocked}
              uploadingPhotoId={uploadingPhotoForId}
              onRequestPhotoUpload={triggerLandmarkPhotoUpload}
              tileStyle={tileStyle}
              userPos={activeUserPos}
              simulateGps={simulateGps}
              onSimulatedUserMove={(lat, lng) => setSimulatedPos({ lat, lng })}
              captureUnlocked={isProfessor && captureUnlocked}
              captureDraftPin={captureDraftPin}
              onCapturePick={(lat, lng) => setCaptureDraftPin({ lat, lng })}
              recenterSignal={recenterSignal}
              fitCampusSignal={fitCampusSignal}
              customPin={customPin}
            />
          )}
        </div>

        {/* Subtle dismissible zero-pin pill (never obstructs the map) */}
        {!loading &&
          pinnedLocationsCount === 0 &&
          !captureUnlocked &&
          !selectedLocation &&
          !customPin &&
          !dismissZeroPinPill && (
            <div className="pointer-events-auto absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-[var(--warning)]/40 bg-[var(--surface)]/95 px-3 py-1 text-[11px] text-[var(--warning)] backdrop-blur-md">
              <span>القطب 2 · 0 دبابيس</span>
              <button
                type="button"
                onClick={() => setDismissZeroPinPill(true)}
                aria-label="إغلاق"
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

        {isProfessor && captureUnlocked && (
          <div className="pointer-events-auto absolute left-3 right-3 top-3 z-20 flex items-center justify-between gap-2 rounded-[20px] border border-[var(--border)] bg-[var(--surface)]/95 px-3.5 py-2 text-[13px] text-[var(--text-primary)] backdrop-blur-md">
            <span className="font-semibold text-[var(--primary)]">
              وضع الالتقاط الميداني نشط — انقر على الخريطة لتحديد الموقع
            </span>
            <button
              type="button"
              onClick={handleCaptureCurrentGps}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--primary)] px-3 py-1 text-[12px] font-bold text-white"
            >
              <Crosshair className="h-3.5 w-3.5" />
              GPS الحالي
            </button>
          </div>
        )}

        {/* Compact Circular Map Controls (40x40px vertical stack in bottom-left above Leaflet zoom) */}
        <div className="pointer-events-auto absolute bottom-24 left-3 z-20 flex flex-col gap-2">
          <button
            type="button"
            onClick={cycleTileStyle}
            title={`نمط الخريطة: ${tileStyleLabel}`}
            aria-label={`نمط الخريطة: ${tileStyleLabel}`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/95 text-[var(--text-primary)] backdrop-blur-md transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
          >
            <Layers className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setFitCampusSignal((s) => s + 1)}
            title="توسيط الحرم"
            aria-label="توسيط الحرم"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/95 text-[var(--primary)] backdrop-blur-md transition hover:border-[var(--primary)]"
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleRecenterGps}
            title="موقعي الحالي"
            aria-label="موقعي الحالي"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/95 text-[var(--primary)] backdrop-blur-md transition hover:border-[var(--primary)]"
          >
            <Navigation className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setSimulateGps((v) => !v)}
            title={simulateGps ? "محاكاة GPS نشطة" : "وضع التجربة داخل الجامعة"}
            aria-label={simulateGps ? "محاكاة GPS نشطة" : "وضع التجربة داخل الجامعة"}
            className={`flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition ${
              simulateGps
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-[var(--border)] bg-[var(--surface)]/95 text-[var(--text-primary)] hover:border-[var(--primary)]"
            }`}
          >
            <Compass className="h-4 w-4" />
          </button>
        </div>

        {gpsNotice && (
          <div className="pointer-events-auto absolute bottom-3 right-3 z-20 max-w-[240px] rounded-xl border border-[var(--warning)]/40 bg-[var(--surface)]/95 px-3 py-2 text-[12px] font-medium text-[var(--warning)] backdrop-blur-md">
            {gpsNotice}
          </div>
        )}

      {/* PIN Unlock Modal */}
      {isProfessor && showPinPrompt && !captureUnlocked && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#07245F]/55 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleUnlockPin}
            className="w-full max-w-xs rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                فتح وضع الالتقاط الميداني
              </h3>
              <button
                type="button"
                onClick={() => setShowPinPrompt(false)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 text-[13px] text-[var(--text-secondary)]">
              أدخل رمز الفريق الميداني لتوثيق إحداثيات المباني الحقيقية.
            </p>
            <input
              type="password"
              dir="ltr"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN"
              autoFocus
              className="mb-3 w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-center text-[14px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
            {pinError && (
              <p className="mb-2 text-[13px] text-[var(--danger)]">{pinError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-[var(--primary)] py-2 text-[13px] font-bold text-white"
            >
              تأكيد الرمز
            </button>
          </form>
        </div>
      )}

      {/* Field Capture Drawer */}
      {isProfessor && captureUnlocked && (
        <div className="absolute bottom-3 left-3 right-3 z-20 max-h-[55%] overflow-y-auto rounded-[20px] border border-[var(--border)] bg-[var(--surface)]/95 p-4 backdrop-blur-md md:left-auto md:top-28 md:w-80 md:max-h-[calc(100%-8rem)]">
          <h3 className="mb-2 text-[14px] font-bold text-[var(--primary)]">
            حفظ إحداثيات مبنى (GPS) — القطب 2
          </h3>
          {unpinnedLocations.length > 0 && (
            <div className="mb-2.5 rounded-xl border border-[var(--warning)]/40 bg-[var(--primary-light)] p-2">
              <p className="mb-1.5 text-[12px] font-semibold text-[var(--warning)]">
                قاعات بانتظار التثبيت ({unpinnedLocations.length}):
              </p>
              <div className="flex flex-wrap gap-1">
                {unpinnedLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleSelectCaptureTarget(loc.id)}
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold transition ${
                      captureModeTargetId === loc.id
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] text-[var(--text-primary)] hover:border-[var(--warning)]"
                    }`}
                  >
                    {loc.room_code || loc.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          {captureToast && (
            <div className="mb-2 rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1.5 text-[13px] text-[var(--primary)]">
              {captureToast}
            </div>
          )}
          <form onSubmit={handleSaveCapture} className="space-y-2.5 text-[13px]">
            <div>
              <label className="mb-1 block text-[var(--text-secondary)]">الموقع المستهدف</label>
              <select
                value={captureModeTargetId}
                onChange={(e) => handleSelectCaptureTarget(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-2 text-[var(--text-primary)]"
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
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-2 text-[var(--text-primary)]"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                dir="ltr"
                value={capRoomCode}
                onChange={(e) => setCapRoomCode(e.target.value)}
                placeholder="room_code (Amphi A)"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-2 text-[var(--text-primary)]"
              />
              <select
                value={capCategory}
                onChange={(e) =>
                  setCapCategory(e.target.value as LocationCategory)
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-2 text-[var(--text-primary)]"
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
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-2 text-[var(--text-primary)]"
            />
            <div
              dir="ltr"
              className="tabular-nums rounded-xl border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-[13px] text-[var(--primary)]"
            >
              {captureDraftPin
                ? `${captureDraftPin.lat.toFixed(6)}, ${captureDraftPin.lng.toFixed(6)}`
                : "انقر على الخريطة أو التقط GPS"}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!captureDraftPin || savingCapture}
                className="flex-1 rounded-full bg-[var(--primary)] py-2 text-[13px] font-bold text-white disabled:opacity-50"
              >
                {savingCapture ? "جاري الحفظ..." : "حفظ وتوثيق الموقع ✓"}
              </button>
              {captureModeTargetId !== "NEW" && (
                <button
                  type="button"
                  disabled={savingCapture}
                  onClick={handleDeletePin}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3.5 py-2 text-[13px] font-bold text-[var(--danger)] transition hover:bg-[var(--danger)] hover:text-white disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  حذف الدبوس
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Location Detail Sheet (Bottom Sheet on 375px, Side Panel on 1440px) */}
      {selectedLocation && !captureDraftPin && (() => {
        const detailPhotoUrl = getLandmarkPhotoUrl(selectedLocation);
        const isUploadingThis = uploadingPhotoForId === selectedLocation.id;
        return (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-[20px] border border-[var(--border)] bg-[var(--surface)]/95 p-4 backdrop-blur-md md:bottom-auto md:left-3 md:right-auto md:top-28 md:w-80">
          {detailPhotoUrl && (
            <button
              type="button"
              onClick={() => setLightboxLoc(selectedLocation)}
              className="group relative mb-3 block aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[#07245F] via-[#0B2D6E] to-[#0864E8] text-right focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              aria-label={`عرض صورة ${selectedLocation.name}`}
            >
              {!detailPhotoFailed ? (
                <img
                  src={detailPhotoUrl}
                  alt={selectedLocation.name}
                  loading="lazy"
                  decoding="async"
                  onError={() => setDetailPhotoFailed(true)}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center text-[#E6EEFC]">
                  <Camera className="h-6 w-6 opacity-85" />
                  <span className="text-[12px] font-bold leading-tight">
                    {selectedLocation.name}
                  </span>
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium">
                    صور المعالم الحية · قريباً
                  </span>
                </div>
              )}
              <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                <Maximize2 className="h-2.5 w-2.5" />
                تكبير
              </span>
            </button>
          )}
          {isProfessor && captureUnlocked && (
            <button
              type="button"
              disabled={isUploadingThis}
              onClick={() => triggerLandmarkPhotoUpload(selectedLocation)}
              className="mb-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--primary)] px-3 py-2 text-[13px] font-bold text-white shadow-sm transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
            >
              {isUploadingThis ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>جاري ضغط ورفع الصورة...</span>
                </>
              ) : (
                <span>
                  {selectedLocation.photo_url
                    ? "📸 تغيير الصورة"
                    : "📸 إضافة صورة للمعلم"}
                </span>
              )}
            </button>
          )}
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[13px] font-semibold text-[var(--primary)]">
                  {CATEGORY_LABELS[selectedLocation.category]}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                    selectedLocation.verified_gps
                      ? "bg-[var(--success-soft)] text-[var(--primary)]"
                      : "bg-[var(--warning-soft)] text-[var(--warning)]"
                  }`}
                >
                  {selectedLocation.verified_gps ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      إحداثيات موثقة ميدانياً
                    </>
                  ) : selectedLocation.latitude == null ||
                    selectedLocation.longitude == null ? (
                    "بانتظار التثبيت الميداني"
                  ) : (
                    "موقع تقريبي"
                  )}
                </span>
              </div>
              <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
                {selectedLocation.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSelectedLocation(null)}
              className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mb-2 flex items-center gap-1.5 text-[13px] text-[var(--primary)]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            {selectedLocation.floor_or_zone}
          </p>
          <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
            {selectedLocation.description}
          </p>

          <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--primary-light)] p-3">
            {selectedLocation.latitude == null ||
            selectedLocation.longitude == null ? (
              <p className="text-[13px] leading-relaxed text-[var(--warning)]">
                هذه القاعة في القطب 2 غير مثبتة بالإحداثيات بعد — افتح «التقاط ميداني» لتحديد موقعها على القمر الصناعي.
              </p>
            ) : distanceInfo ? (
              <div className="flex items-center justify-between text-[13px]">
                <span className="tabular-nums flex items-center gap-1.5 font-bold text-[var(--primary)]">
                  <Footprints className="h-4 w-4" />
                  {distanceInfo.label}
                </span>
                <span className="text-[13px] text-[var(--text-secondary)]">
                  {simulateGps ? "محاكاة" : "GPS مباشر"}
                </span>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 text-[13px] text-[var(--text-secondary)]">
                <span>فعّل GPS أو وضع التجربة</span>
                <button
                  type="button"
                  onClick={() => setSimulateGps(true)}
                  className="shrink-0 font-bold text-[var(--primary)] hover:underline"
                >
                  تفعيل المحاكاة
                </button>
              </div>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const focusTarget =
                  selectedLocation.name || selectedLocation.room_code || "";
                const url = `${CAMPUS_3D_BASE_URL}/?live=1&returnUrl=${encodeURIComponent(window.location.href)}&focus=${encodeURIComponent(focusTarget)}`;
                window.location.href = url;
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[13px] font-bold text-[var(--text-primary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
            >
              <Box className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>معاينة 3D</span>
            </button>

            {selectedLocation.latitude != null &&
              selectedLocation.longitude != null && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedLocation.latitude},${selectedLocation.longitude}&travelmode=walking`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  <span>فتح في Google Maps</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </a>
              )}
          </div>
        </div>
        );
      })()}

      {/* Coordinate Deep-Link Banner (?lat=&lng=&label=) */}
      {customPin && !selectedLocation && !captureUnlocked && (
        <div className="absolute bottom-3 left-3 right-3 z-20 rounded-[20px] border border-[var(--danger)]/40 bg-[var(--surface)]/95 p-4 backdrop-blur-md md:bottom-auto md:left-3 md:right-auto md:top-28 md:w-80">
          <div className="mb-2 flex items-start justify-between gap-2">
            <div>
              <span className="mb-1 inline-block rounded-full bg-[var(--danger-soft)] px-2.5 py-0.5 text-[13px] font-bold text-[var(--danger)]">
                موقع مفقود / موجود
              </span>
              <h2 className="text-[15px] font-bold text-[var(--text-primary)]">
                {customPin.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCustomPin(null)}
              aria-label="إغلاق الدبوس"
              className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 rounded-xl border border-[var(--border)] bg-[var(--primary-light)] p-2.5 text-[13px]">
            {activeUserPos ? (
              <span className="tabular-nums flex items-center gap-1.5 font-bold text-[var(--primary)]">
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
              <div className="flex items-center justify-between gap-2 text-[13px] text-[var(--text-secondary)]">
                <span>فعّل GPS أو المحاكاة للمسافة</span>
                <button
                  type="button"
                  onClick={() => setSimulateGps(true)}
                  className="font-bold text-[var(--primary)] hover:underline"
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
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
          >
            <span>فتح في Google Maps</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      {/* Full-Screen Landmark Photo Lightbox Modal */}
      {lightboxLoc && (() => {
        const lbPhotoUrl = getLandmarkPhotoUrl(lightboxLoc);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxLoc.name}
            onClick={() => setLightboxLoc(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#071836] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-[#60A5FA]" />
                  <h3 className="text-[15px] font-bold">{lightboxLoc.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxLoc(null)}
                  aria-label="إغلاق"
                  className="rounded-full bg-white/10 p-1.5 text-white transition hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="relative aspect-video w-full bg-gradient-to-br from-[#07245F] via-[#0B2D6E] to-[#0864E8]">
                {lbPhotoUrl && !lightboxPhotoFailed ? (
                  <img
                    src={lbPhotoUrl}
                    alt={lightboxLoc.name}
                    decoding="async"
                    onError={() => setLightboxPhotoFailed(true)}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-[#E6EEFC]">
                    <Camera className="h-10 w-10 opacity-80" />
                    <p className="text-[16px] font-bold">{lightboxLoc.name}</p>
                    <p className="text-[12px] text-white/70">
                      صور المعالم الحية — لم تُرفع صورة هذا المعلم بعد
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handlePhotoFileSelected}
      />
      </div>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-[var(--text-secondary)]">
          <Loader2 className="h-7 w-7 animate-spin text-[var(--primary)]" />
        </div>
      }
    >
      <CampusMapContent />
    </Suspense>
  );
}
