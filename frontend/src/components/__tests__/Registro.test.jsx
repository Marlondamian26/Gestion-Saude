import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { axiosPost, cargarUsuario, navigate } = vi.hoisted(() => ({
  axiosPost: vi.fn(),
  cargarUsuario: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock('../../services/auth', () => ({
  default: { post: axiosPost },
}));

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({ cargarUsuario }),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigate,
  };
});

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => ({
      aceptaTerminosPrefix: 'Acepto los',
      termsLink: 'Términos de Uso',
      and: 'y',
      privacyLink: 'Política de Privacidad',
      legalLinksAria: 'Enlaces legales',
      acceptTermsRequired: 'Debes aceptar los términos y la política de privacidad.',
      createAccount: 'Crear Cuenta',
      registering: 'Registrando...',
      firstName: 'Nombre',
      lastName: 'Apellido',
      username: 'Usuario',
      passwordLabel: 'Contraseña',
      registrationSuccess: 'Registro realizado con éxito',
      errorLoadingUser: 'No se pudo cargar el usuario',
      fixFormErrors: 'Corrige los errores del formulario',
      registroBack: 'Volver',
      registroGoHome: 'Ir al inicio',
    }[key] || key),
  }),
}));

import Registro from '../Registro';

const renderRegistro = (initialEntries) =>
  render(
    <MemoryRouter initialEntries={initialEntries || ['/registro']}>
      <Registro />
    </MemoryRouter>
  );

describe('Registro — aceptación legal', () => {
  beforeEach(() => {
    axiosPost.mockReset();
    cargarUsuario.mockReset().mockResolvedValue({});
    navigate.mockReset();
    localStorage.clear();
  });

  it('mantiene deshabilitado el registro hasta aceptar las políticas', async () => {
    const user = userEvent.setup();
    renderRegistro();
    const submit = screen.getByRole('button', { name: /Crear Cuenta/ });
    const checkbox = screen.getByRole('checkbox', { name: /Acepto los/ });

    expect(submit).toBeDisabled();
    await user.click(checkbox);
    expect(submit).toBeEnabled();
  });

  it('abre el modal de políticas al hacer clic en los enlaces legales', () => {
    renderRegistro();

    // Hacer clic en el texto de Términos de Uso abre el modal
    fireEvent.click(screen.getByText('Términos de Uso'));
    expect(screen.getByRole('button', { name: /Aceptar y continuar/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cancelar/ })).toBeInTheDocument();
  });

  it('envía acepta_terminos=true en el payload de registro', async () => {
    const user = userEvent.setup();
    axiosPost.mockResolvedValue({
      data: { access: 'access-token', refresh: 'refresh-token' },
    });
    const { container } = renderRegistro();
    fireEvent.change(container.querySelector('[name="first_name"]'), {
      target: { value: 'Ada' },
    });
    fireEvent.change(container.querySelector('[name="last_name"]'), {
      target: { value: 'Lovelace' },
    });
    fireEvent.change(container.querySelector('[name="username"]'), {
      target: { value: 'ada-lovelace' },
    });
    fireEvent.change(container.querySelector('[name="password"]'), {
      target: { value: 'StrongPass123!' },
    });
    await user.click(screen.getByRole('checkbox', { name: /Acepto los/ }));
    await user.click(screen.getByRole('button', { name: /Crear Cuenta/ }));

    await waitFor(() => expect(axiosPost).toHaveBeenCalled());
    expect(axiosPost.mock.calls[0][0]).toBe('registro/');
    expect(axiosPost.mock.calls[0][1]).toMatchObject({
      username: 'ada-lovelace',
      first_name: 'Ada',
      last_name: 'Lovelace',
      acepta_terminos: true,
    });
  });
});

describe('Registro — botón Volver / Ir al Home (Home → Registro)', () => {
  beforeEach(() => {
    axiosPost.mockReset();
    cargarUsuario.mockReset().mockResolvedValue({});
    navigate.mockReset();
    localStorage.clear();
  });

  it('renderiza el botón Ir al Home (registro-home-btn) al llegar directo a /registro', () => {
    renderRegistro();
    expect(screen.getByTestId('registro-home-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('registro-back-btn')).not.toBeInTheDocument();
  });

  it('renderiza el botón Volver (registro-back-btn) si se accedió desde la Home (state)', () => {
    renderRegistro([{ pathname: '/registro', state: { from: 'home' } }]);
    expect(screen.getByTestId('registro-back-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('registro-home-btn')).not.toBeInTheDocument();
    expect(screen.getByTestId('registro-back-btn')).toHaveAttribute('aria-label', 'Volver');
  });

  it('renderiza el botón Volver si se accedió desde la Home (?from=home)', () => {
    renderRegistro(['/registro?from=home']);
    expect(screen.getByTestId('registro-back-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('registro-home-btn')).not.toBeInTheDocument();
  });

  it('renderiza el botón Ir al Home (registro-home-btn) si NO se accedió desde la Home', () => {
    renderRegistro(['/registro']);
    expect(screen.getByTestId('registro-home-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('registro-back-btn')).not.toBeInTheDocument();
    expect(screen.getByTestId('registro-home-btn')).toHaveAttribute('aria-label', 'Ir al inicio');
  });

  it('el botón Volver navega a /bienvenida', () => {
    renderRegistro([{ pathname: '/registro', state: { from: 'home' } }]);
    fireEvent.click(screen.getByTestId('registro-back-btn'));
    expect(navigate).toHaveBeenCalledWith('/bienvenida');
  });

  it('el botón Ir al Home navega a /bienvenida', () => {
    renderRegistro(['/registro']);
    fireEvent.click(screen.getByTestId('registro-home-btn'));
    expect(navigate).toHaveBeenCalledWith('/bienvenida');
  });

  it('los botones Volver e Ir al Home son mutuamente excluyentes', () => {
    const { unmount } = renderRegistro([{ pathname: '/registro', state: { from: 'home' } }]);
    expect(screen.getByTestId('registro-back-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('registro-home-btn')).not.toBeInTheDocument();
    unmount();

    renderRegistro(['/registro']);
    expect(screen.getByTestId('registro-home-btn')).toBeInTheDocument();
    expect(screen.queryByTestId('registro-back-btn')).not.toBeInTheDocument();
  });
});

