import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AuthState, Notification, DatabaseStatus } from '../types';

interface AuthContextType extends AuthState {
  login: (token: string, user: User) => void;
  logout: () => void;
  register: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
  notifications: Notification[];
  addNotification: (type: 'success' | 'error' | 'info', title: string, message: string) => void;
  dismissNotification: (id: string) => void;
  dbStatus: DatabaseStatus | null;
  refreshDbStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'secureauth_token';
const USER_KEY = 'secureauth_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem(TOKEN_KEY) || null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [dbStatus, setDbStatus] = useState<DatabaseStatus | null>(null);

  const addNotification = useCallback(
    (type: 'success' | 'error' | 'info', title: string, message: string) => {
      const id = 'notif_' + Math.random().toString(36).substring(2, 9);
      setNotifications((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 5000);
    },
    []
  );

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const refreshDbStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      if (res.ok) {
        const data = await res.json();
        if (data.database) {
          setDbStatus(data.database);
        }
      }
    } catch {
      // Ignore network errors on initial status check
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    addNotification('info', 'Logged Out', 'You have been safely logged out.');
  }, [addNotification]);

  const login = useCallback((newToken: string, newUser: User) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const refreshProfile = useCallback(async () => {
    const currentToken = localStorage.getItem(TOKEN_KEY);
    if (!currentToken) {
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/profile', {
        headers: {
          Authorization: `Bearer ${currentToken}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        }
      } else if (res.status === 401) {
        // Token invalid or expired
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken(null);
        setUser(null);
      }
    } catch (err) {
      console.error('Error refreshing profile:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
    refreshDbStatus();
  }, [refreshProfile, refreshDbStatus]);

  const register = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ fullName, email, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        login(data.token, data.user);
        refreshDbStatus();
        addNotification(
          'success',
          'Registration Successful',
          `Welcome to SecureAuth Hub, ${data.user.fullName}!`
        );
        return { success: true };
      } else {
        const errorMessage = data.error || 'Registration failed';
        addNotification('error', 'Registration Failed', errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (err: any) {
      const msg = 'Network error. Please try again.';
      addNotification('error', 'Network Error', msg);
      return { success: false, error: msg };
    }
  };

  const loginWithCredentials = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        login(data.token, data.user);
        refreshDbStatus();
        addNotification(
          'success',
          'Login Successful',
          `Welcome back, ${data.user.fullName}!`
        );
        return { success: true };
      } else {
        const errorMessage = data.error || 'Invalid credentials';
        addNotification('error', 'Login Failed', errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (err: any) {
      const msg = 'Network error. Please try again.';
      addNotification('error', 'Network Error', msg);
      return { success: false, error: msg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isLoading,
        login,
        logout,
        register,
        loginWithCredentials,
        refreshProfile,
        notifications,
        addNotification,
        dismissNotification,
        dbStatus,
        refreshDbStatus,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
