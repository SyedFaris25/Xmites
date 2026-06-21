import { db } from "../config/firebase.js";
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp
} from "firebase/firestore";
import Sentry from "../config/sentry.client.js";

export const firestoreService = {
  // 1. Core Audit CRUD Wrappers
  async add(collectionName, data, adminId) {
    try {
      const colRef = collection(db, collectionName);
      const docPayload = {
        ...data,
        createdAt: serverTimestamp(),
      };
      
      // Admin collections require createdBy attribution
      const adminCollections = ["games", "events", "tournaments", "matches", "teams", "announcements", "schedules"];
      if (adminCollections.includes(collectionName)) {
        docPayload.createdBy = adminId || "system";
        docPayload.updatedBy = adminId || "system";
      }

      const docRef = await addDoc(colRef, docPayload);
      return { id: docRef.id, ...docPayload };
    } catch (error) {
      Sentry.captureException(error);
      console.error(`Error adding to ${collectionName}:`, error);
      throw error;
    }
  },

  async update(collectionName, docId, data, adminId) {
    try {
      const docRef = doc(db, collectionName, docId);
      const docPayload = {
        ...data,
        updatedAt: serverTimestamp(),
      };

      const adminCollections = ["games", "events", "tournaments", "matches", "teams", "announcements", "schedules"];
      if (adminCollections.includes(collectionName)) {
        docPayload.updatedBy = adminId || "system";
      }

      await updateDoc(docRef, docPayload);
      return { id: docId, ...docPayload };
    } catch (error) {
      Sentry.captureException(error);
      console.error(`Error updating ${collectionName}/${docId}:`, error);
      throw error;
    }
  },

  async delete(collectionName, docId, adminId) {
    try {
      const docRef = doc(db, collectionName, docId);
      
      // To attribute deletion to the correct admin, update the doc first before deleting
      const adminCollections = ["games", "events", "tournaments", "matches", "teams", "announcements", "schedules"];
      if (adminCollections.includes(collectionName)) {
        await updateDoc(docRef, {
          updatedBy: adminId || "system"
        });
      }

      await deleteDoc(docRef);
      return docId;
    } catch (error) {
      Sentry.captureException(error);
      console.error(`Error deleting ${collectionName}/${docId}:`, error);
      throw error;
    }
  },

  async get(collectionName, docId) {
    try {
      const docRef = doc(db, collectionName, docId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { id: snap.id, ...snap.data() };
      }
      return null;
    } catch (error) {
      Sentry.captureException(error);
      console.error(`Error getting ${collectionName}/${docId}:`, error);
      throw error;
    }
  },

  // 2. Specialized Queries
  async getTournamentsByGame(gameId) {
    try {
      const colRef = collection(db, "tournaments");
      const q = query(colRef, where("gameId", "==", gameId), where("status", "==", "upcoming"));
      const snap = await getDocs(q);
      const results = [];
      snap.forEach((doc) => results.push({ id: doc.id, ...doc.data() }));
      return results;
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  },

  async getMatchesByTournament(tournamentId) {
    try {
      const colRef = collection(db, "matches");
      const q = query(colRef, where("tournamentId", "==", tournamentId), orderBy("round", "asc"));
      const snap = await getDocs(q);
      const results = [];
      snap.forEach((doc) => results.push({ id: doc.id, ...doc.data() }));
      return results;
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  },

  async getTeamByCaptain(captainUid) {
    try {
      const colRef = collection(db, "teams");
      const q = query(colRef, where("captain", "==", captainUid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return { id: snap.docs[0].id, ...snap.docs[0].data() };
      }
      return null;
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  },

  async getUserRegistrations(userId) {
    try {
      const colRef = collection(db, "registrations");
      const q = query(colRef, where("userId", "==", userId));
      const snap = await getDocs(q);
      const results = [];
      snap.forEach((doc) => results.push({ id: doc.id, ...doc.data() }));
      return results;
    } catch (error) {
      Sentry.captureException(error);
      throw error;
    }
  }
};
