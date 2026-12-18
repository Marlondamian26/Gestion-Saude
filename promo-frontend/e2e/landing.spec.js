import { test, expect } from '@playwright/test';

test.describe('Landing — FASE 10 §10.9', () => {
  test('carga todas las secciones principales', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?lang=es&theme=light', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    await expect(page.locator('#inicio')).toBeVisible();
    await expect(page.locator('#servicios')).toBeVisible();
    await expect(page.locator('#sobre-nosotros')).toBeVisible();
    await expect(page.locator('#testimonios')).toBeVisible();
    await expect(page.locator('#contacto')).toBeVisible();
  });

  test('muestra las imágenes de galería y adapta la cuadrícula a móvil', async ({ page }) => {
    await page.route('**/health/', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'ok' }),
    }));
    await page.route('**/api/sitio-imagenes/**', (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/carousel/')) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
      }
      if (url.pathname.endsWith('/hero/')) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          count: 2,
          results: [
            { id: 1, titulo: 'Sala de consulta', imagen: 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=', orden: 0 },
            { id: 2, titulo: 'Recepção', imagen: 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=', orden: 1 },
          ],
        }),
      });
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?lang=es&theme=light', { waitUntil: 'networkidle' });

    const gallery = page.locator('#galeria');
    await expect(gallery).toBeVisible();
    await expect(gallery.locator('.promo-galeria-item')).toHaveCount(2);
    await expect(gallery.getByRole('heading', { name: 'Un vistazo a la clínica' })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const columnCount = await gallery.locator('.promo-galeria-grid').evaluate((grid) => (
      getComputedStyle(grid).gridTemplateColumns.split(' ').length
    ));
    expect(columnCount).toBe(2);
  });

  test('muestra navbar con enlaces y toggles', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?lang=es&theme=light', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const navbar = page.locator('.promo-navbar');
    await expect(navbar).toBeVisible();

    await expect(page.getByRole('link', { name: /Inicio/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Servicios/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Sobre Nosotros/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Testimonios/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Contacto/i }).first()).toBeVisible();

    await expect(page.getByRole('button', { name: /Modo automático|Cambiar a modo/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Cambiar idioma|Idioma/i })).toBeVisible();
  });

  test('aplica data-theme al contenedor principal', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/?lang=es&theme=dark', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);

    const main = page.locator('.sitio-promocional');
    await expect(main).toHaveAttribute('data-theme', 'dark');
  });
});
