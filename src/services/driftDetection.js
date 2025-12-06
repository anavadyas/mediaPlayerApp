import { ref as dbRef, get } from 'firebase/database';
import { database } from './firebase';

class DriftDetectionService {
  constructor() {
    this.driftThreshold = 500; // 500ms threshold
    this.checkInterval = null;
    this.onDriftDetected = null;
    this.roomId = null;
    this.userId = null;
  }

  start(roomId, userId, masterTimeCallback, onDriftDetected) {
    this.roomId = roomId;
    this.userId = userId;
    this.onDriftDetected = onDriftDetected;
    this.masterTimeCallback = masterTimeCallback;

    // Start periodic drift checking
    this.checkDrift();
    this.checkInterval = setInterval(() => {
      this.checkDrift();
    }, 3000); // Check every 3 seconds
  }

  async checkDrift() {
    if (!this.roomId) return;

    try {
      // Get master playback state
      const playbackRef = dbRef(database, `rooms/${this.roomId}/playbackState`);
      const snapshot = await get(playbackRef);
      
      if (!snapshot.exists()) return;

      const masterState = snapshot.val();
      const masterTime = masterState.currentTime;
      const clientTime = this.masterTimeCallback();

      // Calculate drift
      const drift = Math.abs(clientTime - masterTime) * 1000; // Convert to milliseconds

      if (drift > this.driftThreshold) {
        // Drift detected
        if (this.onDriftDetected) {
          this.onDriftDetected({
            drift,
            masterTime,
            clientTime,
            correction: masterTime - clientTime
          });
        }
      }
    } catch (error) {
      console.error('Drift detection error:', error);
    }
  }

  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.roomId = null;
    this.userId = null;
    this.onDriftDetected = null;
  }

  setThreshold(threshold) {
    this.driftThreshold = threshold;
  }
}

export const driftDetectionService = new DriftDetectionService();

