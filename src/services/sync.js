import { ref as dbRef, update, onValue, get } from 'firebase/database';
// Make sure this line is present and correct, assuming your firebase config file exports 'database'
import { database } from './firebase';
class SyncService {
  constructor() {
    this.isMaster = false;
    this.roomId = null;
    this.userId = null;
    this.playbackListeners = [];
    this.networkLatency = 0;
    this.lastSyncTime = 0;
  }

  initialize(roomId, userId, isMaster = false) {
    this.roomId = roomId;
    this.userId = userId;
    this.isMaster = isMaster;
  }

  async updatePlaybackState(state) {
    if (!this.isMaster || !this.roomId) return;

    try {
      const updates = {
        [`rooms/${this.roomId}/playbackState/isPlaying`]: state.isPlaying,
        [`rooms/${this.roomId}/playbackState/currentTime`]: state.currentTime,
        [`rooms/${this.roomId}/playbackState/lastUpdate`]: Date.now(),
        [`rooms/${this.roomId}/playbackState/masterId`]: this.userId
      };

      await update(dbRef(database), updates);
      this.lastSyncTime = Date.now();
    } catch (error) {
      console.error('Failed to update playback state:', error);
    }
  }

  subscribeToPlaybackState(callback) {
    if (!this.roomId) return null;

    const playbackRef = dbRef(database, `rooms/${this.roomId}/playbackState`);
    
    const unsubscribe = onValue(playbackRef, (snapshot) => {
      console.log(snapshot);
      if (snapshot.exists()) {
        const state = snapshot.val();
        // Only apply if not master or if from different master
        if (!this.isMaster || state.masterId !== this.userId) {
          callback(state);
        }
      }
    });

    this.playbackListeners.push(unsubscribe);
    return unsubscribe;
  }

  
  // calculateNetworkLatency() {
  //   const startTime = Date.now();
  //   const testRef = dbRef(database, `rooms/${this.roomId}/playbackState/lastUpdate`);
    
  //   return new Promise((resolve) => {
  //     const unsubscribe = onValue(testRef, () => {
  //       const endTime = Date.now();
  //       this.networkLatency = endTime - startTime;
  //       off(testRef, 'value', unsubscribe);
  //       resolve(this.networkLatency);
  //     }, { onlyOnce: true });
  //   });
  // }

  async calculateNetworkLatency() {
    // 1. Record the start time (before the network request)
    const startTime = Date.now();
    const testRef = dbRef(database, `rooms/${this.roomId}/playbackState/lastUpdate`);
    
    try {
      // 2. Use the 'get' function for a clean, single read
      await get(testRef); 
      
      // 3. Record the end time (after the network request resolves)
      const endTime = Date.now();
      
      // 4. Calculate the latency
      this.networkLatency = endTime - startTime;
      
      return this.networkLatency;

    } catch (error) {
      console.error('Failed to calculate latency:', error);
      // Return a default or -1 if the calculation failed
      return -1; 
    }
  }

  getSyncFrequency() {
    // Adaptive sync frequency based on network quality
    if (this.networkLatency < 100) {
      return 2000; // 2 seconds for good network
    } else if (this.networkLatency < 300) {
      return 3000; // 3 seconds for moderate network
    } else {
      return 5000; // 5 seconds for poor network
    }
  }

  cleanup() {
    this.playbackListeners.forEach(unsubscribe => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    });
    this.playbackListeners = [];
    this.roomId = null;
    this.userId = null;
    this.isMaster = false;
  }
}

export const syncService = new SyncService();

