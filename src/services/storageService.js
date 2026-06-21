import { storage } from "../config/firebase.js";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Sentry from "../config/sentry.client.js";

// Helper to validate files
function validateFile(file, maxSizeMb) {
  if (!file) throw new Error("No file provided");
  
  // Validate file type
  if (!file.type.startsWith("image/")) {
    throw new Error("Invalid file type. Only image files are allowed.");
  }
  
  // Validate file size
  const maxSizeBytes = maxSizeMb * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error(`File is too large. Maximum size is ${maxSizeMb}MB.`);
  }
}

export const storageService = {
  async uploadFile(path, file, maxSizeMb = 10) {
    try {
      validateFile(file, maxSizeMb);
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);
      return downloadUrl;
    } catch (error) {
      Sentry.captureException(error);
      console.error("Storage upload error:", error);
      throw error;
    }
  },

  async uploadAvatar(userId, file) {
    const extension = file.name.split(".").pop();
    const path = `users/${userId}/avatar.${extension}`;
    return this.uploadFile(path, file, 5); // Avatars limited to 5MB
  },

  async uploadTeamLogo(teamId, file) {
    const extension = file.name.split(".").pop();
    const path = `teams/${teamId}/logo.${extension}`;
    return this.uploadFile(path, file, 10); // Banners/logos limited to 10MB
  },

  async uploadTeamBanner(teamId, file) {
    const extension = file.name.split(".").pop();
    const path = `teams/${teamId}/banner.${extension}`;
    return this.uploadFile(path, file, 10);
  },

  async uploadTournamentBanner(tournamentId, file) {
    const extension = file.name.split(".").pop();
    const path = `tournaments/${tournamentId}/banner.${extension}`;
    return this.uploadFile(path, file, 10);
  },

  async uploadEventBanner(eventId, file) {
    const extension = file.name.split(".").pop();
    const path = `events/${eventId}/banner.${extension}`;
    return this.uploadFile(path, file, 10);
  },

  async uploadAnnouncementImage(announcementId, file) {
    const extension = file.name.split(".").pop();
    const path = `announcements/${announcementId}/image.${extension}`;
    return this.uploadFile(path, file, 10);
  }
};
