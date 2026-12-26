import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { LocationProvider } from './context/LocationContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { LocationModal } from './components/LocationModal';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomeDashboard } from './pages/HomeDashboard';
import { CategoriesPage } from './pages/CategoriesPage';
import { TechniciansPage } from './pages/TechniciansPage';
import { TechnicianDetailPage } from './pages/TechnicianDetailPage';
import { BookingPage } from './pages/BookingPage';
import { PaymentPage } from './pages/PaymentPage';
import { BookingsPage } from './pages/BookingsPage';
import { BookingDetailPage } from './pages/BookingDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { StaticInfoPage } from './pages/StaticInfoPage';
import { TechRegisterPage } from './pages/tech/TechRegisterPage';
import { TechDashboardPage } from './pages/tech/TechDashboardPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <LocationProvider>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-[#0D0D0D] text-white">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/login" element={<LoginPage mode="customer" />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/home" element={<HomeDashboard />} />
                  <Route path="/categories" element={<CategoriesPage />} />
                  <Route path="/technicians" element={<TechniciansPage />} />
                  <Route path="/technicians/:id" element={<TechnicianDetailPage />} />

                  {/* Info Pages */}
                  <Route path="/about" element={<StaticInfoPage type="about" />} />
                  <Route path="/contact" element={<StaticInfoPage type="contact" />} />
                  <Route path="/terms" element={<StaticInfoPage type="terms" />} />
                  <Route path="/privacy" element={<StaticInfoPage type="privacy" />} />

                  {/* Customer Protected */}
                  <Route
                    path="/book"
                    element={
                      <ProtectedRoute>
                        <BookingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/payment/:bookingId"
                    element={
                      <ProtectedRoute>
                        <PaymentPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bookings"
                    element={
                      <ProtectedRoute>
                        <BookingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bookings/:id"
                    element={
                      <ProtectedRoute>
                        <BookingDetailPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Technician Portal */}
                  <Route path="/technician/login" element={<LoginPage mode="technician" />} />
                  <Route path="/technician/register" element={<TechRegisterPage />} />
                  <Route
                    path="/technician/dashboard"
                    element={
                      <ProtectedRoute roles={['TECHNICIAN']}>
                        <TechDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin Dashboard */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute roles={['ADMIN']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <MobileBottomNav />
              <LocationModal />
            </div>
          </LocationProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

