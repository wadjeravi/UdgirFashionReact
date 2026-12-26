import axios from 'axios';
import { getApiBaseUrl } from '../config/env';

/** Shared axios instance. Use this instead of importing axios in screens. */
export const apiClient = axios.create({
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

// Resolved per request so that a missing URL fails the request, not app startup.
apiClient.interceptors.request.use(config => {
  config.baseURL = config.baseURL ?? getApiBaseUrl();
  return config;
});

/** Turns any error thrown by an API call into a message that can be shown to the user. */
export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return 'Something went wrong. Please try again.';
  }
  if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
    return 'The request timed out. Please try again.';
  }
  if (!error.response) {
    return 'Could not reach the server. Check your internet connection.';
  }
  // Spring returns `detail` (ProblemDetail) or `message` (default error body).
  const { detail, message } = error.response.data ?? {};
  return (
    detail || message || `Request failed (status ${error.response.status}).`
  );
}
