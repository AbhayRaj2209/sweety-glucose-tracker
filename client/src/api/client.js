import axios from 'axios';

/*
 * Axios instance for the Sweety API.
 * - The short-lived access token is kept in memory only (never localStorage).
 * - On a 401 the client silently calls /auth/refresh (httpOnly cookie) once and retries.
 *   Concurrent 401s share a single refresh request.
 */

let accessToken = null;
let refreshPromise = null;
let onSessionExpired = () => {};

export const setAccessToken = (token) => {
  accessToken = token;
};

export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  withCredentials: true,
  headers: { 'X-Timezone': timeZone },
});

http.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

export function refreshSession() {
  refreshPromise ??= axios
    .post(`${http.defaults.baseURL}/auth/refresh`, null, { withCredentials: true })
    .then(({ data }) => {
      setAccessToken(data.accessToken);
      return data;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

http.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.startsWith('/auth/');

    if (error.response?.status === 401 && original && !original._retried && !isAuthCall) {
      original._retried = true;
      try {
        await refreshSession();
        return http(original);
      } catch {
        setAccessToken(null);
        onSessionExpired();
      }
    }
    return Promise.reject(error);
  },
);

/** Pulls the API's { error: { message, fields } } shape out of an axios error. */
export function parseApiError(error) {
  const apiError = error?.response?.data?.error;
  if (apiError) return { message: apiError.message, fields: apiError.fields ?? {} };
  if (error?.request && !error.response) {
    return { message: 'Cannot reach the server. Check your connection and try again.', fields: {} };
  }
  return { message: 'Something went wrong. Please try again.', fields: {} };
}
