import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DatabaseProvider } from './context/DatabaseContext';

// Layouts & Pages
import { MainLayout } from './components/layout/MainLayout';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { DriverConsole } from './pages/employee/DriverConsole';
import { SearchTrips } from './pages/client/SearchTrips';
import { SeatMapInteractive } from './pages/client/SeatMapInteractive';
import { MyReservations } from './pages/client/MyReservations';
import { ClientNotifications } from './pages/client/ClientNotifications';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { userRole } = useAuth();

  if (!userRole) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(userRole)) {
    if (userRole === 'admin') return <Navigate to="/admin" replace />;
    if (userRole === 'employee') return <Navigate to="/employee" replace />;
    if (userRole === 'client') return <Navigate to="/client" replace />;
  }

  return children;
};

function AppContent() {
  const { userRole } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          userRole
            ? <Navigate to={userRole === 'admin' ? '/admin' : userRole === 'employee' ? '/employee' : '/client'} replace />
            : <LandingPage />
        }
      />

      <Route
        path="/login"
        element={
          userRole
            ? <Navigate to={userRole === 'admin' ? '/admin' : userRole === 'employee' ? '/employee' : '/client'} replace />
            : <Login />
        }
      />

      <Route element={<MainLayout />}>
        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Employee Routes */}
        <Route
          path="/employee"
          element={
            <ProtectedRoute allowedRoles={['employee']}>
              <DriverConsole />
            </ProtectedRoute>
          }
        />

        {/* Client Routes */}
        <Route
          path="/client"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <SearchTrips />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/book/:tripId"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <SeatMapInteractive />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/reservations"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <MyReservations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/notifications"
          element={
            <ProtectedRoute allowedRoles={['client']}>
              <ClientNotifications />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <DatabaseProvider>
        <Router>
          <AppContent />
        </Router>
      </DatabaseProvider>
    </AuthProvider>
  );
}

export default App;
