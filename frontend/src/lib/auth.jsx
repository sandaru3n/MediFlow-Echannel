"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getSupabase } from "@/integrations/supabase/client";
import { clearPatientSession, getPatientSession, setPatientSession } from "@/lib/patient-session";
import { patientLogout, patientRefreshToken } from "@/lib/backend";

const AuthContext = createContext({ user: null, roles: [], profile: null, loading: true });

const patientUser = (session) => ({
  id: session.phone,
  phone: session.phone,
  email: session.email ?? undefined,
  app_metadata: {},
  user_metadata: { full_name: session.fullName },
});

const patientProfile = (session) => ({
  id: session.phone,
  full_name: session.fullName,
  phone: session.phone,
  email: session.email ?? null,
  language: session.language ?? "en",
});

export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const applyPatient = useCallback((session) => {
    setPatientSession(session);
    setUser(patientUser(session));
    setRoles(["patient"]);
    setProfile(patientProfile(session));
  }, []);

  const loadExtras = useCallback(async (u) => {
    if (!u) {
      setRoles([]);
      setProfile(null);
      return;
    }
    const sb = getSupabase();
    const [r, p] = await Promise.all([
      sb.from("user_roles").select("role").eq("user_id", u.id),
      sb.from("profiles").select("id, full_name, phone, email, language").eq("id", u.id).maybeSingle(),
    ]);
    setRoles((r.data ?? []).map((x) => x.role));
    setProfile(p.data ?? null);
  }, []);

  useEffect(() => {
    const session = getPatientSession();
    if (session?.phone) {
      let active = true;
      patientRefreshToken()
        .then((res) => {
          if (!active) return;
          const patient = res.data ?? {};
          applyPatient({
            ...session,
            id: patient.id ?? session.id,
            phone: patient.phone || session.phone,
            email: patient.email ?? session.email,
            fullName: [patient.firstName, patient.lastName].filter(Boolean).join(" ") || session.fullName,
            language: patient.language || session.language || "en",
            accessToken: res.accessToken || session.accessToken,
          });
        })
        .catch((err) => {
          if (!active) return;
          if (err.status === 401) {
            clearPatientSession();
            setUser(null);
            setRoles([]);
            setProfile(null);
            return;
          }
          applyPatient(session);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    const sb = getSupabase();
    let active = true;
    sb.auth.getUser().then(async ({ data }) => {
      if (!active) return;
      setUser(data.user ?? null);
      await loadExtras(data.user ?? null);
      if (active) setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((event, next) => {
      if (getPatientSession()?.phone) return;
      const u = next?.user ?? null;
      setUser(u);
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setTimeout(() => loadExtras(u).finally(() => setLoading(false)), 0);
        qc.invalidateQueries();
      }
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [applyPatient, loadExtras, qc]);

  const signOut = useCallback(async () => {
    if (getPatientSession()?.phone) {
      try {
        await patientLogout();
      } catch {
        // Clear the local session even if the server cannot be reached.
      }
    }
    clearPatientSession();
    await getSupabase().auth.signOut();
    qc.clear();
    window.location.assign("/");
  }, [qc]);

  const value = useMemo(
    () => ({
      user,
      roles,
      profile,
      loading,
      signOut,
      hasRole: (r) => roles.includes(r),
      refresh: (u = user) => loadExtras(u),
      signInPatient: applyPatient,
    }),
    [user, roles, profile, loading, signOut, loadExtras, applyPatient],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

/** Where a signed-in user should land based on their highest role. */
export const homeFor = (roles) => (roles.includes("admin") ? "/admin" : roles.includes("doctor") ? "/doctor" : "/dashboard");
