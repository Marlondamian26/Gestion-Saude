import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const { login } = vi.hoisted(() => ({
  login: vi.fn()
}));
const navigateMock = vi.fn();

vi.mock('../../services/auth', () => ({
  default: { login }
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ login })
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock
  };
});

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => {
      const map = {
        username: 'Usuario',
        password: 'Contraseña',
        usernameOrEmail: 'Usuario o correo',
        enterPassword: 'Contraseña',
        invalidCredentials: 'Credenciales invalidas',
        login: 'Iniciar sesion',
        loggingIn: 'Ingresando...',
        forgotPassword: '¿Olvidaste tu contraseña?',
        registerHere: 'Regístrate',
        noAccount: '¿No tienes cuenta?',
        termsLink: 'Terminos',
        privacyLink: 'Privacidad',
        legalLinksAria: 'Enlaces legales',
        appSlogan: 'Gestion-Saude',
        loginLogoAlt: 'Logotipo Gestao-Saude',
        loginBack: 'Volver',
        loginGoHome: 'Ir al inicio'
      };
      return map[key] || key;
    }
  })
}));

import Login from '../Login';

const renderLogin = (initialEntries) =>
  render(
    <MemoryRouter initialEntries={initialEntries || ['/login']}>
      <Login />
    </MemoryRouter>
  );

describe('Login — regresión accesibilidad y inputs (P0/P1)', () => {
  beforeEach(() => {
    login.mockReset();
    navigateMock.mockClear();
    localStorage.clear();
  });

  it('renderiza input de usuario con tipo texto y autocomplete username', () => {
    renderLogin();
    const input = screen.getByPlaceholderText(/Usuario o correo/);
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('autocomplete', 'username');
  });

  it('renderiza input de contraseña con tipo password y autocomplete current-password', () => {
    renderLogin();
    const input = screen.getByPlaceholderText(/Contraseña/);
    expect(input).toHaveAttribute('type', 'password');
    expect(input).toHaveAttribute('autocomplete', 'current-password');
  });

  it('mantiene ambos inputs de autenticacion en 16px para evitar auto-zoom movil', () => {
    renderLogin();
    expect(screen.getByPlaceholderText(/Usuario o correo/).style.fontSize).toBe('16px');
    expect(screen.getByPlaceholderText(/Contraseña/).style.fontSize).toBe('16px');
  });

  it('muestra etiquetas visibles para los inputs', () => {
    const { container } = renderLogin();
    const labels = Array.from(container.querySelectorAll('label')).map(
      (l) => (l.textContent || '').trim()
    );
    expect(labels).toContain('Usuario');
    expect(labels).toContain('Contraseña');
    expect(screen.getByLabelText('Usuario')).toHaveAttribute('id', 'login-username');
    expect(screen.getByLabelText('Contraseña')).toHaveAttribute('id', 'login-password');
  });

  it('limpia el mensaje de error al cambiar un input', async () => {
    login.mockRejectedValue({ response: { status: 401 } });
    renderLogin();
    const username = screen.getByPlaceholderText(/Usuario o correo/);
    const password = screen.getByPlaceholderText(/Contraseña/);
    fireEvent.change(username, { target: { value: 'usuario' } });
    fireEvent.change(password, { target: { value: 'pass' } });
    fireEvent.click(screen.getByRole('button', { name: /Iniciar sesion/ }));
    await waitFor(() =>
      expect(screen.getByText(/credenciales/i)).toBeInTheDocument()
    );
    fireEvent.change(username, { target: { value: 'usuario2' } });
    expect(screen.queryByText(/credenciales/i)).not.toBeInTheDocument();
  });
});

describe('Login — botón Volver / Ir al Home (Home → Login)', () => {
  beforeEach(() => {
    navigateMock.mockClear();
    localStorage.clear();
  });

  it('renderiza el botón Ir al Home (login-home-btn) al llegar directo a /login', () => {
    renderLogin(['/login']);
    expect(screen.getByTestId('login-home-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('login-back-btn')).not.toBeInTheDocument();
    expect(screen.getByTestId('login-home-btn')).toHaveAttribute('aria-label', 'Ir al inicio');
  });

  it('renderiza el botón Volver (login-back-btn) si se accedió desde la Home (state)', () => {
    renderLogin([{ pathname: '/login', state: { from: 'home' } }]);
    expect(screen.getByTestId('login-back-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('login-home-btn')).not.toBeInTheDocument();
    expect(screen.getByTestId('login-back-btn')).toHaveAttribute('aria-label', 'Volver');
  });

  it('renderiza el botón Volver si se accedió desde la Home (?from=home)', () => {
    renderLogin(['/login?from=home']);
    expect(screen.getByTestId('login-back-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('login-home-btn')).not.toBeInTheDocument();
  });

  it('el botón Volver navega a /bienvenida', () => {
    renderLogin([{ pathname: '/login', state: { from: 'home' } }]);
    fireEvent.click(screen.getByTestId('login-back-btn'));
    expect(navigateMock).toHaveBeenCalledWith('/bienvenida');
  });

  it('el botón Ir al Home navega a /bienvenida', () => {
    renderLogin(['/login']);
    fireEvent.click(screen.getByTestId('login-home-btn'));
    expect(navigateMock).toHaveBeenCalledWith('/bienvenida');
  });

  it('los botones Volver e Ir al Home son mutuamente excluyentes', () => {
    const { unmount } = renderLogin([{ pathname: '/login', state: { from: 'home' } }]);
    expect(screen.getByTestId('login-back-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('login-home-btn')).not.toBeInTheDocument();
    unmount();

    renderLogin(['/login']);
    expect(screen.getByTestId('login-home-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('login-back-btn')).not.toBeInTheDocument();
  });

  it('renderiza el logo-platform con alt traducido y dimensione 200x200, sin <h1> hardcodeado', () => {
    renderLogin();
    const img = screen.getByAltText('Logotipo Gestao-Saude');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('width', '200');
    expect(img).toHaveAttribute('height', '200');
    expect(img.getAttribute('src')).toContain('logo-platform');
    expect(img.getAttribute('src')).not.toContain('logo2-platform');
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
    expect(screen.queryByText('Gestao-Saude')).not.toBeInTheDocument();
  });
});
