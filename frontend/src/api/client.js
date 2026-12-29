const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

async function request(path, options = {}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || `API request failed with status ${response.status}`);
  }

  return data;
}

export const apiClient = {
  get: (path) => request(path),
  post: (path, body) =>
    request(path, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  getHealth: () => request('/health'),
  getPatients: () => request('/patients'),
  createPatient: (patient) =>
    request('/patients', {
      method: 'POST',
      body: JSON.stringify(patient),
    }),
  getAppointments: () => request('/appointments'),
  createAppointment: (appointment) =>
    request('/appointments', {
      method: 'POST',
      body: JSON.stringify(appointment),
    }),
};

export default apiClient;
