import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';

const { apiGet, logoutMock, navigateMock } = vi.hoisted(() => ({
  apiGet: vi.fn(),
  logoutMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('../../services/auth', () => ({ default: { get: apiGet } }));
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ logout: logoutMock }) }));
vi.mock('../../context/NotificacionesContext', () => ({ useNotificaciones: () => ({ noLeidas: 0 }) }));
vi.mock('../../context/LanguageContext', () => ({ useLanguage: () => ({ t: (key) => key }) }));
vi.mock('../../context/ThemeContext', () => ({ useTheme: () => ({ theme: 'light' }) }));
vi.mock('react-router-dom', () => ({ useNavigate: () => navigateMock }));
vi.mock('../ChatIA', () => ({ default: () => null }));
vi.mock('../ReminderCards', () => ({ default: () => null }));

import Dashboard from '../Dashboard';

describe('Dashboard logout', () => {
  beforeEach(() => {
    apiGet.mockImplementation((path) => {
      if (path === 'usuario-actual/') {
        return Promise.resolve({ data: { id: 1, username: 'patient', rol: 'patient' } });
      }
      return Promise.resolve({ data: [] });
    });
    logoutMock.mockReset().mockImplementation(() => {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user_role');
    });
    navigateMock.mockReset();
    localStorage.setItem('access_token', 'active-access-token');
    localStorage.setItem('refresh_token', 'active-refresh-token');
    localStorage.setItem('user_role', 'patient');
    sessionStorage.setItem('dismissedReminders', '[]');
  });

  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('clears the shared auth context before navigating to login', async () => {
    render(<Dashboard />);

    fireEvent.click(await screen.findByRole('button', { name: /logout/i }));

    expect(logoutMock).toHaveBeenCalledOnce();
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('refresh_token')).toBeNull();
    expect(localStorage.getItem('user_role')).toBeNull();
    expect(sessionStorage.getItem('dismissedReminders')).toBeNull();
    expect(navigateMock).toHaveBeenCalledWith('/login');
  });
});