import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'

import HomeHeader from './HomeHeader'
import HomeHero from './HomeHero'
import HomeFeatures from './HomeFeatures'
import HomeRoles from './HomeRoles'
import HomeHowItWorks from './HomeHowItWorks'
import HomeSecurity from './HomeSecurity'
import HomeFooter from './HomeFooter'

// TODO(logo): confirmar extensión real (.jpg vs .jpn)
import logoPlatform from '../../assets/logo-platform.jpn.png'

export const HOME_PATH = '/bienvenida'

function Home() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  // Usuario autenticado no ve la Home pública: redirige al dashboard
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true })
    }
  }, [user, navigate])

  useEffect(() => {
    const previousTitle = document.title
    document.title = t('home.pageTitle')
    return () => {
      document.title = previousTitle
    }
  }, [t])

  return (
    <main className="home" data-testid="home-view" id="home-main">
      <a href="#home-main" className="skip-link">
        {t('home.skipLink') || 'Saltar al contenido'}
      </a>
      <HomeHeader logoPlatform={logoPlatform} />
      <HomeHero logoPlatform={logoPlatform} />
      <HomeFeatures />
      <HomeRoles />
      <HomeHowItWorks />
      <HomeSecurity />
      <HomeFooter />
    </main>
  )
}

export default Home
