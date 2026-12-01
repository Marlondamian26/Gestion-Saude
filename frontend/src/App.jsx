import React from 'react';
import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import './App.css';
import './styles/components-responsive.css';
import './components/Home/Home.css';

// Context — imports estáticos (pequeños, se usan en todas partes)
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificacionesProvider } from './context/NotificacionesContext';
import { LanguageProvider } from './context/LanguageContext';

// Services
import { setErrorHandler } from './services/errorHandler';

// Components — imports estáticos (landing + auth, primer render)
import ErrorBoundary from './components/ErrorBoundary';
import Login from './components/Login';
import Registro from './components/Registro';
import ForgotPasswordPage from './components/ForgotPasswordPage';
import ResetPasswordPage from './components/ResetPasswordPage';
import ScrollManager from './components/ScrollManager';

// [FASE 7 §7.2.2] Lazy-loaded route components (solo se descargan al navegar)
const Dashboard = lazy(() => import('./components/Dashboard'));
const Citas = lazy(() => import('./components/Citas'));
const Doctores = lazy(() => import('./components/Doctores'));
const Perfil = lazy(() => import('./components/Perfil'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const EnfermeriaDashboard = lazy(() => import('./components/EnfermeriaDashboard'));
const ChatIA = lazy(() => import('./components/chat/ChatIA'));
const Terminos = lazy(() => import('./components/legal/LegalPage'));
const Privacidad = lazy(() => import('./components/legal/LegalPage'));

// [Home pública] Vista de presentación antes del login (ruta pública, sin autenticación)
const Home = lazy(() => import('./components/Home/Home'));

// Theme/Language toggles — usados en header, import estáticos
import ThemeToggle from './components/ThemeToggle';
import LanguageToggle from './components/LanguageToggle';
import PromocionalToggle from './components/PromocionalToggle';
import Footer from './components/Footer';
import { APP_NAME } from './config/constants';

const styles = {
  appContainer: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: 'var(--app-viewport-min-height, 100vh)',
    width: '100%',
    maxWidth: '100%',
  },
  contentContainer: {
    flex: 1,
    width: '100%',
    maxWidth: '100%',
  },
  headerBar: {
    position: 'fixed',
    top: 'clamp(15px, 3vw, 20px)',
    right: 'clamp(15px, 3vw, 20px)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    gap: 'clamp(10px, 2vw, 15px)',
    alignItems: 'flex-end',
  },
};

function PageLoader() {
  return <div className="page-loader">Cargando...</div>;
}

// [FASE 9 §9.2] Bootstrap: redirige a /bienvenida (no autenticado) o /dashboard (sesión)
function Bootstrap() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return <Navigate to={user ? '/dashboard' : '/bienvenida'} replace />;
}

function HeaderBar() {
  return (
    <div style={styles.headerBar}>
      <PromocionalToggle />
      <ThemeToggle />
      <LanguageToggle />
    </div>
  );
}

function AppContent() {
  return (
    <div style={styles.appContainer}>
      <HeaderBar />

      <div style={styles.contentContainer}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Bootstrap />} />
            <Route path="/bienvenida" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/citas" element={<Citas />} />
            <Route path="/doctores" element={<Doctores />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/enfermeria" element={<EnfermeriaDashboard />} />
            <Route path="/chat" element={<ChatIA />} />
            <Route path="/terminos" element={<Terminos type="terminos" />} />
            <Route path="/privacidad" element={<Privacidad type="privacidad" />} />
            <Route path="*" element={<Navigate to="/bienvenida" replace />} />
          </Routes>
          <ScrollManager />
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}

function App() {
  // [FASE 4 §4.4.3] Configurar handler global de errores de API
  React.useEffect(() => {
    setErrorHandler((message, type) => {
      // En FASE 6 se integrará con toast/notification real
      console.error(`[API ${type}]`, message);
      // Notificación simple para usuarios
      if (typeof window !== 'undefined' && window.alert) {
        window.alert(message);
      }
    });
  }, []);

  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <NotificacionesProvider>
            <Router>
              <ErrorBoundary key="app">
                <AppContent />
              </ErrorBoundary>
            </Router>
          </NotificacionesProvider>
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export default App;
