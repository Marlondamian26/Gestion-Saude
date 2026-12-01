import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'
import { useInView } from '../../hooks/useInView'

// TODO(logo): confirmar extensión real (.jpg vs .jpn)
import logoPlatform from '../../assets/logo-platform.jpn.png'

function HomeHero() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [heroRef] = useInView({ once: true })

  const goLogin = () => {
    navigate('/login?from=home', { state: { from: 'home' } })
  }
  const goRegistro = () => {
    navigate('/registro?from=home', { state: { from: 'home' } })
  }

  const ctaLabel = t('home.hero.ctaPrimary') || 'Acceder'
  const ctaSecLabel = t('home.hero.ctaSecondary') || 'Crear cuenta'

  return (
    <section className={`home-hero ${heroRef ? 'home-hero--inview' : ''}`} aria-labelledby="home-hero-title">
      <div className="home-hero__content">
        <div className="home-hero__logo">
          {/* TODO(logo): confirmar extensión real (.jpg vs .jpn) */}
          <img
            src={logoPlatform}
            alt={t('home.logoAlt')}
            className="home-hero__logo-img"
            width="220"
            height="220"
            loading="eager"
            decoding="async"
          />
        </div>

        <h1 id="home-hero-title" className="home-hero__title">
          {t('home.hero.title') || 'Gestión de salud para todo tu equipo'}
        </h1>
        <p className="home-hero__subtitle">
          {t('home.hero.subtitle') || 'Plataforma para agendar citas, gestionar equipos y acompañar pacientes.'}
        </p>

        <div className="home-hero__ctas">
          <button className="home-hero__btn home-hero__btn--primary" onClick={goLogin} aria-label={ctaLabel}>
            {ctaLabel}
          </button>
          <button className="home-hero__btn home-hero__btn--secondary" onClick={goRegistro} aria-label={ctaSecLabel}>
            {ctaSecLabel}
          </button>
        </div>
      </div>
    </section>
  )
}

export default HomeHero
