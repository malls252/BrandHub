/**
 * GOOGLE CLOUD CONSOLE OAUTH HELPER - COMPUTING ID
 * Integrasi Google Identity Services (GIS) & OAuth 2.0 Client
 */

const GOOGLE_CLIENT_ID_KEY = "computing_id_google_client_id_v1";
const GOOGLE_CLIENT_SECRET_KEY = "computing_id_google_client_secret_v1";

// Dapatkan Google Client ID (dari localStorage atau env Vite)
export function getStoredGoogleClientId() {
  try {
    const saved = localStorage.getItem(GOOGLE_CLIENT_ID_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch (e) {
    console.warn("Could not read google client id from storage:", e);
  }
  return import.meta.env?.VITE_GOOGLE_CLIENT_ID || "";
}

// Simpan Google Client ID ke localStorage
export function saveGoogleClientId(clientId) {
  try {
    if (clientId && clientId.trim()) {
      localStorage.setItem(GOOGLE_CLIENT_ID_KEY, clientId.trim());
    } else {
      localStorage.removeItem(GOOGLE_CLIENT_ID_KEY);
    }
  } catch (e) {
    console.error("Failed to save google client id:", e);
  }
}

// Dapatkan Google Client Secret (dari localStorage atau env Vite)
export function getStoredGoogleClientSecret() {
  try {
    const saved = localStorage.getItem(GOOGLE_CLIENT_SECRET_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch (e) {
    console.warn("Could not read google client secret from storage:", e);
  }
  return import.meta.env?.VITE_GOOGLE_CLIENT_SECRET || "";
}

// Simpan Google Client Secret ke localStorage
export function saveGoogleClientSecret(secret) {
  try {
    if (secret && secret.trim()) {
      localStorage.setItem(GOOGLE_CLIENT_SECRET_KEY, secret.trim());
    } else {
      localStorage.removeItem(GOOGLE_CLIENT_SECRET_KEY);
    }
  } catch (e) {
    console.error("Failed to save google client secret:", e);
  }
}

// Helper untuk decode JWT credential token dari Google
export function parseGoogleJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error("Gagal mendecode Google JWT:", e);
    return null;
  }
}

// Load Google Identity Services SDK Script
export function loadGoogleScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.google?.accounts?.id) return resolve(true);

    const existingScript = document.getElementById("google-gis-sdk");
    if (existingScript) {
      existingScript.onload = () => resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.id = "google-gis-sdk";
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      console.warn("Google Identity Services script gagal dimuat (offline / blocked).");
      resolve(false);
    };
    document.body.appendChild(script);
  });
}
