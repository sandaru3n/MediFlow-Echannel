import { getPatientSession, setPatientSession } from "@/lib/patient-session";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000";

export class BackendError extends Error {
  constructor(message, status, errors, code) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.code = code;
  }
}

export async function backendApi(path, body, { method = "POST", auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = getPatientSession()?.accessToken;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
    });
  } catch {
    throw new BackendError("Cannot reach the server. Is the backend running on port 9000?", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new BackendError(data.message || "Request failed", res.status, data.errors, data.code);
  }
  return data;
}

export const patientRegister = (body) => backendApi("/api/v1/patient/register", body);
export const patientLogin = (body) => backendApi("/api/v1/patient/login", body);
export const patientRefreshToken = () => backendApi("/api/v1/patient/refresh-token");
export const patientLogout = () => backendApi("/api/v1/patient/logout");
async function withFreshToken(request) {
  try {
    return await request();
  } catch (err) {
    if (err.status !== 401) throw err;
    const refreshed = await patientRefreshToken();
    const session = getPatientSession();
    if (session && refreshed.accessToken) {
      setPatientSession({ ...session, accessToken: refreshed.accessToken });
    }
    return request();
  }
}

export const getPatientProfile = () =>
  withFreshToken(() => backendApi("/api/v1/patient/profile", undefined, { method: "GET", auth: true }));
export const updatePatientProfile = (body) =>
  withFreshToken(() => backendApi("/api/v1/patient/profile", body, { method: "PUT", auth: true }));
export const changePatientPassword = (body) =>
  withFreshToken(() => backendApi("/api/v1/patient/password", body, { method: "PUT", auth: true }));

export const getSpecialties = () => backendApi("/api/v1/specialty", undefined, { method: "GET" });
export const getHospitals = () => backendApi("/api/v1/hospital", undefined, { method: "GET" });
export const getDoctors = () => backendApi("/api/v1/doctor", undefined, { method: "GET" });
export const getDoctor = (id) => backendApi(`/api/v1/doctor/${id}`, undefined, { method: "GET" });
export const getNextSlots = (date) =>
  backendApi(`/api/v1/doctor/next-slots${date ? `?date=${encodeURIComponent(date)}` : ""}`, undefined, { method: "GET" });
export const getDoctorAvailability = (id) => backendApi(`/api/v1/doctor/${id}/availability`, undefined, { method: "GET" });
export const getDoctorSlots = (id, date) =>
  backendApi(`/api/v1/doctor/${id}/slots?date=${encodeURIComponent(date)}`, undefined, { method: "GET" });

export const createAppointment = (body) =>
  withFreshToken(() => backendApi("/api/v1/appointment", body, { method: "POST", auth: true }));
export const getPatientAppointments = () =>
  withFreshToken(() => backendApi("/api/v1/appointment", undefined, { method: "GET", auth: true }));
export const cancelAppointment = (id) =>
  withFreshToken(() => backendApi(`/api/v1/appointment/${id}/cancel`, {}, { method: "PUT", auth: true }));
export const rescheduleAppointment = (id, slotStart) =>
  withFreshToken(() => backendApi(`/api/v1/appointment/${id}/reschedule`, { slotStart }, { method: "PUT", auth: true }));
