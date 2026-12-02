import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({
    t: (key) => {
      const map = {
        'home.logoAlt': 'Logotipo da plataforma Gestao-Saude',
        'home.hero.title': 'Gestão médica digital para a sua clínica',
        'home.hero.subtitle': 'Agende consultas, organize a equipe.',
        'home.hero.ctaPrimary': 'Entrar na plataforma',
        'home.hero.ctaSecondary': 'Criar conta'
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

vi.mock('../../../hooks/useInView', () => ({
  useInView: () => [true, vi.fn()]
}));

import HomeHero from '../HomeHero';

const renderHero = () =>
  render(
    <MemoryRouter initialEntries={['/bienvenida']}>
      <HomeHero />
    </MemoryRouter>
  );

describe('HomeHero', () => {
  it('renderiza el h1 con el título traducido real, no la clave', () => {
    renderHero();
    expect(screen.getByText('Gestão médica digital para a sua clínica')).toBeInTheDocument();
  });

  it('renderiza los CTAs con texto traducido real', () => {
    renderHero();
    expect(screen.getByRole('button', { name: /Entrar na plataforma/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Criar conta/ })).toBeInTheDocument();
  });

  it('renderiza el logo del hero con alt traducido y dimensiones 300x300', () => {
    renderHero();
    const img = screen.getByAltText('Logotipo da plataforma Gestao-Saude');
    expect(img).toHaveAttribute('width', '300');
    expect(img).toHaveAttribute('height', '300');
    expect(img).toHaveAttribute('loading', 'eager');
    expect(img).toHaveAttribute('decoding', 'async');
  });
});
