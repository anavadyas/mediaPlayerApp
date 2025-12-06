import { ref as dbRef, push, set, onChildAdded } from 'firebase/database';
import { database } from './firebase';

class ReactionsService {
  async sendReaction(roomId, userId, reactionType) {
    try {
      const reactionsRef = dbRef(database, `rooms/${roomId}/reactions`);
      const newReactionRef = push(reactionsRef);
      
      await set(newReactionRef, {
        userId,
        type: reactionType,
        timestamp: Date.now()
      });

      // Auto-remove reaction after 3 seconds for animation purposes
      setTimeout(() => {
        // Reactions are kept in database for history but can be filtered in UI
      }, 3000);

      return newReactionRef.key;
    } catch (error) {
      throw new Error('Failed to send reaction: ' + error.message);
    }
  }

  subscribeToReactions(roomId, callback) {
    const reactionsRef = dbRef(database, `rooms/${roomId}/reactions`);
    
    // Use onChildAdded to listen for new reactions
    const unsubscribe = onChildAdded(reactionsRef, (snapshot) => {
      if (snapshot.exists()) {
        const reaction = {
          reactionId: snapshot.key,
          ...snapshot.val()
        };
        
        // Only show recent reactions (within last 5 seconds)
        const age = Date.now() - reaction.timestamp;
        if (age < 5000) {
          callback(reaction);
        }
      }
    });

    return unsubscribe;
  }
}

export const reactionsService = new ReactionsService();

