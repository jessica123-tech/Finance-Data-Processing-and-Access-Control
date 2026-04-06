import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/AdminDashboard';
import AnalystDashboard from './pages/AnalystDashboard';
import ViewerDashboard from './pages/ViewerDashboard';
import Transactions from './pages/Transactions';
import Users from './pages/Users';
import AccountHolders from './pages/AccountHolders';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Support from './pages/Support';
import Analytics from './pages/Analytics';
import History from './pages/History';
import Settings from './pages/Settings';
import Landing from './pages/Landing';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const ViewerRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'Viewer') return <Navigate to="/dashboard" replace />;
  return children;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  if (user?.role !== 'Admin') return <Navigate to="/dashboard" replace />;
  return children;
};

/* Smart dashboard: resolves explicitly defined custom dashboards based on role */
const SmartDashboard = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'Admin') return <AdminDashboard />;
  if (user.role === 'Analyst') return <AnalystDashboard />;
  return <ViewerDashboard />;
};

const AnalystRoute = ({ children }) => {
  const { user } = useAuth();
  if (user?.role !== 'Admin' && user?.role !== 'Analyst') return <Navigate to="/dashboard" replace />;
  return children;
};

const App = () => (
  <AuthProvider>
    <Router>
      <Routes>
        {/* Public Landing Page */}
        <Route path="/" element={<Landing />} />

        {/* Auth Routes */}
        <Route path="/login"  element={<Login />}  />
        <Route path="/signup" element={<Signup />} />

        {/* Smart Dashboard (role-aware) */}
        <Route path="/dashboard"      element={<SmartDashboard />} />
        <Route path="/viewer-dashboard" element={<ViewerRoute><ViewerDashboard /></ViewerRoute>} />

        {/* Protected common pages */}
        <Route path="/profile"       element={<PrivateRoute><Profile /></PrivateRoute>} />
        <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
        <Route path="/support"       element={<PrivateRoute><Support /></PrivateRoute>} />
        <Route path="/analytics"     element={<PrivateRoute><Analytics /></PrivateRoute>} />
        <Route path="/history"       element={<PrivateRoute><History /></PrivateRoute>} />
        <Route path="/settings"      element={<PrivateRoute><Settings /></PrivateRoute>} />

        {/* Protected Transaction Management */}
        <Route path="/transactions"
          element={<PrivateRoute><Transactions /></PrivateRoute>}
        />

        {/* Admin only User Management */}
        <Route path="/users"
          element={<PrivateRoute><AdminRoute><Users /></AdminRoute></PrivateRoute>}
        />

        {/* Analyst + Admin: Account Holders management */}
        <Route path="/account-holders"
          element={<PrivateRoute><AnalystRoute><AccountHolders /></AnalystRoute></PrivateRoute>}
        />

        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  </AuthProvider>
);

export default App;
