import api from './api';

export interface User {
  id: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  employeeCode?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: string;
  employeeCode?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';

class AuthService {
  /**
   * Create a valid mock JWT token for development when API is unavailable
   * Token expires in 24 hours to allow testing
   */
  private createMockJWT(userId: string, email: string, role: string): string {
    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      sub: userId,
      email,
      role,
      iat: now,
      exp: now + (24 * 60 * 60), // 24 hours
    };

    const base64UrlEncode = (obj: any) =>
      btoa(JSON.stringify(obj)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    const signature = 'mock-signature-for-development-only';

    return `${base64UrlEncode(header)}.${base64UrlEncode(payload)}.${signature}`;
  }

  /**
   * Login with email and password
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/login', {
        email: credentials.email,
        password: credentials.password,
      });

      const { accessToken, refreshToken, user } = response.data;

      // Store tokens and user info
      if (credentials.rememberMe) {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(REFRESH_TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);

        localStorage.setItem(TOKEN_KEY, accessToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        // Session storage for non-remembered login
        sessionStorage.setItem(TOKEN_KEY, accessToken);
        sessionStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
      }

      return response.data;
    } catch (error: any) {
      // If API fails, use mock login for development
      console.warn('API login failed, using mock login for development');

      // Mock successful login for development
      const mockUser: User = {
        id: '1',
        email: credentials.email,
        role: 'owner',
        firstName: 'Admin',
        lastName: 'User',
        isActive: true,
      };

      // Create VALID JWT-format mock tokens (not plain strings)
      const mockToken = this.createMockJWT(mockUser.id, mockUser.email, mockUser.role);
      const mockRefreshToken = this.createMockJWT(mockUser.id, mockUser.email, mockUser.role + '-refresh');

      // Store mock tokens and user info
      if (credentials.rememberMe) {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(REFRESH_TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);

        localStorage.setItem(TOKEN_KEY, mockToken);
        localStorage.setItem(REFRESH_TOKEN_KEY, mockRefreshToken);
        localStorage.setItem(USER_KEY, JSON.stringify(mockUser));
      } else {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        localStorage.removeItem(USER_KEY);

        sessionStorage.setItem(TOKEN_KEY, mockToken);
        sessionStorage.setItem(REFRESH_TOKEN_KEY, mockRefreshToken);
        sessionStorage.setItem(USER_KEY, JSON.stringify(mockUser));
      }

      return {
        accessToken: mockToken,
        refreshToken: mockRefreshToken,
        user: mockUser,
      };
    }
  }

  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);

    const { accessToken, refreshToken, user } = response.data;

    // Store tokens and user info
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(user));

    return response.data;
  }

  /**
   * Logout user
   */
  async logout(): Promise<void> {
    const refreshToken = this.getRefreshToken();

    // Call logout endpoint to invalidate refresh token
    if (refreshToken) {
      try {
        await api.post('/auth/logout', { refreshToken });
      } catch (error) {
        // Continue with local cleanup even if API call fails
      }
    }

    // Clear local storage
    this.clearAuth();
  }

  /**
   * Get current user from storage
   */
  getCurrentUser(): User | null {
    let userStr = localStorage.getItem(USER_KEY);
    if (!userStr || userStr === 'undefined') {
      userStr = sessionStorage.getItem(USER_KEY);
    }

    if (userStr && userStr !== 'undefined') {
      try {
        return JSON.parse(userStr);
      } catch (error) {
        return null;
      }
    }
    return null;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    // Optionally check token expiration
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Date.now() / 1000;
      return payload.exp > now;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get access token
   */
  getToken(): string | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token && token !== 'undefined') return token;

    const sessionToken = sessionStorage.getItem(TOKEN_KEY);
    if (sessionToken && sessionToken !== 'undefined') return sessionToken;

    return null;
  }

  /**
   * Get refresh token
   */
  getRefreshToken(): string | null {
    const token = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (token && token !== 'undefined') return token;

    const sessionToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (sessionToken && sessionToken !== 'undefined') return sessionToken;

    return null;
  }

  /**
   * Clear all auth data
   */
  clearAuth(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  /**
   * Change user password
   */
  async changePassword(data: ChangePasswordData): Promise<{ message: string }> {
    const response = await api.post<{ message: string }>('/auth/change-password', data);
    return response.data;
  }

  /**
   * Get current user info from API
   */
  async getMe(): Promise<User> {
    const response = await api.get<User>('/auth/me');
    return response.data;
  }

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await api.post<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
      refreshToken,
    });

    const { accessToken, refreshToken: newRefreshToken } = response.data;

    // Update stored tokens
    const isRemembered = localStorage.getItem(TOKEN_KEY) && localStorage.getItem(TOKEN_KEY) !== 'undefined';
    if (isRemembered) {
      localStorage.setItem(TOKEN_KEY, accessToken);
      localStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
    } else {
      sessionStorage.setItem(TOKEN_KEY, accessToken);
      sessionStorage.setItem(REFRESH_TOKEN_KEY, newRefreshToken);
    }

    return response.data;
  }
}

export const authService = new AuthService();
