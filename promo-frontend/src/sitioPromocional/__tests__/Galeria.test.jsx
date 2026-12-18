import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';
import Galeria from '../components/Galeria';

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ tPromo: (key) => ({
    galleryEyebrow: 'Nuestro espacio',
    galleryTitle: 'Un vistazo a la clínica',
    gallerySubtitle: 'Conoce la clínica',
    galleryImageAlt: 'Imagen de la clínica',
  }[key] || key) }),
}));

vi.mock('../hooks/useInView', () => ({
  useInView: () => [() => {}, true],
}));

vi.mock('../../utils/apiUtils', () => ({
  API_URL: 'https://api.example.test/api',
  fetchWithRetry: (...args) => globalThis.fetch(...args),
  getImageUrl: (path) => path,
  wakeUpBackend: vi.fn(),
}));

describe('Galeria', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('muestra las imágenes activas recibidas desde la API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [
        { id: 1, titulo: 'Sala de consulta', imagen: 'https://cdn.example.test/sala.webp', orden: 2 },
        { id: 2, titulo: '', imagen: 'https://cdn.example.test/recepcion.webp', orden: 1 },
      ] }),
    }));

    render(<Galeria />);

    expect(await screen.findByRole('heading', { name: 'Un vistazo a la clínica' })).toBeInTheDocument();
    expect(screen.getByAltText('Sala de consulta')).toHaveAttribute('src', 'https://cdn.example.test/sala.webp');
    expect(screen.getByAltText('Imagen de la clínica')).toHaveAttribute('src', 'https://cdn.example.test/recepcion.webp');
    expect(globalThis.fetch).toHaveBeenCalledWith(
      'https://api.example.test/api/sitio-imagenes/?tipo=galeria&activo=true',
      { headers: { Accept: 'application/json' } },
      2,
      10000,
    );
  });

  it('no muestra la sección cuando la galería está vacía', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [] }),
    }));

    const { container } = render(<Galeria />);
    await waitFor(() => expect(container.querySelector('.promo-galeria')).not.toBeInTheDocument());
  });
});