import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { APP_NAME, PROMO_URL, TERMS_URL, PRIVACY_URL } from '../../config/constants'

function HomeFooter() {
  const { t, translations } = useLanguage()
  const home = translations?.home || {}
  const footer = home.footer || {}
  const currentYear = new Date().getFullYear()

  return (
    <footer className="home-footer" aria-label={t('home.footerAria') || 'Pie de página de la plataforma'}>
      <div className="home-footer__content">
        <nav className="home-footer__legal" aria-label={t('legalLinksAria') || 'Enlaces legales'}>
          <a
            className="home-footer__legal-link"
            href={TERMS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {footer.legalTerms || t('termsLink') || 'Términos'}
          </a>
          <span aria-hidden="true"> · </span>
          <a
            className="home-footer__legal-link"
            href={PRIVACY_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {footer.legalPrivacy || t('privacyLink') || 'Privacidad'}
          </a>
        </nav>

        <a
          className="home-footer__promo"
          href={PROMO_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={footer.promo || t('home.nav.promo') || 'Sitio promocional'}
        >
          {footer.promo || t('home.nav.promo') || 'Sitio promocional'}
        </a>

        <p className="home-footer__copyright">
          © {currentYear} {APP_NAME}
        </p>
      </div>
    </footer>
  )
}

export default HomeFooter
