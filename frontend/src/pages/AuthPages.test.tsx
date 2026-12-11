import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { loginUser, registerUser } from '../api/authApi';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';

vi.mock('../api/authApi', () => ({
  loginUser: vi.fn(),
  registerUser: vi.fn(),
}));

describe('authentication pages', () => {
  it('logs in and navigates to the events dashboard', async () => {
    vi.mocked(loginUser).mockResolvedValue({
      user: { id: 'user-1', name: 'Alice', email: 'alice@example.com', role: 'USER' },
      token: 'login-token',
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/events" element={<p>Events dashboard</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'alice@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Password123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    expect(await screen.findByText('Events dashboard')).toBeInTheDocument();
    expect(localStorage.getItem('event-booking-token')).toBe('login-token');
  });

  it('registers a new account and shows service validation errors', async () => {
    vi.mocked(registerUser)
      .mockRejectedValueOnce(new Error('Email already registered'))
      .mockResolvedValueOnce({
        user: { id: 'user-2', name: 'Bob', email: 'bob@example.com', role: 'USER' },
        token: 'register-token',
      });

    render(
      <MemoryRouter initialEntries={['/register']}>
        <AuthProvider>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/events" element={<p>Events dashboard</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Bob' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bob@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Password123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Email already registered');

    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await waitFor(() => expect(registerUser).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('Events dashboard')).toBeInTheDocument();
  });
});
