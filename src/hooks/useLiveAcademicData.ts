"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { loadOfflineSnapshot, saveOfflineSnapshot } from "@/lib/offlineCache";
import type { TimetableSession, UnifyNotification } from "@/types/unify";

export function useLiveAcademicData() {
  const [notifications, setNotifications] = useState<UnifyNotification[]>([]);
  const [timetables, setTimetables] = useState<TimetableSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [cachedAt, setCachedAt] = useState<string | null>(null);

  const restoreFromCache = useCallback(() => {
    const cachedNotifs = loadOfflineSnapshot<UnifyNotification[]>("notifications");
    const cachedTimes = loadOfflineSnapshot<TimetableSession[]>("timetables");
    if (cachedNotifs?.data) setNotifications(cachedNotifs.data);
    if (cachedTimes?.data) setTimetables(cachedTimes.data);
    setCachedAt(cachedTimes?.savedAt ?? cachedNotifs?.savedAt ?? null);
    setIsOffline(true);
    setLoading(false);
  }, []);

  const fetchAll = useCallback(async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      restoreFromCache();
      return;
    }

    try {
      const [notifRes, timeRes] = await Promise.all([
        supabase
          .from("notifications")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("timetables")
          .select("*")
          .order("start_time", { ascending: true }),
      ]);

      if (notifRes.error && timeRes.error) {
        restoreFromCache();
        return;
      }

      if (!notifRes.error && notifRes.data) {
        const list = notifRes.data as UnifyNotification[];
        setNotifications(list);
        saveOfflineSnapshot("notifications", list);
      }
      if (!timeRes.error && timeRes.data) {
        const list = timeRes.data as TimetableSession[];
        setTimetables(list);
        saveOfflineSnapshot("timetables", list);
      }

      setIsOffline(false);
      setLastSyncedAt(new Date());
      setLoading(false);
    } catch {
      restoreFromCache();
    }
  }, [restoreFromCache]);

  useEffect(() => {
    fetchAll();

    const handleOffline = () => {
      restoreFromCache();
    };
    const handleOnline = () => {
      setIsOffline(false);
      fetchAll();
    };
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    const channel = supabase
      .channel("unify-live-academic")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const created = payload.new as UnifyNotification;
            setNotifications((prev) => {
              if (prev.some((n) => n.id === created.id)) return prev;
              return [created, ...prev];
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as UnifyNotification;
            setNotifications((prev) =>
              prev.map((n) => (n.id === updated.id ? updated : n))
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id?: string })?.id;
            if (deletedId) {
              setNotifications((prev) => prev.filter((n) => n.id !== deletedId));
            }
          }
          setLastSyncedAt(new Date());
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "timetables" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const created = payload.new as TimetableSession;
            setTimetables((prev) => [...prev, created]);
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as TimetableSession;
            setTimetables((prev) =>
              prev.map((s) => (s.id === updated.id ? updated : s))
            );
          } else if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as { id?: string })?.id;
            if (deletedId) {
              setTimetables((prev) => prev.filter((s) => s.id !== deletedId));
            }
          }
          setLastSyncedAt(new Date());
        }
      )
      .subscribe();

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      supabase.removeChannel(channel);
    };
  }, [fetchAll, restoreFromCache]);

  return {
    notifications,
    timetables,
    loading,
    lastSyncedAt,
    isOffline,
    cachedAt,
    refetch: fetchAll,
  };
}
