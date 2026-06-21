import { auth } from "../config/firebase.js";
import { 
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile
} from "firebase/auth";
import Sentry from "../config/sentry.client.js";

export const authService = {
  getCurrentUser() {
    return auth.currentUser;
  },

  async login(email, password) {
    try {
      return await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  },

  async logout() {
    try {
      await signOut(auth);
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  },

  async resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  },

  async updateDisplayName(name) {
    try {
      const user = auth.currentUser;
      if (user) {
        await updateProfile(user, { displayName: name });
      }
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  }
};
