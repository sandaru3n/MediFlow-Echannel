const KEY = "mediflow.patient.session";

export function getPatientSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setPatientSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearPatientSession() {
  localStorage.removeItem(KEY);
}
