// App.tsx - FIXED (remove Provider from here)
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline'; 
import LoginPage from './pages/loginPages/Login';
import SignupPage from './pages/Signup';
import { UserDashboard } from './pages/userPages/UserDashboard';
import { EditProfilePage } from './pages/userPages/EditProfilePage';
import { PharmacyDashboard } from './pages/pharmacyPages/PharmacyDashboard';
import { PharmaciesPage } from './pages/userPages/PharmaciesPage';
import { EditPharmacyProfilePage } from './pages/pharmacyPages/EditPharmacyProfilePage';
import { AvailableMedicationsPage } from './pages/userPages/AvailableMedicationsPage';
import { DonationRequestsPage } from './pages/pharmacyPages/DonationRequestsPage';
import { ReceivedMedicationsPage } from './pages/pharmacyPages/ReceivedMedicationsPage';
import { AcceptedDonationsPage } from './pages/userPages/AcceptedDonationsPage';
import { AddMedicationPage } from './pages/userPages/AddMedicationPage';
import { AddPharmacyMedicationPage } from './pages/pharmacyPages/AddPharmacyMedicationPage';
import ForgotPasswordRequest from './pages/loginPages/ForgotPasswordRequest';
import ForgotPasswordVerify from './pages/loginPages/ForgotPasswordVerify';
import AdminDashboard from './pages/adminPages/AdminDashboard';
import AdminUsersPage from './pages/adminPages/AdminUserPage';
import ProtectedRoute from './components/loginComponents/ProtectedRoute';
import AdminPharmaciesPage from './pages/adminPages/AdminPharmaciesPage';
import AdminMedicationsPage from './pages/adminPages/AdminMedicationsPage';
import { AnalyticsAdmin } from './pages/adminPages/AdminAnalyticsPage';
import SystemSettingsAdmin from './pages/adminPages/AdminSettingsPage';


const AppRoutes = () => {

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordRequest />} />
      <Route path="/forgot-password/verify" element={<ForgotPasswordVerify />} />

      <Route path="/signup" element={<SignupPage />} />

      {/* Protected Routes */}
      <Route path="/userdashboard" element={
        <ProtectedRoute allowedRoles={['user']}>
          <UserDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/pharmacydashboard" element={
        <ProtectedRoute allowedRoles={['pharmacy']}>
          <PharmacyDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/admin/dashboard" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminUsersPage />
        </ProtectedRoute>
      } />

      <Route path="/admin/pharmacies" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminPharmaciesPage />
        </ProtectedRoute>
      } />

       <Route path="/admin/medications" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminMedicationsPage />
        </ProtectedRoute>
      } />

      <Route path="/admin/analyticsdonations" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AnalyticsAdmin />
        </ProtectedRoute>
      } />

      <Route path="/admin/settings" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <SystemSettingsAdmin />
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute allowedRoles={['user']}>
          <EditProfilePage />
        </ProtectedRoute>
      } />

      <Route path="/addmedication" element={
        <ProtectedRoute allowedRoles={['user']}>
          <AddMedicationPage />
        </ProtectedRoute>
      } />

      <Route path="/pharmacies" element={
        <ProtectedRoute allowedRoles={['user']}>
          <PharmaciesPage />
        </ProtectedRoute>
      } />
      
      <Route path="/availablemedications" element={
        <ProtectedRoute allowedRoles={['user']}>
          <AvailableMedicationsPage />
        </ProtectedRoute>
      } />

      <Route path="/accepteddonations" element={
        <ProtectedRoute allowedRoles={['user']}>
          <AcceptedDonationsPage />
        </ProtectedRoute>
      } />

      <Route path="/pharmacy/profile" element={
        <ProtectedRoute allowedRoles={['pharmacy']}>
          <EditPharmacyProfilePage />
        </ProtectedRoute>
      } />

      <Route path="/pharmacy/addmedication" element={
        <ProtectedRoute allowedRoles={['pharmacy']}>
          <AddPharmacyMedicationPage />
        </ProtectedRoute>
      } />

      <Route path="/pharmacy/donationrequests" element={
        <ProtectedRoute allowedRoles={['pharmacy']}>
          <DonationRequestsPage />
        </ProtectedRoute>
      } />

      <Route path="/receivedmedications" element={
        <ProtectedRoute allowedRoles={['pharmacy']}>
          <ReceivedMedicationsPage />
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

function App() {
  const theme = createTheme({ typography: { fontFamily: 'system-ui, -apple-system, sans-serif' } });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppRoutes />
      </Router>
    </ThemeProvider>
  );
}

export default App;

