import { db } from "../config/firebase.js";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import Sentry from "../config/sentry.client.js";

export const auditService = {
  async getAuditLogs(maxLimit = 50) {
    try {
      const colRef = collection(db, "auditLogs");
      const q = query(colRef, orderBy("timestamp", "desc"), limit(maxLimit));
      const snap = await getDocs(q);
      const results = [];
      snap.forEach((doc) => {
        results.push({ id: doc.id, ...doc.data() });
      });
      return results;
    } catch (error) {
      Sentry.captureException(error);
      console.error("Failed to fetch audit logs:", error);
      throw error;
    }
  }
};
