import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './context/AuthContext';
import GoalSelection from './components/GoalSelection';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import WorkoutTemplate from './pages/WorkoutTemplate';
import MealsPage from './pages/MealsPage';
import AnalyticsPage from './pages/AnalyticsPage'; 
import WorkoutPlanPage from './pages/WorkoutPlanPage';
import OnboardingFlow from './components/OnboardingFlow';
import { useState, useEffect } from 'react';
import { hasCompletedOnboarding } from './firebase/UserService';
import { PlanProvider } from "./context/PlanContext";

function AppRoutes() {
  const { currentUser, loading } = useAuth();
  const location = useLocation();
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  useEffect(() => {
    const checkOnboarding = async () => {
      if (currentUser) {
        const completed = await hasCompletedOnboarding(currentUser.uid);
        setNeedsOnboarding(!completed);
      } else {
        setNeedsOnboarding(false);
      }
      setCheckingOnboarding(false);
    };

    if (!loading) {
      checkOnboarding();
    }
  }, [currentUser, loading, location.pathname]); // Re-check when route changes


  if (loading || checkingOnboarding) {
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
    <PlanProvider>
      <Routes>
        {/* Root - simple redirect based on auth status */}
        <Route
          path="/"
          element={
            currentUser ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Auth/Goal selection - entry point for new users */}
        <Route 
          path="/auth" 
          element={
            currentUser ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <GoalSelection />
            )
          } 
        />

        {/* Login route */}
        <Route 
          path="/login" 
          element={currentUser ? <Navigate to="/" replace /> : <AuthPage />} 
        />

        {/* Signup route */}
        <Route
          path="/signup"
          element={currentUser ? <Navigate to="/" replace /> : <AuthPage />}
        />

        {/* Goal selection - accessible without login */}
        <Route
          path="/goal-selection"
          element={<GoalSelection />}
        />

        {/* Onboarding - accessible for GUESTS (before signup) */}
        <Route
          path="/onboarding"
          element={<OnboardingFlow />}
        />
        
        {/* Dashboard - redirect to onboarding if incomplete */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              {needsOnboarding ? (
                <Navigate to="/onboarding" replace />
              ) : (
                <Dashboard />
              )}
            </ProtectedRoute>
          }
        />

        {/*Single workout page */}
        <Route 
          path="/workout" 
          element={
            <ProtectedRoute>
              <WorkoutTemplate />
            </ProtectedRoute>
          } 
        />

        {/*Plan page */}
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
      </Routes>
    </PlanProvider>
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