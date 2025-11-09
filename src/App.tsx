import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import GoalSelection from './components/GoalSelection';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard.tsx';
import ProtectedRoute from './components/ProtectedRoute';
import WorkoutTemplate from './pages/WorkoutTemplate';
import MealsPage from './pages/MealsPage';
import AnalyticsPage from './pages/AnalyticsPage'; 
import WorkoutPlanPage from './pages/WorkoutPlanPage';

function AppRoutes() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh', 
        background: '#1a1a1a', 
        color: 'white',
        fontSize: '24px'
      }}>
        Loading...
      </div>
    );
  }

  return (
    <Routes>
      {/* Goal Selection - Always accessible to non-logged-in users */}
      <Route 
        path="/" 
        element={currentUser ? <Navigate to="/dashboard" replace /> : <Navigate to="/auth" replace />} 
      />

      <Route 
        path="/auth" 
        element={currentUser ? <Navigate to="/dashboard" replace /> : <AuthPage />} 
      />

      <Route 
        path="/signup" 
        element={currentUser ? <Navigate to="/dashboard" replace /> : <GoalSelection />} 
      />

      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } 
      />

      <Route 
        path="/workout" 
        element={
          <ProtectedRoute>
            <WorkoutTemplate />
          </ProtectedRoute>
        } 
      />
<Route 
        path="/plan" 
        element={
        <ProtectedRoute>
          <WorkoutPlanPage />
        </ProtectedRoute>
        }
      />
<Route 
       path="/meals" 
       element={
          <ProtectedRoute>
             <MealsPage />
           </ProtectedRoute>
         } 
      />

      <Route 
        path="/analytics" 
        element={
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        } 
      />

      <Route path="*" element={<Navigate to="/" replace />} />
<Route 
       path="/meals" 
       element={
          <ProtectedRoute>
             <MealsPage />
           </ProtectedRoute>
         } 
      />

      <Route 
        path="/analytics" 
        element={
          <ProtectedRoute>
            <AnalyticsPage />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/plan" 
        element={
        <ProtectedRoute>
          <WorkoutPlanPage />
        </ProtectedRoute>
        }
      />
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