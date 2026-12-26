const currentHost = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
const currentProtocol = typeof window !== 'undefined' && window.location.protocol ? window.location.protocol : 'http:';
const currentPort = typeof window !== 'undefined' && window.location.port ? window.location.port : '';

// Determine target API port:
// - If accessed directly on Express backend (5000 or 5443), reuse the same port & protocol
// - If on Vite dev server (e.g. 5173), proxy to port 5000 (or 5443 if https)
const apiPort = (currentPort === '5000' || currentPort === '5443')
  ? currentPort
  : (currentProtocol === 'https:' ? '5443' : '5000');

export const API_ROOT = `${currentProtocol}//${currentHost}:${apiPort}`;
export const API_BASE_URL = `${API_ROOT}/api`;

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('college_sims_token');
  const headers = {
    ...(options.headers || {})
  };

  // If body is not FormData, default to application/json
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}