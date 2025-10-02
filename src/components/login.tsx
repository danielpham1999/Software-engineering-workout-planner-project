import React, { useState } from "react";

interface LoginResponse {
  message: string;
}

interface LoginProps {
  onToggle: () => void;
}

const Login: React.FC<LoginProps> = ({ onToggle }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("http://localhost:8000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.detail || "Login failed");
        return;
      }

      const data: LoginResponse = await response.json();
      alert(data.message);
    } catch {
      setError("Server error");
    }
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 overflow-hidden">
      
      <div className="absolute top-[-50px] left-[-50px] w-96 h-96 bg-white/20 rounded-full filter blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-50px] right-[-50px] w-96 h-96 bg-pink-300/20 rounded-full filter blur-3xl animate-pulse"></div>

      
      <div className="flex items-center justify-center min-h-screen relative z-10">
        <form
          onSubmit={handleSubmit}
          className="backdrop-blur-md bg-white/20 p-10 rounded-3xl shadow-xl border border-white/30 w-96"
        >
          <h2 className="text-2xl font-bold mb-6 text-center text-white drop-shadow-lg">
            Login
          </h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
            required
          />
          {error && <p className="text-red-500 mb-4">{error}</p>}
          <button
            type="submit"
            className="w-full bg-blue-500 text-white p-3 rounded-lg hover:bg-blue-600 transition-all"
          >
            Login
          </button>
          <p className="text-center mt-4 text-white">
            Don't have an account?{" "}
            <button
              type="button"
              className="text-yellow-300 underline hover:text-yellow-200"
              onClick={onToggle}
            >
              Sign Up
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;