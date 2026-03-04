import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import i18n from './config/i18n';
import { LanguageProvider } from './contexts/LanguageProvider.jsx';
import LoginPage from './pages/Login';
import PrivateRoute from './components/PrivateRoute';
import LayoutWithSidebar from './components/LayoutWithSidebar';
import { ToastContainer } from "react-toastify";
import SettingsPage from './pages/SettingsPage';
import HomePage from './pages/HomePage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import UnauthorizedPage from "./pages/UnauthorizedPage";
import RoleRoute from './components/RoleRoute.jsx';
import userData from './config/UserData.js';
import EquipmentsPage from './pages/EquipmentsPage.jsx';
import CleanEquipmentsPage from './pages/CleanEquipmentsPage.jsx';
import CartRequestsPage from './pages/CartRequestsPage.jsx';
import CartPreparationPage from './pages/CartPreparationPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import LineReceptionPage from './pages/LineReceptionPage.jsx';



export default function App() {
  const [token, setToken] = useState(localStorage.getItem('access') || '');

  const handleLogin = (newToken) => {
    localStorage.setItem('access', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('access');
    setToken('');
  };

  const role = userData?.user?.roles?.[0]?.name;

  const defaultPrivateRoute = role === "user" ? "/ligne" : "/home";
  const defaultRoute = token ? defaultPrivateRoute : "/login";

  return (
    <>
      <ToastContainer />
      <I18nextProvider i18n={i18n}>
        <LanguageProvider>
          <Routes>

            {/* ROUTE LOGIN */}
            <Route
              path="/login"
              element={
                token ? <Navigate to="/home" replace /> : <LoginPage onLogin={handleLogin} />
              }
            />

            {/* ROUTES PRIVÉES */}
            <Route
              element={
                <PrivateRoute token={token}>
                  <LayoutWithSidebar onLogout={handleLogout} />
                </PrivateRoute>
              }
            >
              <Route 
                path="/home"
                element={
                  <RoleRoute role={role} allowedRoles={['admin']}>
                    <HomePage />
                  </RoleRoute>
                }
              />

              <Route
                path="/ligne"
                element={
                  <RoleRoute role={role} allowedRoles={['user','admin']}>
                    <LineReceptionPage />
                  </RoleRoute>
                }
              />
              <Route
                path="/equipements"
                element={
                  <RoleRoute role={role} allowedRoles={['admin']}>
                    <EquipmentsPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/nettoyage"
                element={
                  <RoleRoute role={role} allowedRoles={[ 'admin']}>
                    <CleanEquipmentsPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/chariots"
                element={
                  <RoleRoute role={role} allowedRoles={[ 'admin']}>
                    <CartRequestsPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/chariots/:requestId"
                element={
                  <RoleRoute role={role} allowedRoles={['admin']}>
                    <CartPreparationPage />
                  </RoleRoute>
                }
              />

              <Route
                path="/report/:requestId"
                element={
                  <RoleRoute role={role} allowedRoles={['admin']}>
                    <ReportPage />
                  </RoleRoute>
                }
              />
              <Route 
                path="/settings"
                element={
                  <RoleRoute role={role} allowedRoles={['admin']}>
                    <SettingsPage />
                  </RoleRoute>
                }
              />
            </Route>

            {/* RESET PASSWORD */}
            <Route path="/reset-password/:uidb64/:token" element={<ResetPasswordPage />} />

            {/* REDIRECTION PAR DÉFAUT */}
            <Route path="/" element={<Navigate to={defaultRoute} replace />} />

            {/* 404 */}
            <Route path="*" element={<NotFoundPage />} />

            <Route path="/unauthorized" element={<UnauthorizedPage />} />

          </Routes>
        </LanguageProvider>
      </I18nextProvider>
    </>
  );
}
