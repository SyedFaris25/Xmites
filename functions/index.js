import { initializeApp } from "firebase-admin/app";

// Initialize Firebase Admin SDK once at startup
initializeApp();

// Import modules
import { auditTriggers } from "./auditFunctions.js";
import { onMatchUpdatedLeaderboard, onTournamentUpdatedLeaderboard } from "./leaderboardFunctions.js";
import {
  onRegistrationUpdatedNotify,
  onMatchCreatedNotify,
  onMatchUpdatedNotify,
  onAnnouncementCreatedNotify,
  onTournamentUpdatedNotify
} from "./notificationFunctions.js";
import { archiveTournamentStats } from "./tournamentFunctions.js";
import { onMatchCompletedLifecycle } from "./matchFunctions.js";
import {
  onTournamentCreatedFeed,
  onTournamentUpdatedFeed,
  onMatchUpdatedFeed,
  onTeamCreatedFeed,
  onRegistrationUpdatedFeed,
  onAnnouncementCreatedFeed
} from "./activityFeedFunctions.js";

// Export triggers grouped by module
export const audit = auditTriggers;

export const leaderboard = {
  onMatchUpdated: onMatchUpdatedLeaderboard,
  onTournamentUpdated: onTournamentUpdatedLeaderboard
};

export const notifications = {
  onRegistrationUpdated: onRegistrationUpdatedNotify,
  onMatchCreated: onMatchCreatedNotify,
  onMatchUpdated: onMatchUpdatedNotify,
  onAnnouncementCreated: onAnnouncementCreatedNotify,
  onTournamentUpdated: onTournamentUpdatedNotify
};

export const tournament = {
  archiveStats: archiveTournamentStats
};

export const match = {
  onCompletedLifecycle: onMatchCompletedLifecycle
};

export const activity = {
  onTournamentCreated: onTournamentCreatedFeed,
  onTournamentUpdated: onTournamentUpdatedFeed,
  onMatchUpdated: onMatchUpdatedFeed,
  onTeamCreated: onTeamCreatedFeed,
  onRegistrationUpdated: onRegistrationUpdatedFeed,
  onAnnouncementCreated: onAnnouncementCreatedFeed
};
