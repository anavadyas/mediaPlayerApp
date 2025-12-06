import { ref as dbRef, push, set, get, update, remove, onValue, off } from 'firebase/database';
import { database } from './firebase';

class RoomsService {
  async createRoom(ownerId, roomName = null) {
    try {
      const roomRef = push(dbRef(database, 'rooms'));
      const roomId = roomRef.key;
      
      const roomData = {
        ownerId,
        roomName: roomName || `Room ${roomId.substring(0, 8)}`,
        createdAt: Date.now(),
        participants: {
          [ownerId]: {
            joinedAt: Date.now(),
            isGuest: false
          }
        },
        playbackState: {
          isPlaying: false,
          currentTime: 0,
          lastUpdate: Date.now(),
          masterId: ownerId
        }
      };

      await set(roomRef, roomData);
      return roomId;
    } catch (error) {
      throw new Error('Failed to create room: ' + error.message);
    }
  }

  async joinRoom(roomId, userId, isGuest = false) {
    try {
      const roomRef = dbRef(database, `rooms/${roomId}`);
      const snapshot = await get(roomRef);
      
      if (!snapshot.exists()) {
        throw new Error('Room not found');
      }

      const updates = {};
      updates[`rooms/${roomId}/participants/${userId}`] = {
        joinedAt: Date.now(),
        isGuest
      };

      await update(dbRef(database), updates);
      return true;
    } catch (error) {
      throw new Error('Failed to join room: ' + error.message);
    }
  }

  async leaveRoom(roomId, userId) {
    try {
      const participantRef = dbRef(database, `rooms/${roomId}/participants/${userId}`);
      await remove(participantRef);
      return true;
    } catch (error) {
      throw new Error('Failed to leave room: ' + error.message);
    }
  }

  async getRoom(roomId) {
    try {
      const roomRef = dbRef(database, `rooms/${roomId}`);
      const snapshot = await get(roomRef);
      
      if (!snapshot.exists()) {
        throw new Error('Room not found');
      }

      return {
        roomId,
        ...snapshot.val()
      };
    } catch (error) {
      throw new Error('Failed to fetch room: ' + error.message);
    }
  }

  async setCurrentMedia(roomId, mediaData) {
    try {
      const updates = {};
      updates[`rooms/${roomId}/currentMedia`] = mediaData;
      updates[`rooms/${roomId}/playbackState/currentTime`] = 0;
      updates[`rooms/${roomId}/playbackState/isPlaying`] = false;
      
      await update(dbRef(database), updates);
      return true;
    } catch (error) {
      throw new Error('Failed to set current media: ' + error.message);
    }
  }

  subscribeToRoom(roomId, callback) {
    const roomRef = dbRef(database, `rooms/${roomId}`);
    
    const unsubscribe = onValue(roomRef, (snapshot) => {
      if (snapshot.exists()) {
        callback({
          roomId,
          ...snapshot.val()
        });
      } else {
        callback(null);
      }
    });

    return () => off(roomRef, 'value', unsubscribe);
  }

  async getUserRooms(userId) {
    try {
      const roomsRef = dbRef(database, 'rooms');
      const snapshot = await get(roomsRef);
      
      if (!snapshot.exists()) {
        return [];
      }

      const rooms = [];
      const roomsData = snapshot.val();

      for (const [roomId, roomData] of Object.entries(roomsData)) {
        if (roomData.participants && roomData.participants[userId]) {
          rooms.push({
            roomId,
            ...roomData
          });
        }
      }

      return rooms.sort((a, b) => b.createdAt - a.createdAt);
    } catch (error) {
      throw new Error('Failed to fetch user rooms: ' + error.message);
    }
  }

  async deleteRoom(roomId, userId) {
    try {
      const roomRef = dbRef(database, `rooms/${roomId}`);
      const snapshot = await get(roomRef);
      
      if (!snapshot.exists()) {
        throw new Error('Room not found');
      }

      const roomData = snapshot.val();
      if (roomData.ownerId !== userId) {
        throw new Error('Only the room owner can delete the room');
      }

      await remove(roomRef);
      return true;
    } catch (error) {
      throw new Error('Failed to delete room: ' + error.message);
    }
  }
}

export const roomsService = new RoomsService();

