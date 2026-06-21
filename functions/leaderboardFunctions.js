import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import Sentry from "./sentry.server.js";

const db = getFirestore();

// Match completed trigger: update team and player stats
export const onMatchUpdatedLeaderboard = onDocumentUpdated(
  "matches/{matchId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    // Check if match was just completed
    if (beforeData.status !== "completed" && afterData.status === "completed") {
      const winnerId = afterData.winner;
      const teamAId = afterData.teamA?.teamId;
      const teamBId = afterData.teamB?.teamId;

      if (!teamAId || !teamBId) {
        console.warn(`Match ${event.params.matchId} completed but is missing team IDs.`);
        return;
      }

      const loserId = winnerId === teamAId ? teamBId : teamAId;

      try {
        const batch = db.batch();

        // 1. Update Winner Team Stats
        if (winnerId) {
          const winnerRef = db.collection("teams").doc(winnerId);
          batch.update(winnerRef, {
            wins: FieldValue.increment(1),
            points: FieldValue.increment(3),
            matchesPlayed: FieldValue.increment(1)
          });

          // Fetch winner team members to update user profiles
          const winnerSnap = await winnerRef.get();
          if (winnerSnap.exists) {
            const members = winnerSnap.data().members || [];
            members.forEach((uid) => {
              const userRef = db.collection("users").doc(uid);
              batch.update(userRef, {
                wins: FieldValue.increment(1),
                points: FieldValue.increment(10), // Players get 10 XP points on winning
                matchesPlayed: FieldValue.increment(1)
              });
            });
          }
        }

        // 2. Update Loser Team Stats
        if (loserId) {
          const loserRef = db.collection("teams").doc(loserId);
          batch.update(loserRef, {
            losses: FieldValue.increment(1),
            matchesPlayed: FieldValue.increment(1)
          });

          // Fetch loser team members to update user profiles
          const loserSnap = await loserRef.get();
          if (loserSnap.exists) {
            const members = loserSnap.data().members || [];
            members.forEach((uid) => {
              const userRef = db.collection("users").doc(uid);
              batch.update(userRef, {
                losses: FieldValue.increment(1),
                matchesPlayed: FieldValue.increment(1)
              });
            });
          }
        }

        await batch.commit();
        console.log(`Leaderboard updated for match ${event.params.matchId}`);
      } catch (error) {
        Sentry.captureException(error);
        console.error("Match leaderboard trigger failed:", error);
      }
    }
  }
);

// Tournament completed trigger: final bonus points
export const onTournamentUpdatedLeaderboard = onDocumentUpdated(
  "tournaments/{tournamentId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    // Check if tournament was just completed
    if (beforeData.status !== "completed" && afterData.status === "completed") {
      try {
        // Query matches in this tournament to find top teams
        const matchesSnap = await db
          .collection("matches")
          .where("tournamentId", "==", event.params.tournamentId)
          .where("status", "==", "completed")
          .get();

        // Calculate scores based on matches
        const teamWins = {};
        matchesSnap.forEach((doc) => {
          const m = doc.data();
          if (m.winner) {
            teamWins[m.winner] = (teamWins[m.winner] || 0) + 1;
          }
        });

        // Find winner (team with most wins)
        let championId = null;
        let maxWins = -1;
        for (const tid in teamWins) {
          if (teamWins[tid] > maxWins) {
            maxWins = teamWins[tid];
            championId = tid;
          }
        }

        if (championId) {
          console.log(`Champion identified: ${championId} for tournament ${event.params.tournamentId}`);

          const batch = db.batch();

          // Award champion team extra 5 points
          const teamRef = db.collection("teams").doc(championId);
          batch.update(teamRef, {
            points: FieldValue.increment(5),
            championTitles: FieldValue.increment(1) // Keep track of titles
          });

          // Award team members extra achievements/XP
          const teamSnap = await teamRef.get();
          if (teamSnap.exists) {
            const members = teamSnap.data().members || [];
            members.forEach((uid) => {
              const userRef = db.collection("users").doc(uid);
              batch.update(userRef, {
                points: FieldValue.increment(50), // Bonus XP for tournament win
                achievements: FieldValue.arrayUnion({
                  title: `${afterData.title} Champion`,
                  description: `Won first place in the tournament "${afterData.title}"!`,
                  icon: "🏆",
                  earnedAt: FieldValue.serverTimestamp()
                })
              });
            });
          }

          await batch.commit();
        }
      } catch (error) {
        Sentry.captureException(error);
        console.error("Tournament completion leaderboard trigger failed:", error);
      }
    }
  }
);
