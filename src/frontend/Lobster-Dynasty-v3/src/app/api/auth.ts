import { ApiClient, ApiResponse } from './client';

export interface User {
  id: number;
  username: string;
  email: string;
  is_active: boolean;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  password: string;
}

export class AuthAPI {
  constructor(private client: ApiClient) {}

  async register(username: string, password: string): Promise<ApiResponse<User>> {
    const response = await this.client.post<User>('/auth/register', {
      username,
      password,
    });
    return response;
  }

  async login(username: string, password: string): Promise<ApiResponse<Token>> {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    const baseURL = this.client['baseURL'];
    const response = await fetch(`${baseURL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      let errorMessage = '登录失败';
      try {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorMessage;
      } catch {
        errorMessage = response.statusText || errorMessage;
      }
      return {
        data: null,
        error: {
          status: response.status,
          message: errorMessage,
        },
      };
    }

    const data: Token = await response.json();
    this.client.setToken(data.access_token);
    return { data, error: null };
  }

  async getCurrentUser(): Promise<ApiResponse<User>> {
    return this.client.get<User>('/auth/me');
  }

  logout(): void {
    this.client.setToken(null);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('auth:logout'));
    }
  }

  isAuthenticated(): boolean {
    return this.client.getToken() !== null;
  }
}

export const authAPI = new AuthAPI(new ApiClient());
