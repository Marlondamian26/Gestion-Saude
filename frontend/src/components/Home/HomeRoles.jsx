import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useInView } from '../../hooks/useInView'
import { FaUser, FaUserMd, FaUserNurse, FaUserTie } from 'react-icons/fa'

const ROLE_ICONS = {
  Paciente: <FaUser />,
  Médico: <FaUserMd />,
  Medico: <FaUserMd />,
  Doctor: <FaUserMd />,
  Enfermeiro: <FaUserNurse />,
  Enfermero: <FaUserNurse />,
  Enfermera: <FaUserNurse />,
  Administrador: <FaUserTie />,
  Administrator: <FaUserTie />,
  Admin: <FaUserTie />
}

function roleIcon(title) {
  return ROLE_ICONS[title] || <FaUser />
}

function RoleCard({ item }) {
  const [inView, ref] = useInView({ once: true, threshold: 0.15 })
  return (
    <li className="home-roles__item" role="listitem">
      <article ref={ref} className={`home-roles__card ${inView ? 'home-roles__card--inview' : ''}`}>
        <div className="home-roles__icon">{roleIcon(item.title || '')}</div>
        <h3 className="home-roles__card-title">{item.title || ''}</h3>
        <ul className="home-roles__bullets" role="list">
          {(Array.isArray(item.bullets) ? item.bullets : []).map((bullet, bIndex) => (
            <li key={bIndex} className="home-roles__bullet">{bullet}</li>
          ))}
        </ul>
      </article>
    </li>
  )
}

function HomeRoles() {
  const { t, translations } = useLanguage()

  const home = translations?.home || {}
  const roles = home.roles || {}
  const title = t('home.roles.title') || 'Quatro papéis, uma plataforma'
  const items = Array.isArray(roles.items) ? roles.items : []

  return (
    <section className="home-roles" aria-labelledby="home-roles-title">
      <h2 id="home-roles-title" className="home-roles__title">{title}</h2>
      <ul className="home-roles__list" role="list">
        {items.map((item, index) => (
          <RoleCard key={index} item={item} />
        ))}
      </ul>
    </section>
  )
}

export default HomeRoles
