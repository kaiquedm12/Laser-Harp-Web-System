import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

let accessToken: string | null = null;
let refreshToken: string | null = null;

export function setTokens(tokens: { accessToken: string; refreshToken: string }) {
  accessToken = tokens.accessToken;
  refreshToken = tokens.refreshToken;
}

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
}

const api = axios.create({
  baseURL: apiBaseUrl,
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      refreshToken
    ) {
      originalRequest._retry = true;
      try {
        const response = await axios.post(`${apiBaseUrl}/auth/refresh`, {
          refreshToken,
        });

        accessToken = response.data.accessToken;
        refreshToken = response.data.refreshToken;

        if (typeof window !== 'undefined') {
          localStorage.setItem(
            'laser-harp-auth',
            JSON.stringify({
              user: response.data.user,
              accessToken,
              refreshToken,
              isAuthenticated: true,
            }),
          );
        }

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch {
        clearTokens();
      }
    }

    return Promise.reject(error);
  },
);

export default api;
