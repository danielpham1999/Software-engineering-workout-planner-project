import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, db} from '../firebase';
import { doc, getDoc } from "firebase/firestore";


interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  goal: string | null;
  setGoal: (goal: string) => void;
}

const AuthContext = createContext<AuthContextType>({ 
  currentUser: null, 
  loading: true,
  goal: null,
  setGoal: () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [goal, setGoal] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserGoal = async (user: User) => {
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setGoal(docSnap.data().goal || null);
        } else {
          setGoal(null);
        }
      } catch (error) {
        console.error("Error fetching user goal:", error);
        setGoal(null);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      
      if (user) {
        fetchUserGoal(user);
      } else {
        setGoal(null);
      }
      setLoading(false);
    });


    return unsubscribe;
  }, []);
  
  return (
    <AuthContext.Provider value={{ currentUser, loading, goal, setGoal }}>
      {children}
    </AuthContext.Provider>
  );
};