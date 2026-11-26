const API_BASE = "/api";

export async function api(path, options = {}) {
  const token = localStorage.getItem("jeevee_token");
  const headers = { ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (!(options.body instanceof FormData)) headers["Content-Type"] = headers["Content-Type"] || "application/json";
  if (headers["Content-Type"] === "application/json" && options.body && typeof options.body !== "string") {
    options.body = JSON.stringify(options.body);
  }
  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const body = await response.json().catch(() => ({ success: false, message: "Invalid server response" }));
  if (!response.ok) throw new Error(body.message || "Request failed");
  return body.data;
}
