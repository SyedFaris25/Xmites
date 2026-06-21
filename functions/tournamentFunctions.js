import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { getFirestore } from "firebase-admin/firestore";
import Sentry from "./sentry.server.js";

const db = getFirestore();

export const archiveTournamentStats = onDocumentUpdated(
  "tournaments/{tournamentId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    // Trigger on tournament completed
    if (beforeData.status !== "completed" && afterData.status === "completed") {
      try {
        const tournamentId = event.params.tournamentId;

        // Get all matches
        const matchesSnap = await db
          .collection("matches")
          .where("tournamentId", "==", tournamentId)
          .get();

        const totalMatches = matchesSnap.size;
        let completedMatches = 0;
        let totalScore = 0;
        const participantWins = {};

        matchesSnap.forEach((doc) => {
          const match = doc.data();
          if (match.status === "completed") {
            completedMatches++;
            totalScore += (match.scoreA || 0) + (match.scoreB || 0);
            if (match.winner) {
              participantWins[match.winner] = (participantWins[match.winner] || 0) + 1;
            }
          }
        });

        // Get top 3 teams based on wins
        const sortedTeams = Object.keys(participantWins)
          .map((teamId) => ({
            teamId,
            wins: participantWins[teamId]
          }))
          .sort((a, b) => b.wins - a.wins)
          .slice(0, 3);

        // Resolve top team names
        const topTeamsWithNames = await Promise.all(
          sortedTeams.map(async (item) => {
            const teamDoc = await db.collection("teams").doc(item.teamId).get();
            return {
              teamId: item.teamId,
              name: teamDoc.exists ? (teamDoc.data().teamName || "Unknown Team") : "Unknown Team",
              wins: item.wins
            };
          })
        );

        // Save compiled statistics in the tournament document
        await db.collection("tournaments").doc(tournamentId).update({
          statsArchived: {
            totalMatches,
            completedMatches,
            averageScore: completedMatches > 0 ? (totalScore / completedMatches).toFixed(1) : 0,
            standingsSummary: topTeamsWithNames,
            archivedAt: new Date()
          }
        });

        console.log(`Tournament ${tournamentId} statistics successfully compiled and archived.`);
      } catch (error) {
        Sentry.captureException(error);
        console.error("Tournament statistics archiving failed:", error);
      }
    }
  }
);
