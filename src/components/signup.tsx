import React, { useState } from "react";

interface SignupResponse {
  message: string;
}

interface SignupProps {
  onToggle: () => void;
}

const Signup: React.FC<SignupProps> = ({ onToggle }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      const response = await fetch("http://localhost:8000/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.detail || "Signup failed");
        return;
      }

      const data: SignupResponse = await response.json();
      alert(data.message);
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Server error");
    }
  };

  return (
    <div className="relative w-full h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 overflow-hidden">
      {/* Background shapes */}
      <div className="absolute top-[-50px] left-[-50px] w-96 h-96 bg-white/20 rounded-full filter blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-50px] right-[-50px] w-96 h-96 bg-pink-300/20 rounded-full filter blur-3xl animate-pulse"></div>

      {/* Centered form */}
      <div className="flex items-center justify-center min-h-screen relative z-10">
        <form
          onSubmit={handleSubmit}
          className="backdrop-blur-md bg-white/20 p-10 rounded-3xl shadow-xl border border-white/30 w-96"
        >
          <h2 className="text-2xl font-bold mb-6 text-center text-white drop-shadow-lg">
            Sign Up
          </h2>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300"
            required
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full p-3 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-300"
            required
          />
          {error && <p className="text-red-500 mb-4">{error}</p>}
          <button
            type="submit"
            className="w-full bg-green-500 text-white p-3 rounded-lg hover:bg-green-600 transition-all"
          >
            Sign Up
          </button>
          <p className="text-center mt-4 text-white">
            Already have an account?{" "}
            <button
              type="button"
              className="text-yellow-300 underline hover:text-yellow-200"
              onClick={onToggle}
            >
              Login
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;