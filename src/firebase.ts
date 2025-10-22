import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCKCIfSdZcacO0g3tn3lsYU_bHiggbYTSA",
  authDomain: "workout-planner-80828.firebaseapp.com",
  projectId: "workout-planner-80828",
  storageBucket: "workout-planner-80828.firebasestorage.app",
  messagingSenderId: "1090488496541",
  appId: "1:1090488496541:web:d875999c054f7d4f853f74",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore(for database)
export const db = getFirestore(app);