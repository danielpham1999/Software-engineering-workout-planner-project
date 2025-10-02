import React, { useState } from "react";
import Login from "./components/login";
import Signup from "./components/signup";

function App() {
  const [showLogin, setShowLogin] = useState(true);

  return (
    <>
      {showLogin ? (
        <Login onToggle={() => setShowLogin(false)} />
      ) : (
        <Signup onToggle={() => setShowLogin(true)} />
      )}
    </>
  );
}

export default App;