import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App, { AppRoutes } from './App';
import { AuthProvider } from './context/AuthContext';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  );
}

function setSession(role: 'USER' | 'ADMIN') {
  localStorage.setItem('event-booking-token', 'test-token');
  localStorage.setItem(
    'event-booking-user',
    JSON.stringify({
      id: `${role.toLowerCase()}-1`,
      name: role === 'ADMIN' ? 'Administrator' : 'Attendee',
      email: `${role.toLowerCase()}@example.com`,
      role,
    }),
  );
}

describe('AppRoutes', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects signed-out visitors from protected pages to login', async () => {
    renderAt('/events');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('shows admin navigation only to admins and restricts the admin page', async () => {
    setSession('USER');
    renderAt('/admin');

    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();
  });

  it('shows admin navigation to administrators', () => {
    setSession('ADMIN');
    renderAt('/events');

    expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
  });
});

describe('App', () => {
  it('provides authentication state when rendered as the application root', async () => {
    localStorage.clear();

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });
});
