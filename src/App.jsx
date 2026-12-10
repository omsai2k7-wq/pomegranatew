import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { LoadingState } from './components/EmptyState.jsx';
import { PublicLayout } from './layouts/PublicLayout.jsx';
import { ROLES } from './utils/constants.js';

// Public Pages
import { HomePage } from './pages/HomePage.jsx';
import { AboutPage } from './pages/AboutPage.jsx';
import { HowItWorksPage } from './pages/HowItWorksPage.jsx';
import { FindDonorsPage } from './pages/FindDonorsPage.jsx';
import { BloodGroupsPage } from './pages/BloodGroupsPage.jsx';
import { BloodBanksPage } from './pages/BloodBanksPage.jsx';
import { HospitalsPage } from './pages/HospitalsPage.jsx';
import { EmergencyAssistancePage } from './pages/EmergencyAssistancePage.jsx';
import { RareNetworkPage } from './pages/RareNetworkPage.jsx';
import { AwarenessPage } from './pages/AwarenessPage.jsx';
import { FaqsPage } from './pages/FaqsPage.jsx';
import { ContactPage } from './pages/ContactPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage.jsx';
import { TermsPage } from './pages/TermsPage.jsx';
import { NotFoundPage } from './pages/NotFoundPage.jsx';

// Lazy-loaded Role Dashboards (keeps initial load fast)
const DonorDashboard = lazy(() =>
  import('./dashboards/DonorDashboard.jsx').then((m) => ({ default: m.DonorDashboard }))
);
const PatientDashboard = lazy(() =>
  import('./dashboards/PatientDashboard.jsx').then((m) => ({ default: m.PatientDashboard }))
);
const BloodBankDashboard = lazy(() =>
  import('./dashboards/BloodBankDashboard.jsx').then((m) => ({ default: m.BloodBankDashboard }))
);
const HospitalDashboard = lazy(() =>
  import('./dashboards/HospitalDashboard.jsx').then((m) => ({ default: m.HospitalDashboard }))
);
const VolunteerDashboard = lazy(() =>
  import('./dashboards/VolunteerDashboard.jsx').then((m) => ({ default: m.VolunteerDashboard }))
);
const AdminDashboard = lazy(() =>
  import('./dashboards/AdminDashboard.jsx').then((m) => ({ default: m.AdminDashboard }))
);

export function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <BrowserRouter>
          <Suspense fallback={<LoadingState label="Loading Pomegranate view…" />}>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/find-donors" element={<FindDonorsPage />} />
                <Route path="/blood-groups" element={<BloodGroupsPage />} />
                <Route path="/blood-banks" element={<BloodBanksPage />} />
                <Route path="/hospitals" element={<HospitalsPage />} />
                <Route path="/emergency-assistance" element={<EmergencyAssistancePage />} />
                <Route path="/rare-network" element={<RareNetworkPage />} />
                <Route path="/awareness" element={<AwarenessPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Protected Role Dashboards */}
              <Route
                path="/dashboard/donor"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.DONOR]}>
                    <DonorDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/patient"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.PATIENT]}>
                    <PatientDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/blood-bank"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.BLOOD_BANK]}>
                    <BloodBankDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/hospital"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.HOSPITAL]}>
                    <HospitalDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/volunteer"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.VOLUNTEER]}>
                    <VolunteerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/admin"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Suspense>
          <ToastContainer />
        </BrowserRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}

export default App;
