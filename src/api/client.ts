// A small fetch-based client shaped exactly like the axios instance this
// file used to export — `api.get/post/put/delete` return `{ data }` and
// throw `{ response: { data, status } }` on non-2xx — so every call site
// across the app (`api.get(...).then((r) => r.data)`,
// `err.response?.data?.message`, etc.) keeps working unchanged.

// The admin panel talks to the separate Express backend (backend/).
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

class ApiError extends Error {
  response?: { data: any; status: number };
  constructor(message: string, response?: { data: any; status: number }) {
    super(message);
    this.response = response;
  }
}

// Every request from the admin panel is sent with the admin session token.
const getAuthToken = (url: string) => {
  if (typeof window === "undefined") return null;
  if (url.startsWith("/mentor-auth/") || url.startsWith("/mentor/")) {
    return localStorage.getItem("sw_mentor_token");
  }
  return localStorage.getItem("sw_admin_token");
};

type RequestConfig = {
  params?: Record<string, any>;
  headers?: Record<string, string>;
  responseType?: "json" | "blob";
};

const buildUrl = (url: string, params?: Record<string, any>) => {
  let full = url.startsWith("http") ? url : `${BASE_URL}${url}`;
  if (params) {
    const usp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) usp.append(k, String(v));
    });
    const qs = usp.toString();
    if (qs) full += (full.includes("?") ? "&" : "?") + qs;
  }
  return full;
};

const request = async (method: string, url: string, data?: any, config: RequestConfig = {}) => {
  const headers: Record<string, string> = { ...(config.headers || {}) };
  const token = getAuthToken(url);
  if (token) headers.Authorization = `Bearer ${token}`;

  let body: BodyInit | undefined;
  const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
  if (isFormData) {
    body = data;
    delete headers["Content-Type"]; // let the browser set the multipart boundary itself
  } else if (data !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(data);
  }

  const res = await fetch(buildUrl(url, config.params), { method, headers, body });

  if (config.responseType === "blob") {
    if (!res.ok) {
      let parsed: any = {};
      try {
        parsed = await res.json();
      } catch {
        // non-JSON error body — leave parsed as {}
      }
      throw new ApiError(parsed.message || res.statusText, { data: parsed, status: res.status });
    }
    return { data: await res.blob(), status: res.status };
  }

  const text = await res.text();
  let parsed: any = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!res.ok) {
    throw new ApiError((parsed && parsed.message) || res.statusText, { data: parsed, status: res.status });
  }

  return { data: parsed, status: res.status };
};

const api = {
  get: (url: string, config?: RequestConfig) => request("GET", url, undefined, config),
  post: (url: string, data?: any, config?: RequestConfig) => request("POST", url, data, config),
  put: (url: string, data?: any, config?: RequestConfig) => request("PUT", url, data, config),
  delete: (url: string, config?: RequestConfig) => request("DELETE", url, undefined, config),
};

export default api;
