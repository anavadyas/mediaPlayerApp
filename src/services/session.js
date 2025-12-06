import { ref as dbRef, set, get, update } from 'firebase/database';
import { database } from './firebase';

class SessionService {
  async createSession(userId, deviceId, roomId = null) {
    try {
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const sessionRef = dbRef(database, `sessions/${sessionId}`);
      
      await set(sessionRef, {
        userId,
        deviceId,
        roomId,
        createdAt: Date.now(),
        lastActive: Date.now()
      });

      // Store session ID in user's active sessions
      await set(dbRef(database, `users/${userId}/activeSessions/${sessionId}`), true);

      return sessionId;
    } catch (error) {
      throw new Error('Failed to create session: ' + error.message);
    }
  }

  async updateSession(sessionId, updates) {
    try {
      const sessionRef = dbRef(database, `sessions/${sessionId}`);
      await update(sessionRef, {
        ...updates,
        lastActive: Date.now()
      });
      return true;
    } catch (error) {
      throw new Error('Failed to update session: ' + error.message);
    }
  }

  async getSession(sessionId) {
    try {
      const sessionRef = dbRef(database, `sessions/${sessionId}`);
      const snapshot = await get(sessionRef);
      
      if (!snapshot.exists()) {
        return null;
      }

      return {
        sessionId,
        ...snapshot.val()
      };
    } catch (error) {
      throw new Error('Failed to fetch session: ' + error.message);
    }
  }

  generateDeviceId() {
    // Generate or retrieve device ID from localStorage
    let deviceId = localStorage.getItem('deviceId');
    if (!deviceId) {
      deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('deviceId', deviceId);
    }
    return deviceId;
  }

  async getUserSessions(userId) {
    try {
      const userSessionsRef = dbRef(database, `users/${userId}/activeSessions`);
      const snapshot = await get(userSessionsRef);
      
      if (!snapshot.exists()) {
        return [];
      }

      const sessionIds = Object.keys(snapshot.val());
      const sessions = [];

      for (const sessionId of sessionIds) {
        const session = await this.getSession(sessionId);
        if (session) {
          sessions.push(session);
        }
      }

      return sessions;
    } catch (error) {
      throw new Error('Failed to fetch user sessions: ' + error.message);
    }
  }
}

export const sessionService = new SessionService();

