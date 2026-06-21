import { onDocumentUpdated } from "firebase-functions/v2/firestore";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import Sentry from "./sentry.server.js";

const db = getFirestore();

export const onMatchCompletedLifecycle = onDocumentUpdated(
  "matches/{matchId}",
  async (event) => {
    const beforeData = event.data.before.data();
    const afterData = event.data.after.data();

    // Check if match completed
    if (beforeData.status !== "completed" && afterData.status === "completed") {
      const matchId = event.params.matchId;
      const tournamentId = afterData.tournamentId;

      try {
        // 1. Sync and update the corresponding Schedules entry
        const schedulesSnap = await db
          .collection("schedules")
          .where("matchId", "==", matchId)
          .get();

        const batch = db.batch();
        const teamAName = afterData.teamA?.name || "Team A";
        const teamBName = afterData.teamB?.name || "Team B";
        const scoreA = afterData.scoreA ?? 0;
        const scoreB = afterData.scoreB ?? 0;
        const resultString = `${teamAName} (${scoreA}) - (${scoreB}) ${teamBName}`;

        schedulesSnap.forEach((doc) => {
          batch.update(doc.ref, {
            status: "completed",
            result: resultString
          });
        });

        await batch.commit();
        console.log(`Sync complete: schedule matching match ${matchId} updated.`);

        // 2. Automate Bracket Progression (for single_elimination/double_elimination)
        const tournamentDoc = await db.collection("tournaments").doc(tournamentId).get();
        if (!tournamentDoc.exists) return;

        const tournament = tournamentDoc.data();
        const format = tournament.format;

        if (format === "single_elimination" || format === "double_elimination") {
          const currentRound = afterData.round;
          const currentPos = afterData.bracketPosition; // 0-indexed position within round
          const winnerId = afterData.winner;
          const winnerName = winnerId === afterData.teamA?.teamId ? teamAName : teamBName;

          if (!winnerId) {
            console.warn("No winner found for completed elimination match.");
            return;
          }

          const nextRound = currentRound + 1;
          const nextPos = Math.floor(currentPos / 2);
          const isTeamA = currentPos % 2 === 0;

          // Find if the next match document already exists
          const nextMatchQuery = await db
            .collection("matches")
            .where("tournamentId", "==", tournamentId)
            .where("round", "==", nextRound)
            .where("bracketPosition", "==", nextPos)
            .limit(1)
            .get();

          if (!nextMatchQuery.empty) {
            const nextMatchDoc = nextMatchQuery.docs[0];
            const updateField = isTeamA ? "teamA" : "teamB";
            await nextMatchDoc.ref.update({
              [updateField]: {
                teamId: winnerId,
                name: winnerName
              }
            });
            console.log(`Updated next round match with winner ${winnerName}`);
          } else {
            // Next round match doc does not exist yet; create it
            const newMatchData = {
              tournamentId,
              round: nextRound,
              bracketPosition: nextPos,
              status: "upcoming",
              scoreA: 0,
              scoreB: 0,
              winner: null,
              createdAt: FieldValue.serverTimestamp(),
              teamA: isTeamA ? { teamId: winnerId, name: winnerName } : null,
              teamB: !isTeamA ? { teamId: winnerId, name: winnerName } : null
            };

            await db.collection("matches").add(newMatchData);
            console.log(`Created next round match doc at round ${nextRound}, pos ${nextPos}`);
          }
        }
      } catch (error) {
        Sentry.captureException(error);
        console.error("Match lifecycle progression failed:", error);
      }
    }
  }
);
