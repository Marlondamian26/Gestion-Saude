import React, { useEffect, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useInView } from '../hooks/useInView';
import { API_URL, fetchWithRetry, getImageUrl, wakeUpBackend } from '../../utils/apiUtils';

const IN_VIEW_OPTIONS = { threshold: 0.1 };

function Galeria() {
  const { tPromo } = useLanguage();
  const [ref, isInView] = useInView(IN_VIEW_OPTIONS);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchGallery = async () => {
      try {
        await wakeUpBackend();
        const response = await fetchWithRetry(`${API_URL}/sitio-imagenes/?tipo=galeria&activo=true`, {
          headers: { Accept: 'application/json' },
        }, 2, 10000);
        if (!response.ok) return;

        const data = await response.json();
        const results = Array.isArray(data) ? data : data.results || [];
        const ordered = results
          .filter((image) => image.imagen)
          .sort((a, b) => (a.orden || 0) - (b.orden || 0));
        if (!cancelled) setImages(ordered);
      } catch {
        if (!cancelled) setImages([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchGallery();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading || images.length === 0) return null;

  return (
    <section
      ref={ref}
      id="galeria"
      className={`promo-galeria ${isInView ? 'animate-in' : ''}`}
      role="region"
      aria-labelledby="galeria-title"
    >
      <div className="promo-galeria-inner">
        <div className="promo-section-header">
          <span className="promo-section-label">{tPromo('galleryEyebrow')}</span>
          <h2 id="galeria-title" className="promo-section-title">{tPromo('galleryTitle')}</h2>
          <p className="promo-section-subtitle">{tPromo('gallerySubtitle')}</p>
        </div>

        <div className="promo-galeria-grid">
          {images.map((image, index) => (
            <figure
              key={image.id || index}
              className={`promo-galeria-item ${isInView ? 'animate-fade-up' : ''}`}
              style={{ animationDelay: `${Math.min(index * 80, 480)}ms` }}
            >
              <img
                src={getImageUrl(image.imagen)}
                alt={image.titulo || tPromo('galleryImageAlt')}
                loading="lazy"
                decoding="async"
              />
              {(image.titulo || image.descripcion) && (
                <figcaption>
                  {image.titulo && <strong>{image.titulo}</strong>}
                  {image.descripcion && <span>{image.descripcion}</span>}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Galeria;
