import { onDocumentCreated, onDocumentUpdated } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import Sentry from "./sentry.server.js";

const db = getFirestore();

// Helper to write to activity feed
async function addActivityFeedEntry({ type, title, description, relatedId, relatedCollection }) {
  try {
    await db.collection("activityFeed").add({
      type,
      title,
      description,
      relatedId,
      relatedCollection,
      createdAt: FieldValue.serverTimestamp()
    });
  } catch (error) {
    Sentry.captureException(error);
    console.error("Activity feed write failed:", error);
  }
}

// 1. Tournament Created
export const onTournamentCreatedFeed = onDocumentCreated(
  "tournaments/{tournamentId}",
  async (event) => {
    const data = event.data.data();
    await addActivityFeedEntry({
      type: "tournament_created",
      title: `New tournament: ${data.title}`,
      description: `Tournament "${data.title}" is open for registrations! Prize pool: ${data.prizePool || "TBD"}.`,
      relatedId: event.params.tournamentId,
      relatedCollection: "tournaments"
    });
  }
);

// 2. Tournament Completed
export const onTournamentUpdatedFeed = onDocumentUpdated(
  "tournaments/{tournamentId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    if (beforeData.status !== "completed" && afterData.status === "completed") {
      await addActivityFeedEntry({
        type: "tournament_completed",
        title: `Tournament completed: ${afterData.title}`,
        description: `Tournament "${afterData.title}" has concluded! Check out the final leaderboard.`,
        relatedId: event.params.tournamentId,
        relatedCollection: "tournaments"
      });
    }
  }
);

// 3. Match Completed
export const onMatchUpdatedFeed = onDocumentUpdated(
  "matches/{matchId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    if (beforeData.status !== "completed" && afterData.status === "completed") {
      const teamAName = afterData.teamA?.name || "Team A";
      const teamBName = afterData.teamB?.name || "Team B";
      const scoreA = afterData.scoreA ?? 0;
      const scoreB = afterData.scoreB ?? 0;

      await addActivityFeedEntry({
        type: "match_completed",
        title: `Match result: ${teamAName} vs ${teamBName}`,
        description: `Match finished! Final Score: ${teamAName} ${scoreA} - ${scoreB} ${teamBName}.`,
        relatedId: event.params.matchId,
        relatedCollection: "matches"
      });
    }
  }
);

// 4. Team Created
export const onTeamCreatedFeed = onDocumentCreated(
  "teams/{teamId}",
  async (event) => {
    const data = event.data.data();
    await addActivityFeedEntry({
      type: "team_created",
      title: `New team: ${data.teamName}`,
      description: `Team "${data.teamName}" has been formed and is ready for competition!`,
      relatedId: event.params.teamId,
      relatedCollection: "teams"
    });
  }
);

// 5. Registration Approved
export const onRegistrationUpdatedFeed = onDocumentUpdated(
  "registrations/{registrationId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    if (beforeData.status !== "approved" && afterData.status === "approved") {
      try {
        let name = "Someone";
        let targetName = "a competitive event";

        // Fetch user or team details
        if (afterData.teamId) {
          const teamDoc = await db.collection("teams").doc(afterData.teamId).get();
          if (teamDoc.exists) {
            name = teamDoc.data().teamName;
          }
        } else if (afterData.userId) {
          const userDoc = await db.collection("users").doc(afterData.userId).get();
          if (userDoc.exists) {
            name = userDoc.data().name;
          }
        }

        // Fetch tournament/event details
        if (afterData.registrationType === "tournament" && afterData.tournamentId) {
          const tournamentDoc = await db.collection("tournaments").doc(afterData.tournamentId).get();
          if (tournamentDoc.exists) {
            targetName = `tournament "${tournamentDoc.data().title}"`;
          }
        } else if (afterData.registrationType === "event" && afterData.eventId) {
          const eventDoc = await db.collection("events").doc(afterData.eventId).get();
          if (eventDoc.exists) {
            targetName = `event "${eventDoc.data().title}"`;
          }
        }

        await addActivityFeedEntry({
          type: "registration_approved",
          title: "Registration Approved",
          description: `${name} has been approved to participate in ${targetName}!`,
          relatedId: event.params.registrationId,
          relatedCollection: "registrations"
        });
      } catch (error) {
        Sentry.captureException(error);
        console.error("Registration feed trigger failed:", error);
      }
    }
  }
);

// 6. Announcement Created
export const onAnnouncementCreatedFeed = onDocumentCreated(
  "announcements/{announcementId}",
  async (event) => {
    const data = event.data.data();
    await addActivityFeedEntry({
      type: "announcement_created",
      title: `New announcement: ${data.title}`,
      description: `Announcement: ${data.content ? data.content.slice(0, 100) : ""}...`,
      relatedId: event.params.announcementId,
      relatedCollection: "announcements"
    });
  }
);
