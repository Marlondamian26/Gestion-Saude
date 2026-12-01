import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useInView } from '../../hooks/useInView'
import { FaUserPlus, FaCalendarCheck, FaBell as FaBellIcon } from 'react-icons/fa'

const STEP_ICONS = {
  'Regístrese': <FaUserPlus />,
  'Registe-se': <FaUserPlus />,
  'Register': <FaUserPlus />,
  'Agende tu cita': <FaCalendarCheck />,
  'Agende sua consulta': <FaCalendarCheck />,
  'Schedule your appointment': <FaCalendarCheck />,
  'Recibe recordatorios': <FaBellIcon />,
  'Receba lembretes': <FaBellIcon />,
  'Receive reminders': <FaBellIcon />
}

function stepIcon(title) {
  return STEP_ICONS[title] || <FaCalendarCheck />
}

function StepCard({ step, number }) {
  const [inView, ref] = useInView({ once: true, threshold: 0.15 })
  return (
    <li className="home-how__step" role="listitem">
      <div ref={ref} className={`home-how__card ${inView ? 'home-how__card--inview' : ''}`}>
        <span className="home-how__number">{number}</span>
        <div className="home-how__icon">{stepIcon(step.title || '')}</div>
        <h3 className="home-how__step-title">{step.title || ''}</h3>
        <p className="home-how__step-desc">{step.description || ''}</p>
      </div>
    </li>
  )
}

function HomeHowItWorks() {
  const { t, translations } = useLanguage()

  const home = translations?.home || {}
  const how = home.how || {}
  const title = t('home.how.title') || 'Cómo funciona'
  const steps = Array.isArray(how.steps) ? how.steps : []

  return (
    <section className="home-how" aria-labelledby="home-how-title">
      <h2 id="home-how-title" className="home-how__title">{title}</h2>
      <ol className="home-how__steps">
        {steps.map((step, index) => (
          <StepCard key={index} step={step} number={index + 1} />
        ))}
      </ol>
    </section>
  )
}

export default HomeHowItWorks
