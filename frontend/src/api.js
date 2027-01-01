// Backend address
// Set by the deploy workflow. Empty on your Mac, where Vite forwards to the backend.
export const SERVER = import.meta.env.VITE_SERVER || (import.meta.env.DEV ? "" : "https://3-82-130-25.sslip.io");

// One helper for every call to the backend
export async function api(path, { token, body, method = body ? "POST" : "GET" } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${SERVER}/api/${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    // fetch only throws when no response arrives at all
    throw new Error("Could not reach the server. Is the backend running?");
  }
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.error || "Could not reach the server. Is the backend running?");
    error.status = res.status;
    throw error;
  }
  return data;
}
