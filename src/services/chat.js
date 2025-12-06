import { ref as dbRef, push, set, onChildAdded, off, limitToLast, query } from 'firebase/database';
import { database } from './firebase';

class ChatService {
  async sendMessage(roomId, userId, username, message) {
    try {
      const messagesRef = dbRef(database, `rooms/${roomId}/chat`);
      const newMessageRef = push(messagesRef);
      
      await set(newMessageRef, {
        userId,
        username,
        message: message.trim(),
        timestamp: Date.now()
      });

      return newMessageRef.key;
    } catch (error) {
      throw new Error('Failed to send message: ' + error.message);
    }
  }

  subscribeToMessages(roomId, callback, limit = 50) {
    const messagesRef = dbRef(database, `rooms/${roomId}/chat`);
    const messagesQuery = query(messagesRef, limitToLast(limit));
    
    const unsubscribe = onChildAdded(messagesQuery, (snapshot) => {
      if (snapshot.exists()) {
        callback({
          messageId: snapshot.key,
          ...snapshot.val()
        });
      }
    });

    return () => off(messagesRef, 'child_added', unsubscribe);
  }

  async getMessageHistory() {
    // Note: This would require a different approach with Firebase
    // For now, we'll rely on the subscription to get history
    return [];
  }
}

export const chatService = new ChatService();

