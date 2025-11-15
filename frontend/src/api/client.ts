import { Mutex } from 'async-mutex';
import type {
    LoginRequest,
    AuthResponse,
    Round,
    TapResponse, User,
} from '../types/api';

const getApiBaseUrl = (): string => {
  const envUrl = import.meta.env.VITE_APP_API || import.meta.env.VITE_API_URL;
  if (envUrl) {
    return envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl;
  }
  return 'http://localhost:3000';
};

const API_BASE_URL = getApiBaseUrl();

class ApiClient {
  private mutex = new Mutex();

  private getAuthToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  private async refreshToken(): Promise<AuthResponse | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json() as AuthResponse;
        if (data.accessToken) {
          localStorage.setItem('accessToken', data.accessToken);
        }
        return data;
      }
      return null;
    } catch (error) {
      console.error('Ошибка при обновлении токена:', error);
      return null;
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    skipReauth = false,
  ): Promise<T> {
    await this.mutex.waitForUnlock();

    const token = this.getAuthToken();

    let headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
        headers = {
            ...headers,
            'Authorization': `Bearer ${token}`,
        }
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });

    if (response.status === 401 && !skipReauth) {
      if (endpoint.includes('/login')) {
        const error = await response.json().catch(() => ({ message: 'Неверный пароль' }));
        throw new Error(error.message || 'Неверный пароль');
      }

      if (!this.mutex.isLocked()) {
        const release = await this.mutex.acquire();

        try {
          const refreshResult = await this.refreshToken();

          if (refreshResult) {
            return this.request<T>(endpoint, options, true);
          } else {
            this.logout();
            window.location.href = '/login';
            throw new Error('Unauthorized');
          }
        } finally {
          release();
        }
      } else {
        await this.mutex.waitForUnlock();
        return this.request<T>(endpoint, options, true);
      }
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await this.request<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (response.accessToken) {
        localStorage.setItem('accessToken', response.accessToken);
      }
      return response;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Ошибка при входе в систему');
    }
  }

  async logout(): Promise<void> {
    try {
      await this.request('/api/auth/logout', {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Ошибка при выходе:', error);
    } finally {
      localStorage.removeItem('accessToken');
    }
  }

  async getRounds(): Promise<Round[]> {
    return this.request<Round[]>('/api/rounds');
  }

  async getRound(id: string): Promise<Round> {
    return this.request<Round>(`/api/rounds/${id}`);
  }

  async createRound(): Promise<Round> {
    return this.request<Round>('/api/rounds', {
      method: 'POST',
      body: JSON.stringify({}),
    });
  }

  async tap(roundId: string): Promise<TapResponse> {
    return this.request<TapResponse>(`/api/rounds/${roundId}/tap`, {
      method: 'POST',
    });
  }

  async getMe(): Promise<User> {
    return this.request<User>('/api/auth/me');
  }
}

export const apiClient = new ApiClient();

