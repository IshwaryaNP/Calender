import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(error) {
  if (error.response?.data?.detail) {
    const detail = error.response.data.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      return detail.map((d) => d.msg).join(' ');
    }
  }
  if (error.message === 'Network Error') {
    return 'Cannot reach the server. Please verify the backend is running.';
  }
  return error.message || 'An unexpected error occurred.';
}

export async function fetchEvents(params = {}) {
  const cleanParams = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') {
      cleanParams[k] = v;
    }
  });
  const { data } = await api.get('/events', { params: cleanParams });
  return data;
}

export async function fetchEventsByDate(dateStr) {
  const { data } = await api.get(`/events/date/${dateStr}`);
  return data;
}

export async function searchEvents(q) {
  const { data } = await api.get('/events/search', { params: { q } });
  return data;
}

export async function fetchEventsByCategory(category) {
  const { data } = await api.get(
    `/events/category/${encodeURIComponent(category)}`
  );
  return data;
}

export async function fetchUpcomingEvents({
  from_date,
  from_time,
  limit = 5,
  category,
}) {
  const params = { from_date, from_time, limit };
  if (category) params.category = category;
  const { data } = await api.get('/events/upcoming', { params });
  return data;
}

export async function createEvent(payload) {
  const { data } = await api.post('/events', payload);
  return data;
}

export async function updateEvent(id, payload) {
  const { data } = await api.put(`/events/${id}`, payload);
  return data;
}

export async function deleteEvent(id) {
  await api.delete(`/events/${id}`);
}
