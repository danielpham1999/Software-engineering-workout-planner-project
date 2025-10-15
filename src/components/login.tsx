import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";
import { useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";

interface LoginProps {
  onToggle: () => void;
}

const Login: React.FC<LoginProps> = ({ onToggle }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (error: any) {
      switch (error.code) {
        case "auth/user-not-found":
          setError("No account found with this email");
          break;
        case "auth/wrong-password":
          setError("Incorrect password");
          break;
        case "auth/invalid-credential":
          setError("Incorrect email or password");
          break;
        case "auth/invalid-email":
          setError("Invalid email address");
          break;
        default:
          setError(error.message || "Login failed");
      }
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
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="p-2 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-lg">
              <Zap size={28} className="text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-bold mb-6 text-center text-white drop-shadow-lg">
            Login
          </h2>
          <h1 className="text-5xl font-black text-center mb-1 bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent">
            FitTrack
          </h1>
          <p className="text-center text-gray-300 text-sm mb-8">
            Unleash Your Potential
          </p>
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