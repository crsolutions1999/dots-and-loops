import Constants from "expo-constants";

// The backend on AWS. To test against your Mac, set EXPO_PUBLIC_SERVER to
// http://<your Mac's Wi-Fi IP>:5217 before starting Expo.
export const SERVER = process.env.EXPO_PUBLIC_SERVER || "https://54.234.174.38.sslip.io";

export async function api(path, { token, body, method = body ? "POST" : "GET" } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let res;
  try {
    res = await fetch(`${SERVER}/api/${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error("Could not reach the server. Is the backend running?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "The server had a problem. Check the backend terminal.");
    error.status = res.status;
    throw error;
  }
  return data;
}
