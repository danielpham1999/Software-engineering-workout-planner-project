import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import WorkoutTemplate from './pages/WorkoutTemplate';

function AppRoutes() {
  const { currentUser, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />
      {/* Redirect to auth if not logged in, dashboard if logged in */}
      <Route path="/" element={currentUser ? <Navigate to="/dashboard" /> : <Navigate to="/auth" />} />
      {/*new workout button in dashboard into workout template*/}
      <Route path="/workout" element={<WorkoutTemplate />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;