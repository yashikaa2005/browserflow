import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProviders } from './AppProviders';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PublicRoute } from './routes/PublicRoute';
import { MainLayout } from './layouts/MainLayout';
import { NotFound } from './pages/NotFound';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ROUTES } from './constants/routes';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Landing } from './pages/Landing';
import { JourneyDetail } from './pages/JourneyDetail';
import { Settings } from './pages/Settings';

const App = () => (
  <ErrorBoundary>
    <AppProviders>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicRoute />}>
            <Route path={ROUTES.PUBLIC.LANDING} element={<Landing />} />
            <Route path={ROUTES.PUBLIC.LOGIN} element={<Login />} />
            <Route path={ROUTES.PUBLIC.REGISTER} element={<Register />} />
          </Route>

          {/* Protected routes */}
          <Route path={ROUTES.PROTECTED.ROOT} element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route index element={<Navigate to={ROUTES.PROTECTED.DASHBOARD} replace />} />
              <Route path={ROUTES.PROTECTED.DASHBOARD} element={<Dashboard />} />
              <Route path={ROUTES.PROTECTED.JOURNEY_DETAIL} element={<JourneyDetail />} />
              <Route path={ROUTES.PROTECTED.SETTINGS} element={<Settings />} />
            </Route>
          </Route>

          {/* 404 fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AppProviders>
  </ErrorBoundary>
);

// We need Navigate for the index redirect
import { Navigate } from 'react-router-dom';

export default App;
