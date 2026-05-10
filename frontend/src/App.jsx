import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import AppLayout from '@/components/layout/AppLayout';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Dashboard from '@/pages/Dashboard';
import GroupsList from '@/pages/GroupsList';
import CreateGroup from '@/pages/CreateGroup';
import GroupDetails from '@/pages/GroupDetails';
import JoinGroup from '@/pages/JoinGroup';
import Payments from '@/pages/Payments';
import TrustScore from '@/pages/TrustScore';
import Notifications from '@/pages/Notifications';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-text-muted">Loading...</p>
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
      <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="groups/list" element={<GroupsList />} />
        <Route path="groups/create" element={<CreateGroup />} />
        <Route path="groups/:id" element={<GroupDetails />} />
        <Route path="groups/join" element={<JoinGroup />} />
        <Route path="payments" element={<Payments />} />
        <Route path="trust-score" element={<TrustScore />} />
        <Route path="notifications" element={<Notifications />} />
        <Route path="settings" element={<div className="card-static p-8 text-center"><h2 className="text-xl font-bold text-text-primary mb-2">Settings</h2><p className="text-text-muted">Settings page coming soon</p></div>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
