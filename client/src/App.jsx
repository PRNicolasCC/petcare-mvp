import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppShell from './components/AppShell.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import OwnerDashboardPage from './pages/OwnerDashboardPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import ProviderDetailPage from './pages/ProviderDetailPage.jsx';
import BookingPage from './pages/BookingPage.jsx';
import BookingsPage from './pages/BookingsPage.jsx';
import PetsPage from './pages/PetsPage.jsx';
import ProviderRequestsPage from './pages/ProviderRequestsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />

            <Route element={<ProtectedRoute role="owner" />}>
              <Route element={<AppShell />}>
                <Route path="/panel" element={<OwnerDashboardPage />} />
                <Route path="/buscar" element={<SearchPage />} />
                <Route path="/proveedor/:id" element={<ProviderDetailPage />} />
                <Route path="/reservar/:providerId/:serviceId" element={<BookingPage />} />
                <Route path="/reservas" element={<BookingsPage />} />
                <Route path="/mascotas" element={<PetsPage />} />
              </Route>
            </Route>

            <Route element={<ProtectedRoute role="provider" />}>
              <Route element={<AppShell />}>
                <Route path="/proveedor/solicitudes" element={<ProviderRequestsPage />} />
              </Route>
            </Route>

            <Route path="/" element={<Navigate to="/panel" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
