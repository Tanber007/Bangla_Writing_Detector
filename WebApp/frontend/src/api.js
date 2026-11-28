/**
 * API client for Bangla Handwriting AI Backend.
 * Automatically checks local proxy or VITE_API_URL (when hosted on Vercel).
 */

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    return { status: 'offline', error: err.message };
  }
}

export async function fetchModels() {
  const res = await fetch(`${API_BASE}/api/models`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

export async function fetchClasses() {
  const res = await fetch(`${API_BASE}/api/classes`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

export async function fetchSamples() {
  const res = await fetch(`${API_BASE}/api/samples`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}

export async function predictImage(imageInput) {
  let res;
  if (imageInput instanceof File || imageInput instanceof Blob) {
    const formData = new FormData();
    formData.append('file', imageInput);
    res = await fetch(`${API_BASE}/api/predict`, {
      method: 'POST',
      body: formData,
    });
  } else {
    // Base64 string
    res = await fetch(`${API_BASE}/api/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ image: imageInput }),
    });
  }

  if (!res.ok) {
    let errMessage = `Server error (${res.status})`;
    try {
      const errData = await res.json();
      if (errData && errData.detail) {
        errMessage = errData.detail;
      }
    } catch {
      if (res.status === 500) {
        errMessage = 'Backend server is initializing or unavailable. Please ensure run_backend.bat is active on http://127.0.0.1:8000.';
      } else if (res.status === 503) {
        errMessage = 'Models are still loading into memory. Please wait a few seconds and try again.';
      }
    }
    throw new Error(errMessage);
  }

  return await res.json();
}
