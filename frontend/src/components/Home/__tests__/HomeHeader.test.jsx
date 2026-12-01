import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';

const navigateMock = vi.fn();

vi.mock('../../services/auth', () => ({
  default: { login: vi.fn() }
}));

vi.mock('../../../context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    login: vi.fn(),
    cargarUsuario: vi.fn(),
    getToken: vi.fn()
  })
}));

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => {
      const map = {
        'home.logoAlt': 'Logotipo da plataforma Gestao-Saude',
        'home.nav.login': 'Aceder',
        'home.nav.register': 'Criar conta',
        'home.nav.promo': 'Site promocional',
        'changeLanguage': 'Mudar Idioma',
        'viewPromoSite': 'Ver sitio promocional'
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

import HomeHeader from '../HomeHeader';

const renderHeader = () =>
  render(
    <MemoryRouter initialEntries={['/bienvenida']}>
      <HomeHeader logoPlatform="/fake/logo.png" />
    </MemoryRouter>
  );

beforeEach(() => {
  navigateMock.mockClear();
});

describe('HomeHeader', () => {
  it('renderiza el logo, los tres toggles y los dos CTA', () => {
    renderHeader();

    expect(screen.getByAltText('Logotipo da plataforma Gestao-Saude')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mudar Idioma' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cambiar a modo oscuro/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver sitio promocional/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Aceder/ })).toHaveLength(1);
    expect(screen.getAllByRole('button', { name: /Criar conta/ })).toHaveLength(1);
  });

  it('mantiene el orden: toggles antes de los CTA', () => {
    renderHeader();
    const header = screen.getByRole('banner');
    const buttons = within(header).getAllByRole('button');
    const nombres = buttons.map((b) => b.getAttribute('aria-label') || b.textContent);

    // El idioma, tema y promo aparecen antes que los CTA de acceso/registro
    const promoIdx = nombres.findIndex((n) => /Ver sitio promocional/i.test(n || ''));
    const accederIdx = nombres.findIndex((n) => /Aceder/.test(n || ''));
    expect(promoIdx).toBeGreaterThanOrEqual(0);
    expect(accederIdx).toBeGreaterThan(promoIdx);
  });

  it('el CTA "Acceder" navega a /login con state.from = home', () => {
    renderHeader();
    fireEvent.click(screen.getByRole('button', { name: /Aceder/ }));
    expect(navigateMock).toHaveBeenCalledWith('/login?from=home', {
      state: { from: 'home' }
    });
  });

  it('el CTA "Crear cuenta" navega a /registro con state.from = home', () => {
    renderHeader();
    fireEvent.click(screen.getByRole('button', { name: /Criar conta/ }));
    expect(navigateMock).toHaveBeenCalledWith('/registro?from=home', {
      state: { from: 'home' }
    });
  });

  it('el botón del sitio promocional es distinto del botón Volver', () => {
    renderHeader();
    expect(screen.queryByRole('button', { name: /Voltar/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver sitio promocional/i })).toBeInTheDocument();
  });
});
