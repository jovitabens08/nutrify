import { API_URL, ADD_TRACK_PATH } from '../config.js';
import { toApiDate } from '../utils/dates.js';

const TOKEN_KEY = 'nutrify.token';
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.status = status;
  }
}

/**
 * One fetch wrapper for every call.
 *  - adds the JWT as "Authorization: Bearer <token>" (what your middleware reads)
 *  - copes with replies that are plain text (your rate limiter) or JSON
 *  - gives up after 12 s, because some backend errors never send a response
 */
async function request(path, { method = 'GET', body, auth = true, timeout = 12000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth && tokenStore.get()) headers.Authorization = `Bearer ${tokenStore.get()}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
  } catch (err) {
    throw new ApiError(
      err.name === 'AbortError'
        ? 'The server took too long to answer.'
        : "Can't reach the server. Check that the backend is running.",
    );
  } finally {
    clearTimeout(timer);
  }

  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (res.status === 401 && auth) onUnauthorized();
  if (!res.ok) {
    throw new ApiError(
      (typeof data === 'string' ? data : data?.message) || `Request failed (${res.status})`,
      res.status,
    );
  }
  return data;
}

/* ---------------- users ---------------- */

export async function login(email, password) {
  // Your backend answers 200 even for a wrong password, so success = a Token is present.
  const data = await request('/api/users/login', { method: 'POST', body: { email, password }, auth: false });
  if (!data.Token) throw new ApiError(data.message || 'Login failed', 401);
  return data.Token;
}

export const register = (payload) =>
  request('/api/users/register', { method: 'POST', body: payload, auth: false, timeout: 8000 });

/* ---------------- foods ---------------- */

export const getFoods = () => request('/api/foods/foods');
export const searchFoods = (name) => request(`/api/foods/foods/${encodeURIComponent(name)}`);
export const addNewFood = (food) => request('/api/foods/addNewfood', { method: 'POST', body: food });

/* ---------------- tracking ---------------- */

export const addToTrack = ({ userId, foodId, quantity, date }) =>
  request(ADD_TRACK_PATH, { method: 'POST', body: { userId, foodId, quantity, date } });

// Returns an array of { _id, userId, foodId (populated), quantity, date }
export const tracksByDate = async (userId, date) => {
  const data = await request(`/api/tracks/mytrack/${userId}/${toApiDate(date)}`);
  return Array.isArray(data) ? data : [];
};
