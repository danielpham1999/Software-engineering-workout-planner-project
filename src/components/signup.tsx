import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, db} from "../firebase";
import { useNavigate, useLocation } from "react-router-dom";
import { Zap } from "lucide-react";
import { doc, setDoc } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";


interface SignupProps {
  onToggle: () => void;
  initialGoal?: string;
}

const Signup: React.FC<SignupProps> = ({ onToggle, initialGoal }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [selectedGoal, setSelectedGoal] = useState<string>(initialGoal ?? 'general');
  const navigate = useNavigate();
  const { setGoal: setAuthGoal } = useAuth();
  const routeLocation = useLocation();
  const [loading, setLoading] = useState<boolean>(false);

  const onboardingData = routeLocation.state?.onboardingData;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!onboardingData) {
      setError("Please complete the onboarding process first");
      navigate('/goal-selection');
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

       // Save user profile with goal to Firestore
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        name: onboardingData.name,
        height: parseFloat(onboardingData.height),
        heightUnit: onboardingData.heightUnit,
        weight: parseFloat(onboardingData.weight),
        weightUnit: onboardingData.weightUnit,
        goal: onboardingData.goal,
        experienceLevel: onboardingData.experienceLevel,
        createdAt: new Date().toISOString(),
        onboardingCompleted: true,
      });

      console.log('User created successfully:', user.uid);

      navigate("/dashboard", { replace: true });
    } catch (error: any) {
      console.error('Signup error:', error);
      switch (error.code) {
        case "auth/email-already-in-use":
          setError("This email is already registered");
          break;
        case "auth/weak-password":
          setError("Password should be at least 6 characters");
          break;
        case "auth/invalid-email":
          setError("Invalid email address");
          break;
        default:
          setError(error.message || "Signup failed");
      }
      setLoading(false);
    }
  };

  const goalOptions = [
    { value: 'weight_loss', label: '🔥 Weight Loss' },
    { value: 'muscle_gain', label: '💪 Muscle Gain' },
    { value: 'endurance', label: '❤️ Endurance' },
    { value: 'general_fitness', label: '🎯 General Fitness' },
    { value: 'athletic_performance', label: '📈 Athletic Performance' },
  ];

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
          <div className="flex items-center justify-center gap-3 mb-2">
                      <div className="p-2 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-lg">
                        <Zap size={28} className="text-white" />
                      </div>
                    </div>
                    <h2 className="text-2xl font-bold mb-6 text-center text-white drop-shadow-lg">
                      Sign Up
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