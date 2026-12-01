"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { TimetableSession, UnifyNotification } from "@/types/unify";

export function useLiveAcademicData() {
  const [notifications, setNotifications] = useState<UnifyNotification[]>([]);
  const [timetables, setTimetables] = useState<TimetableSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const fetchAll = useCallback(async () => {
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

    if (!notifRes.error && notifRes.data) {
      setNotifications(notifRes.data as UnifyNotification[]);
    }
    if (!timeRes.error && timeRes.data) {
      setTimetables(timeRes.data as TimetableSession[]);
    }
    setLastSyncedAt(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();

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
      supabase.removeChannel(channel);
    };
  }, [fetchAll]);

  return {
    notifications,
    timetables,
    loading,
    lastSyncedAt,
    refetch: fetchAll,
  };
}
