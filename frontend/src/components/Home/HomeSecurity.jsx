import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useInView } from '../../hooks/useInView'
import { FaShieldAlt } from 'react-icons/fa'

function HomeSecurity() {
  const { t, translations } = useLanguage()
  const [securityInView, securityRef] = useInView({ once: true })

  const home = translations?.home || {}
  const security = home.security || {}
  const title = t('home.security.title') || 'Seguridad y privacidad'
  const bullets = Array.isArray(security.bullets) ? security.bullets : []

  return (
    <section className="home-security" aria-labelledby="home-security-title">
      <h2 id="home-security-title" className="home-security__title">{title}</h2>
      <div ref={securityRef} className={`home-security__card ${securityInView ? 'home-security__card--inview' : ''}`}>
        <div className="home-security__icon"><FaShieldAlt /></div>
        <ul className="home-security__bullets" role="list">
          {bullets.map((bullet, index) => (
            <li key={index} className="home-security__bullet">{bullet}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default HomeSecurity
