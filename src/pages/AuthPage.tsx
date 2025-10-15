import { useState } from 'react';
import Login from '../components/login';
import Signup from '../components/signup';

const AuthPage = () => {
  const [showLogin, setShowLogin] = useState(true);
  
  return showLogin ? (
    <Login onToggle={() => setShowLogin(false)} />
  ) : (
    <Signup onToggle={() => setShowLogin(true)} />
  );
};

export default AuthPage;