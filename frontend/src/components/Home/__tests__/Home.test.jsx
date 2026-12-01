import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';

let currentUser = null;
const navigateMock = vi.fn();

vi.mock('../../services/auth', () => ({
  default: { login: vi.fn() }
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    user: currentUser,
    login: vi.fn(),
    cargarUsuario: vi.fn(),
    getToken: vi.fn()
  })
}));

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => {
      const map = {
        'home.pageTitle': 'Bem-vindo à Gestao-Saude',
        'home.logoAlt': 'Logotipo da plataforma Gestao-Saude',
        'home.nav.login': 'Aceder',
        'home.nav.register': 'Criar conta',
        'home.nav.promo': 'Site promocional',
        'home.skipLink': 'Saltar ao conteúdo',
        'changeLanguage': 'Mudar Idioma',
        'viewPromoSite': 'Ver sitio promocional',
        'loginBack': 'Voltar',
        'registroBack': 'Voltar',
        'legalLinksAria': 'Links legais',
        'termsLink': 'Termos de Uso',
        'privacyLink': 'Política de Privacidade'
      };
      return map[key] || key;
    }
  })
}));

vi.mock('../../../context/ThemeContext', () => ({
  useTheme: () => ({
    theme: 'light',
    toggleTheme: vi.fn(),
    setThemeAutomatic: vi.fn(),
    isAutomatic: false
  })
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock
  };
});

import Home from '../Home';

const renderHome = () =>
  render(
    <MemoryRouter initialEntries={['/bienvenida']}>
      <Home />
    </MemoryRouter>
  );

beforeEach(() => {
  navigateMock.mockClear();
  currentUser = null;
});

describe('Home — vista pública de presentación', () => {
  it('renderiza el contenedor home con data-testid="home-view"', () => {
    renderHome();
    expect(screen.getByTestId('home-view')).toBeInTheDocument();
  });

  it('si el usuario está autenticado, redirige a /dashboard', () => {
    currentUser = { id: 1, username: 'paciente', rol: 'patient' };
    renderHome();
    expect(navigateMock).toHaveBeenCalledWith('/dashboard', { replace: true });
  });

  it('no redirige si no hay sesión activa', () => {
    currentUser = null;
    renderHome();
    expect(navigateMock).not.toHaveBeenCalled();
  });

  it('el CTA "Acceder" navega a /login con state.from = home', () => {
    renderHome();
    const acceder = screen.getAllByRole('button', { name: /Aceder/ })[0];
    fireEvent.click(acceder);
    expect(navigateMock).toHaveBeenCalledWith('/login?from=home', {
      state: { from: 'home' }
    });
  });

  it('el CTA "Crear cuenta" navega a /registro con state.from = home', () => {
    renderHome();
    const crear = screen.getAllByRole('button', { name: /Criar conta/ })[0];
    fireEvent.click(crear);
    expect(navigateMock).toHaveBeenCalledWith('/registro?from=home', {
      state: { from: 'home' }
    });
  });

  it('renderiza los toggles de idioma, tema y promocional en el header', () => {
    renderHome();
    expect(
      screen.getByRole('button', { name: 'Mudar Idioma' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Cambiar a modo oscuro/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Ver sitio promocional/i })
    ).toBeInTheDocument();
  });

  it('renderiza el logo de la plataforma con alt traducido', () => {
    renderHome();
    expect(
      screen.getAllByAltText('Logotipo da plataforma Gestao-Saude')
    ).toHaveLength(2); // header + hero
  });
});
