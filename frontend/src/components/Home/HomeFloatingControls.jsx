import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import LanguageToggle from '../LanguageToggle'
import ThemeToggle from '../ThemeToggle'
import PromocionalToggle from '../PromocionalToggle'

function HomeFloatingControls() {
  const { t } = useLanguage()
  return (
    <div
      className="home-floating-controls"
      data-testid="home-floating-controls"
      role="region"
      aria-label={t('home.floatingControlsAria')}
    >
      <LanguageToggle />
      <ThemeToggle />
      <PromocionalToggle />
    </div>
  )
}

export default HomeFloatingControls
