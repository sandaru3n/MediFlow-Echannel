import { getPatientSession, setPatientSession } from "@/lib/patient-session";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000";

export class BackendError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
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
    throw new BackendError(data.message || "Request failed", res.status, data.errors);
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
