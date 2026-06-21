import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import Sentry from "./sentry.server.js";

const db = getFirestore();

// Helper to write notifications in batch or single
async function createNotification({ userId, title, message, type }) {
  try {
    await db.collection("notifications").add({
      userId,
      title,
      message,
      type,
      read: false,
      createdAt: FieldValue.serverTimestamp()
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error(`Failed to create notification for user ${userId}:`, error);
  }
}

// 1. Registration Approved notification
export const onRegistrationUpdatedNotify = onDocumentUpdated(
  "registrations/{regId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    if (beforeData.status !== "approved" && afterData.status === "approved") {
      try {
        let name = "Your";
        if (afterData.teamId) {
          const teamDoc = await db.collection("teams").doc(afterData.teamId).get();
          if (teamDoc.exists) {
            name = `Team "${teamDoc.data().teamName}"'s`;
          }
        }

        let titleText = "Registration Approved";
        let messageText = "";
        let type = "system";

        if (afterData.registrationType === "tournament" && afterData.tournamentId) {
          const tDoc = await db.collection("tournaments").doc(afterData.tournamentId).get();
          if (tDoc.exists) {
            messageText = `${name} registration for the tournament "${tDoc.data().title}" has been approved!`;
            type = "tournament";
          }
        } else if (afterData.registrationType === "event" && afterData.eventId) {
          const eDoc = await db.collection("events").doc(afterData.eventId).get();
          if (eDoc.exists) {
            messageText = `Your registration for the community event "${eDoc.data().title}" has been approved!`;
            type = "event";
          }
        }

        if (messageText && afterData.userId) {
          await createNotification({
            userId: afterData.userId,
            title: titleText,
            message: messageText,
            type
          });
        }
      } catch (error) {
        Sentry.captureException(error);
      }
    }
  }
);

// 2. Match Created notification
export const onMatchCreatedNotify = onDocumentCreated(
  "matches/{matchId}",
  async (event) => {
    const data = event.data.data();
    const teamA = data.teamA;
    const teamB = data.teamB;
    const date = data.matchDate ? new Date(data.matchDate.seconds * 1000).toLocaleDateString() : "TBD";

    if (teamA?.teamId && teamB?.teamId) {
      try {
        // Find all players of teamA
        const teamASnap = await db.collection("teams").doc(teamA.teamId).get();
        const teamBSnap = await db.collection("teams").doc(teamB.teamId).get();

        const uids = new Set([
          ...(teamASnap.exists ? (teamASnap.data().members || []) : []),
          ...(teamBSnap.exists ? (teamBSnap.data().members || []) : [])
        ]);

        const teamAName = teamA.name || "Team A";
        const teamBName = teamB.name || "Team B";

        const title = "New Match Scheduled";
        const message = `Match scheduled: ${teamAName} vs ${teamBName} is set for ${date}. Prepare your squad!`;

        // Send notifications to all participating players
        const promises = Array.from(uids).map((uid) =>
          createNotification({
            userId: uid,
            title,
            message,
            type: "match"
          })
        );
        await Promise.all(promises);
      } catch (error) {
        Sentry.captureException(error);
      }
    }
  }
);

// 3. Match Completed notification
export const onMatchUpdatedNotify = onDocumentUpdated(
  "matches/{matchId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    if (beforeData.status !== "completed" && afterData.status === "completed") {
      try {
        const teamA = afterData.teamA;
        const teamB = afterData.teamB;

        const teamASnap = await db.collection("teams").doc(teamA.teamId).get();
        const teamBSnap = await db.collection("teams").doc(teamB.teamId).get();

        const uids = new Set([
          ...(teamASnap.exists ? (teamASnap.data().members || []) : []),
          ...(teamBSnap.exists ? (teamBSnap.data().members || []) : [])
        ]);

        const teamAName = teamA.name || "Team A";
        const teamBName = teamB.name || "Team B";
        const scoreA = afterData.scoreA ?? 0;
        const scoreB = afterData.scoreB ?? 0;

        const title = "Match Completed";
        const message = `Match result: ${teamAName} ${scoreA} - ${scoreB} ${teamBName}.`;

        const promises = Array.from(uids).map((uid) =>
          createNotification({
            userId: uid,
            title,
            message,
            type: "match"
          })
        );
        await Promise.all(promises);
      } catch (error) {
        Sentry.captureException(error);
      }
    }
  }
);

// 4. Announcement Created notification
export const onAnnouncementCreatedNotify = onDocumentCreated(
  "announcements/{announcementId}",
  async (event) => {
    const data = event.data.data();
    
    // Broadcast notification to ALL active users (limit to 100 for safety in MVP)
    try {
      const usersSnap = await db.collection("users").limit(100).get();
      const title = "New Platform Announcement";
      const message = `New announcement: "${data.title}" has been published.`;

      const promises = [];
      usersSnap.forEach((userDoc) => {
        promises.push(
          createNotification({
            userId: userDoc.id,
            title,
            message,
            type: "system"
          })
        );
      });
      await Promise.all(promises);
    } catch (error) {
      Sentry.captureException(error);
    }
  }
);

// 5. Tournament Live notification
export const onTournamentUpdatedNotify = onDocumentUpdated(
  "tournaments/{tournamentId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    // Check if tournament went live
    if (beforeData.status !== "live" && afterData.status === "live") {
      try {
        // Query approved registrations to find participants
        const regsSnap = await db
          .collection("registrations")
          .where("tournamentId", "==", event.params.tournamentId)
          .where("status", "==", "approved")
          .get();

        const uids = new Set();
        regsSnap.forEach((doc) => {
          const reg = doc.data();
          if (reg.userId) uids.add(reg.userId);
        });

        const title = "Tournament Live!";
        const message = `Tournament "${afterData.title}" is now LIVE! Check your matchups and standings.`;

        const promises = Array.from(uids).map((uid) =>
          createNotification({
            userId: uid,
            title,
            message,
            type: "tournament"
          })
        );
        await Promise.all(promises);
      } catch (error) {
        Sentry.captureException(error);
      }
    }

    // Check if tournament completed
    if (beforeData.status !== "completed" && afterData.status === "completed") {
      try {
        const regsSnap = await db
          .collection("registrations")
          .where("tournamentId", "==", event.params.tournamentId)
          .where("status", "==", "approved")
          .get();

        const uids = new Set();
        regsSnap.forEach((doc) => {
          const reg = doc.data();
          if (reg.userId) uids.add(reg.userId);
        });

        const title = "Tournament Ended";
        const message = `Tournament "${afterData.title}" has concluded. Check results and final rankings!`;

        const promises = Array.from(uids).map((uid) =>
          createNotification({
            userId: uid,
            title,
            message,
            type: "tournament"
          })
        );
        await Promise.all(promises);
      } catch (error) {
        Sentry.captureException(error);
      }
    }
  }
);
