import { RequireAuth, RequireRoute } from '@/components/RouteGuard';
import { ToastProvider } from '@/components/Toast';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { KycPage } from '@/pages/KycPage';
import { LiveTripsPage } from '@/pages/LiveTripsPage';
import { LoginPage } from '@/pages/LoginPage';
import { PayoutsPage } from '@/pages/PayoutsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { RiderPerformancePage } from '@/pages/RiderPerformancePage';
import { RiderVerificationPage } from '@/pages/RiderVerificationPage';
import { RidersPage } from '@/pages/RidersPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { SosPage } from '@/pages/SosPage';
import { SubscriptionsPage } from '@/pages/SubscriptionsPage';
import { TrainingPage } from '@/pages/TrainingPage';
import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

const DevGalleryPage = import.meta.env.DEV
  ? lazy(() =>
      import('@/pages/DevGalleryPage').then((m) => ({
        default: m.DevGalleryPage,
      })),
    )
  : null;

export function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <RequireAuth>
                <RequireRoute routeKey="dashboard">
                  <DashboardPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/sos"
            element={
              <RequireAuth>
                <RequireRoute routeKey="sos">
                  <SosPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/live-trips"
            element={
              <RequireAuth>
                <RequireRoute routeKey="live-trips">
                  <LiveTripsPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/riders"
            element={
              <RequireAuth>
                <RequireRoute routeKey="riders">
                  <RidersPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/rider-verification"
            element={
              <RequireAuth>
                <RequireRoute routeKey="rider-verification">
                  <RiderVerificationPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/kyc"
            element={
              <RequireAuth>
                <RequireRoute routeKey="kyc">
                  <KycPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/rider-performance"
            element={
              <RequireAuth>
                <RequireRoute routeKey="rider-performance">
                  <RiderPerformancePage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/training"
            element={
              <RequireAuth>
                <RequireRoute routeKey="training">
                  <TrainingPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/payouts"
            element={
              <RequireAuth>
                <RequireRoute routeKey="payouts">
                  <PayoutsPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/subscriptions"
            element={
              <RequireAuth>
                <RequireRoute routeKey="subscriptions">
                  <SubscriptionsPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/reports"
            element={
              <RequireAuth>
                <RequireRoute routeKey="reports">
                  <ReportsPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/analytics"
            element={
              <RequireAuth>
                <RequireRoute routeKey="analytics">
                  <AnalyticsPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          <Route
            path="/settings"
            element={
              <RequireAuth>
                <RequireRoute routeKey="settings">
                  <SettingsPage />
                </RequireRoute>
              </RequireAuth>
            }
          />
          {import.meta.env.DEV && DevGalleryPage ? (
            <Route
              path="/dev/gallery"
              element={
                <RequireAuth>
                  <RequireRoute routeKey="gallery">
                    <Suspense fallback={null}>
                      <DevGalleryPage />
                    </Suspense>
                  </RequireRoute>
                </RequireAuth>
              }
            />
          ) : null}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
