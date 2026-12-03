"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { parseUniversityEmail } from "@/lib/universityAuth";
import type { GroupNumber, UnifyProfile } from "@/types/unify";

interface AuthActionResult {
  error?: string;
  needsConfirmation?: boolean;
}

interface AuthContextValue {
  user: User | null;
  profile: UnifyProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (email: string, password: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  updateGroup: (group: GroupNumber) => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UnifyProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const ensureProfile = useCallback(
    async (authUser: User): Promise<UnifyProfile | null> => {
      const { data: existing, error: fetchError } = await supabase
        .from("unify_profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      if (fetchError) {
        console.error("Error fetching unify_profiles:", fetchError.message);
      }

      if (existing) {
        return existing as UnifyProfile;
      }

      const email = authUser.email ?? "";
      const parsed = parseUniversityEmail(email);
      if (!parsed.valid) {
        return null;
      }

      const newProfile: Omit<UnifyProfile, "created_at"> = {
        id: authUser.id,
        email: parsed.email,
        full_name: parsed.fullName,
        role: parsed.role,
        group_number: null,
      };

      const { data: inserted, error: insertError } = await supabase
        .from("unify_profiles")
        .upsert(newProfile, { onConflict: "id" })
        .select("*")
        .single();

      if (insertError) {
        console.error("Error creating unify_profiles:", insertError.message);
        return null;
      }

      return inserted as UnifyProfile;
    },
    []
  );

  const refreshProfile = useCallback(async () => {
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    setUser(currentUser);
    if (currentUser) {
      const prof = await ensureProfile(currentUser);
      setProfile(prof);
    } else {
      setProfile(null);
    }
  }, [ensureProfile]);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        const sessionUser = session?.user ?? null;
        setUser(sessionUser);

        if (sessionUser) {
          const prof = await ensureProfile(sessionUser);
          if (mounted) setProfile(prof);
        } else {
          setProfile(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);

      if (nextUser) {
        const prof = await ensureProfile(nextUser);
        if (mounted) setProfile(prof);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [ensureProfile]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const normalizedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return { error: "يرجى إدخال بريد إلكتروني صالح." };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          return {
            error:
              "الحساب بانتظار تأكيد البريد الإلكتروني في إعدادات Supabase، أو استخدم حسابات العرض التجريبية الجاهزة.",
          };
        }
        return {
          error: "بيانات الدخول غير صحيحة. تحقق من البريد الجامعي وكلمة المرور.",
        };
      }

      if (data.user) {
        const prof = await ensureProfile(data.user);
        setProfile(prof);
      }

      return {};
    },
    [ensureProfile]
  );

  const signUp = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const parsed = parseUniversityEmail(email);
      if (!parsed.valid) {
        return { error: parsed.error };
      }

      if (password.length < 6) {
        return { error: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل." };
      }

      const { data, error } = await supabase.auth.signUp({
        email: parsed.email,
        password,
        options: {
          data: {
            full_name: parsed.fullName,
            role: parsed.role,
          },
        },
      });

      if (error) {
        return { error: error.message };
      }

      // If email confirmation is enabled on the Supabase project, session will be null
      if (!data.session) {
        return {
          needsConfirmation: true,
          error:
            "تم إنشاء الحساب! يتطلب المشروع حالياً تأكيد البريد الإلكتروني عبر الرابط المرسل، أو يمكنك الدخول مباشرة بحسابات العرض التجريبية.",
        };
      }

      if (data.user) {
        const prof = await ensureProfile(data.user);
        setProfile(prof);
      }

      return {};
    },
    [ensureProfile]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const updateGroup = useCallback(
    async (group: GroupNumber): Promise<AuthActionResult> => {
      if (!user) return { error: "المستخدم غير مسجل الدخول." };

      const { data, error } = await supabase
        .from("unify_profiles")
        .update({ group_number: group })
        .eq("id", user.id)
        .select("*")
        .single();

      if (error) {
        return { error: "تعذر حفظ الفوج، يرجى المحاولة مرة أخرى." };
      }

      setProfile(data as UnifyProfile);
      return {};
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        updateGroup,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
