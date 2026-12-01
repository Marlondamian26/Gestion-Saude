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
        'home.skipLink': 'Saltar ao conteúdo',
        'home.hero.title': 'Gestão médica digital para a sua clínica',
        'home.hero.subtitle': 'Agende consultas, organize a equipe.',
        'home.hero.ctaPrimary': 'Entrar na plataforma',
        'home.hero.ctaSecondary': 'Criar conta',
        'footer.promo': 'Conheça nossa clínica',
        'privacyLink': 'Política de Privacidade',
        'termsLink': 'Termos de Uso',
        'legalLinksAria': 'Links legais',
        'changeLanguage': 'Mudar Idioma',
        'loginBack': 'Voltar',
        'registroBack': 'Voltar'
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
    fireEvent.click(screen.getByRole('button', { name: /Entrar na plataforma/ }));
    expect(navigateMock).toHaveBeenCalledWith('/login?from=home', {
      state: { from: 'home' }
    });
  });

  it('el CTA "Crear cuenta" navega a /registro con state.from = home', () => {
    renderHome();
    fireEvent.click(screen.getByRole('button', { name: /Criar conta/ }));
    expect(navigateMock).toHaveBeenCalledWith('/registro?from=home', {
      state: { from: 'home' }
    });
  });

  it('renderiza el footer general de la plataforma (Footer), no un footer propio de la Home', () => {
    renderHome();
    expect(screen.getByText('Conheça nossa clínica')).toBeInTheDocument();
    expect(document.querySelector('.home-footer')).toBeNull();
  });

  it('no renderiza el footer específico de la Home (.home-footer)', () => {
    renderHome();
    expect(document.querySelector('.home-footer')).toBeNull();
    expect(document.querySelector('.home-footer__promo')).toBeNull();
  });

  it('renderiza el logo del hero con alt traducido y dimensiones 280x280', () => {
    renderHome();
    const img = screen.getByAltText('Logotipo da plataforma Gestao-Saude');
    expect(img).toBeInTheDocument();
    expect(img).toHaveAttribute('width', '280');
    expect(img).toHaveAttribute('height', '280');
  });

  it('renderiza el h1 del hero con el título traducido real, no la clave', () => {
    renderHome();
    expect(screen.getByText('Gestão médica digital para a sua clínica')).toBeInTheDocument();
    expect(screen.queryByText('home.hero.title')).not.toBeInTheDocument();
  });
});
