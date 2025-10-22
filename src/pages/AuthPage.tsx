import { useState } from 'react';
import { useLocation } from "react-router-dom";
import Login from '../components/login';
import Signup from '../components/signup';

const AuthPage = () => {
  const location = useLocation();
  const selectedGoal = location.state?.selectedGoal;
  
  const [showLogin, setShowLogin] = useState(!selectedGoal);

  return showLogin ? (
    <Login onToggle={() => setShowLogin(false)} />
  ) : (
    <Signup onToggle={() => setShowLogin(true)} initialGoal={selectedGoal} />
  );
};

export default AuthPage;