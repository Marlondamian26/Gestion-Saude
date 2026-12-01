import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'
import LanguageToggle from '../LanguageToggle'
import ThemeToggle from '../ThemeToggle'
import PromocionalToggle from '../PromocionalToggle'

function HomeHeader({ logoPlatform }) {
  const { t } = useLanguage()
  const navigate = useNavigate()

  const goLogin = () => {
    navigate('/login?from=home', { state: { from: 'home' } })
  }
  const goRegistro = () => {
    navigate('/registro?from=home', { state: { from: 'home' } })
  }

  return (
    <header className="home-header" role="banner" aria-label={t('home.headerAria') || 'Cabecera de la plataforma'}>
      <div className="home-header__brand">
        {/* TODO(logo): confirmar extensión real (.jpg vs .jpn) */}
        <img
          src={logoPlatform}
          alt={t('home.logoAlt')}
          className="home-header__logo"
          width="40"
          height="40"
          loading="eager"
        />
        <span className="home-header__brand-text sr-only">Gestao-Saude</span>
      </div>

      <div className="home-header__toggles">
        <LanguageToggle />
        <ThemeToggle />
        <PromocionalToggle />
      </div>

      <nav className="home-header__ctas" aria-label={t('home.navAria') || 'Navegación de acceso'}>
        <button
          className="home-header__btn home-header__btn--secondary"
          onClick={goLogin}
          aria-label={t('home.nav.login') || 'Acceder'}
        >
          {t('home.nav.login') || 'Acceder'}
        </button>
        <button
          className="home-header__btn home-header__btn--primary"
          onClick={goRegistro}
          aria-label={t('home.nav.register') || 'Crear cuenta'}
        >
          {t('home.nav.register') || 'Crear cuenta'}
        </button>
      </nav>
    </header>
  )
}

export default HomeHeader
