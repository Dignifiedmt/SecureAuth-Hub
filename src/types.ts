// User & Auth Types
export interface User {
  _id: string;
  fullName: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

export interface DatabaseStatus {
  mode: 'mongodb' | 'embedded';
  connected: boolean;
  uriConfigured: boolean;
  userCount: number;
  errorMessage?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  error?: string;
  code?: string;
  data?: T;
  token?: string;
  user?: User;
}

export interface TokenInspection {
  header?: {
    alg: string;
    typ: string;
  };
  payload?: {
    userId: string;
    email: string;
    fullName: string;
    iat?: number;
    exp?: number;
  };
  valid: boolean;
  error?: string;
  expiresInSeconds?: number;
}
