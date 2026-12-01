import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useInView } from '../../hooks/useInView'
import {
  FaCalendar,
  FaUserShield,
  FaBell,
  FaComments,
  FaGlobe,
  FaMoon
} from 'react-icons/fa'

const ICONS = {
  'Agendamiento de citas': <FaCalendar />,
  'Agendamento de consultas': <FaCalendar />,
  'Papeles y permisos': <FaUserShield />,
  'Papéis e permissões': <FaUserShield />,
  'Roles and permissions': <FaUserShield />,
  'Notificaciones en tiempo real': <FaBell />,
  'Notificações em tempo real': <FaBell />,
  'Real-time notifications': <FaBell />,
  'Asistente de citas': <FaComments />,
  'Assistente de consultas': <FaComments />,
  'Appointment assistant': <FaComments />,
  'Multi-idioma': <FaGlobe />,
  'Multi-language': <FaGlobe />,
  'Temas claro, escuro y automático': <FaMoon />,
  'Temas claro, escuro e automático': <FaMoon />,
  'Light, dark and automatic themes': <FaMoon />
}

function featureIcon(title) {
  return ICONS[title] || <FaCalendar />
}

function FeatureCard({ item }) {
  const [inView, ref] = useInView({ once: true, threshold: 0.15 })
  return (
    <li className="home-features__item" role="listitem">
      <article ref={ref} className={`home-features__card ${inView ? 'home-features__card--inview' : ''}`}>
        <div className="home-features__icon">{featureIcon(item.title || '')}</div>
        <h3 className="home-features__card-title">{item.title || ''}</h3>
        <p className="home-features__card-desc">{item.description || ''}</p>
      </article>
    </li>
  )
}

function HomeFeatures() {
  const { t, translations } = useLanguage()

  const home = translations?.home || {}
  const features = home.features || {}
  const title = t('home.features.title') || 'Plataforma completa de gestión médica'
  const items = Array.isArray(features.items) ? features.items : []

  return (
    <section className="home-features" aria-labelledby="home-features-title">
      <h2 id="home-features-title" className="home-features__title">{title}</h2>
      <ul className="home-features__list" role="list">
        {items.map((item, index) => (
          <FeatureCard key={index} item={item} />
        ))}
      </ul>
    </section>
  )
}

export default HomeFeatures
