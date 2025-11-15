
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { UserProfile } from '../types/Types';

// Save user profile
export async function saveUserProfile(profile: UserProfile): Promise<void> {
  try {
    const userRef = doc(db, 'users', profile.uid);
    await setDoc(userRef, profile, { merge: true });
  } catch (error) {
    console.error('Error saving user profile:', error);
    throw error;
  }
}

// Get user profile
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return userSnap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

// Update user profile
export async function updateUserProfile(
  uid: string,
  updates: Partial<UserProfile>
): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, updates);
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}

// Check if user has completed onboarding
export async function hasCompletedOnboarding(uid: string): Promise<boolean> {
  try {
    const profile = await getUserProfile(uid);
    
    // First check the onboardingCompleted flag if it exists
    if (profile?.onboardingCompleted === true) {
      return true;
    }
    
    // Fallback: Check if essential onboarding fields exist
    // This ensures backward compatibility if some users don't have the flag
    return profile !== null && 
           !!profile.name && 
           !!profile.goal && 
           !!profile.experienceLevel;
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return false;
  }
}