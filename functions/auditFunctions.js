import { onDocumentCreated, onDocumentUpdated, onDocumentDeleted } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import Sentry from "./sentry.server.js";

const db = getFirestore();

// Helper to resolve admin display name
async function getAdminName(adminId) {
  if (!adminId) return "System/Unknown";
  try {
    const userDoc = await db.collection("users").doc(adminId).get();
    if (userDoc.exists) {
      return userDoc.data().name || "Admin User";
    }
  } catch (error) {
    Sentry.captureException(error);
  }
  return "Admin User";
}

// Main helper to write audit log entries
async function writeAuditLog({ adminId, action, targetCollection, targetId, metadata }) {
  try {
    const adminName = await getAdminName(adminId);
    await db.collection("auditLogs").add({
      adminId: adminId || "system",
      adminName,
      action,
      targetCollection,
      targetId,
      timestamp: FieldValue.serverTimestamp(),
      metadata: metadata || {}
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Audit log write failed:", error);
  }
}

// Watch collections trigger definition
const collectionsToAudit = [
  "games",
  "events",
  "tournaments",
  "matches",
  "teams",
  "announcements",
  "schedules"
];

export const auditTriggers = {};

collectionsToAudit.forEach((col) => {
  // CREATE trigger
  auditTriggers[`on${col.charAt(0).toUpperCase() + col.slice(1)}Created`] = onDocumentCreated(
    `${col}/{docId}`,
    async (event) => {
      const data = event.data.data();
      const adminId = data.createdBy || null;
      await writeAuditLog({
        adminId,
        action: "CREATE",
        targetCollection: col,
        targetId: event.params.docId,
        metadata: { ...data }
      });
    }
  );

  // UPDATE trigger
  auditTriggers[`on${col.charAt(0).toUpperCase() + col.slice(1)}Updated`] = onDocumentUpdated(
    `${col}/{docId}`,
    async (event) => {
      const beforeData = event.data.before.data();
      const afterData = event.data.after.data();
      const adminId = afterData.updatedBy || afterData.createdBy || null;
      
      // Calculate changes
      const changes = {};
      for (const key in afterData) {
        if (JSON.stringify(beforeData[key]) !== JSON.stringify(afterData[key])) {
          changes[key] = {
            before: beforeData[key],
            after: afterData[key]
          };
        }
      }

      await writeAuditLog({
        adminId,
        action: "UPDATE",
        targetCollection: col,
        targetId: event.params.docId,
        metadata: {
          changes,
          title: afterData.title || afterData.name || afterData.teamName || ""
        }
      });
    }
  );

  // DELETE trigger
  auditTriggers[`on${col.charAt(0).toUpperCase() + col.slice(1)}Deleted`] = onDocumentDeleted(
    `${col}/{docId}`,
    async (event) => {
      const data = event.data.data();
      const adminId = data.updatedBy || data.createdBy || null;
      await writeAuditLog({
        adminId,
        action: "DELETE",
        targetCollection: col,
        targetId: event.params.docId,
        metadata: {
          title: data.title || data.name || data.teamName || ""
        }
      });
    }
  );
});
