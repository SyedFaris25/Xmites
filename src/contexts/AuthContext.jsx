import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  sendPasswordResetEmail,
  onAuthStateChanged
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase.js";
import Sentry from "../config/sentry.client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper to fetch user role from custom claims or firestore fallback
  const fetchUserRole = async (firebaseUser) => {
    try {
      // 1. Try custom claims first (future-proof migration path)
      const tokenResult = await firebaseUser.getIdTokenResult(true);
      if (tokenResult.claims.role) {
        setUserRole(tokenResult.claims.role);
        return tokenResult.claims.role;
      }

      // 2. Fallback to Firestore role lookup
      const userDocRef = doc(db, "users", firebaseUser.uid);
      const userDocSnap = await getDoc(userDocRef);
      
      if (userDocSnap.exists()) {
        const role = userDocSnap.data().role || "user";
        setUserRole(role);
        return role;
      }
      
      setUserRole("user");
      return "user";
    } catch (error) {
      Sentry.captureException(error);
      console.error("Error fetching user role:", error);
      setUserRole("user");
      return "user";
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        setUser(currentUser);
        // Identify user in Sentry
        if (import.meta.env.VITE_SENTRY_DSN) {
          Sentry.setUser({ id: currentUser.uid, email: currentUser.email || "" });
        }
        await fetchUserRole(currentUser);
      } else {
        setUser(null);
        setUserRole(null);
        if (import.meta.env.VITE_SENTRY_DSN) {
          Sentry.setUser(null);
        }
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (email, password, name) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    
    // Create Firestore document for the user
    await setDoc(doc(db, "users", firebaseUser.uid), {
      uid: firebaseUser.uid,
      name,
      email,
      photoURL: firebaseUser.photoURL || "",
      role: "user", // Default role is user
      joinedEvents: [],
      joinedTournaments: [],
      wins: 0,
      losses: 0,
      matchesPlayed: 0,
      points: 0,
      achievements: [],
      lastActive: new Date(),
      createdAt: new Date()
    });

    return userCredential;
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const firebaseUser = userCredential.user;

    // Check if firestore user doc exists
    const userDocRef = doc(db, "users", firebaseUser.uid);
    const userDocSnap = await getDoc(userDocRef);

    if (!userDocSnap.exists()) {
      await setDoc(userDocRef, {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || "Gamer",
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL || "",
        role: "user",
        joinedEvents: [],
        joinedTournaments: [],
        wins: 0,
        losses: 0,
        matchesPlayed: 0,
        points: 0,
        achievements: [],
        lastActive: new Date(),
        createdAt: new Date()
      });
    }

    return userCredential;
  };

  const logout = () => {
    return signOut(auth);
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const hasRole = (role) => userRole === role;
  const isAdmin = userRole === "admin";

  const value = {
    user,
    userRole,
    isAdmin,
    loading,
    login,
    register,
    loginWithGoogle,
    logout,
    resetPassword,
    hasRole
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
