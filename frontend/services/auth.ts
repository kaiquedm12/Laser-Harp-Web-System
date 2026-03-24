import api from './api';

export interface AuthResponse {
  user: {
    id: string;
    email: string;
  };
  accessToken: string;
  refreshToken: string;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
}

export async function register(email: string, password: string): Promise<AuthResponse> {
  const response = await api.post('/auth/register', { email, password });
  return response.data;
}
