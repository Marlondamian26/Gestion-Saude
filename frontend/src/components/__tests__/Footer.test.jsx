import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '../../context/ThemeContext';
import { LanguageProvider } from '../../context/LanguageContext';

import Footer from '../Footer';

const renderFooter = () =>
  render(
    <MemoryRouter initialEntries={['/bienvenida']}>
      <LanguageProvider>
        <ThemeProvider>
          <Footer />
        </ThemeProvider>
      </LanguageProvider>
    </MemoryRouter>
  );

describe('Footer — botón promo al sitio promocional', () => {
  it('renderiza el enlace footer__promo-link', () => {
    renderFooter();
    expect(screen.getByTestId('footer-promo-link')).toBeInTheDocument();
  });

  it('apunta al sitio promocional (PROMO_URL)', () => {
    renderFooter();
    const link = screen.getByTestId('footer-promo-link');
    expect(link).toHaveAttribute('href', 'https://gestion-saude-promo.onrender.com');
  });

  it('tiene target="_blank" y rel="noopener noreferrer"', () => {
    renderFooter();
    const link = screen.getByTestId('footer-promo-link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('muestra el texto traducido real, no la clave footer.promo', () => {
    renderFooter();
    expect(screen.getByText('Conheça nossa clínica')).toBeInTheDocument();
    expect(screen.queryByText('footer.promo')).not.toBeInTheDocument();
  });
});
