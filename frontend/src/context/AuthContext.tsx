import { createContext, useContext, useState, type ReactNode } from 'react';
import { loginUser, registerUser } from '../api/authApi';
import { TOKEN_STORAGE_KEY } from '../api/httpClient';
import type { AuthResponse, User } from '../types/models';

const USER_STORAGE_KEY = 'event-booking-user';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login(email: string, password: string): Promise<void>;
  register(name: string, email: string, password: string): Promise<void>;
  logout(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;
  return (
    typeof user.id === 'string' &&
    typeof user.name === 'string' &&
    typeof user.email === 'string' &&
    (user.role === 'USER' || user.role === 'ADMIN')
  );
}

function getStoredUser(): User | null {
  const storedUser = localStorage.getItem(USER_STORAGE_KEY);
  if (!storedUser) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(storedUser);
    return isUser(value) ? value : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY) ? getStoredUser() : null,
  );

  function applyAuth(response: AuthResponse): void {
    localStorage.setItem(TOKEN_STORAGE_KEY, response.token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
    setUser(response.user);
  }

  async function login(email: string, password: string): Promise<void> {
    applyAuth(await loginUser(email, password));
  }

  async function register(name: string, email: string, password: string): Promise<void> {
    applyAuth(await registerUser(name, email, password));
  }

  function logout(): void {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: user !== null, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
