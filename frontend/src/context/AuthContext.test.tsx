import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from './AuthContext';
import { loginUser, registerUser } from '../api/authApi';

vi.mock('../api/authApi', () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
}));

function AuthControls() {
  const { user, login, register, logout } = useAuth();

  return (
    <div>
      <p>{user ? `${user.name}:${user.role}` : 'Signed out'}</p>
      <button onClick={() => void login('alice@example.com', 'Password123!')}>Login</button>
      <button
        onClick={() =>
          void register('Alice', 'alice@example.com', 'Password123!')
        }
      >
        Register
      </button>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

describe('AuthProvider', () => {
  it('stores the returned user and JWT on login, then clears both on logout', async () => {
    vi.mocked(loginUser).mockResolvedValue({
      user: { id: 'user-1', name: 'Alice', email: 'alice@example.com', role: 'USER' },
      token: 'signed-token',
    });

    render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    await screen.findByText('Alice:USER');
    expect(localStorage.getItem('event-booking-token')).toBe('signed-token');
    expect(JSON.parse(localStorage.getItem('event-booking-user') ?? 'null')).toMatchObject({
      id: 'user-1',
      role: 'USER',
    });

    fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    await waitFor(() => expect(screen.getByText('Signed out')).toBeInTheDocument());
    expect(localStorage.getItem('event-booking-token')).toBeNull();
    expect(localStorage.getItem('event-booking-user')).toBeNull();
  });

  it('registers a user and exposes the returned role to the app', async () => {
    vi.mocked(registerUser).mockResolvedValue({
      user: { id: 'admin-1', name: 'Alex Admin', email: 'admin@example.com', role: 'ADMIN' },
      token: 'admin-token',
    });

    render(
      <AuthProvider>
        <AuthControls />
      </AuthProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    await screen.findByText('Alex Admin:ADMIN');
    expect(localStorage.getItem('event-booking-token')).toBe('admin-token');
  });
});
