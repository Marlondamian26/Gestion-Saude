import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => {
      const map = {
        'home.floatingControlsAria': 'Controles da plataforma',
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

import HomeFloatingControls from '../HomeFloatingControls';

const renderControls = () =>
  render(
    <MemoryRouter initialEntries={['/bienvenida']}>
      <HomeFloatingControls />
    </MemoryRouter>
  );

describe('HomeFloatingControls', () => {
  it('renderiza los tres toggles existentes (idioma, tema, promo)', () => {
    renderControls();
    expect(screen.getByTestId('home-floating-controls')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mudar Idioma' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cambiar a modo oscuro/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver sitio promocional/i })).toBeInTheDocument();
  });

  it('tiene la clase contenedora home-floating-controls (posicionamiento fijo en CSS)', () => {
    renderControls();
    const container = screen.getByTestId('home-floating-controls');
    expect(container.className).toContain('home-floating-controls');
  });
});
