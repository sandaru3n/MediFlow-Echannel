const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:9000";

export class BackendError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function backendApi(path, body) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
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
