import { demoApiRequest } from './demoApi';

export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

const currentHost = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
const currentProtocol = typeof window !== 'undefined' && window.location.protocol ? window.location.protocol : 'http:';
const currentPort = typeof window !== 'undefined' && window.location.port ? window.location.port : '';

const apiPort = (currentPort === '5000' || currentPort === '5443')
  ? currentPort
  : (currentProtocol === 'https:' ? '5443' : '5000');

export const API_ROOT = DEMO_MODE ? '' : `${currentProtocol}//${currentHost}:${apiPort}`;
export const API_BASE_URL = DEMO_MODE ? 'demo' : `${API_ROOT}/api`;

export async function apiRequest(endpoint, options = {}) {
  if (DEMO_MODE) {
    return demoApiRequest(endpoint, options);
  }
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