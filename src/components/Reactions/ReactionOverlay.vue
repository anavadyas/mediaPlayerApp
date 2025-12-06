<template>
  <div class="reactions-overlay">
    <div class="reactions-panel">
      <h3>Reactions</h3>
      <div class="reaction-buttons">
        <button 
          v-for="reaction in availableReactions" 
          :key="reaction"
          @click="sendReaction(reaction)"
          class="reaction-btn"
          :disabled="!userId"
        >
          {{ reaction }}
        </button>
      </div>
    </div>
    
    <div class="reactions-display" ref="reactionsDisplay">
      <div
        v-for="(reaction, index) in activeReactions"
        :key="index"
        class="reaction-bubble"
        :style="getReactionStyle(index)"
      >
        {{ reaction.type }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted } from 'vue';
import { reactionsService } from '../../services/reactions';

export default {
  name: 'ReactionOverlay',
  props: {
    roomId: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const activeReactions = ref([]);
    const reactionsDisplay = ref(null);
    let reactionsUnsubscribe = null;

    const availableReactions = ['👍', '❤️', '😂', '😮', '👏', '🔥'];

    const sendReaction = async (reactionType) => {
      if (!props.userId) return;

      try {
        await reactionsService.sendReaction(props.roomId, props.userId, reactionType);
      } catch (error) {
        console.error('Failed to send reaction:', error);
      }
    };

    const handleReaction = (reaction) => {
      // Add reaction to display
      activeReactions.value.push({
        ...reaction,
        id: Date.now() + Math.random()
      });

      // Remove after animation (3 seconds)
      setTimeout(() => {
        activeReactions.value = activeReactions.value.filter(r => r.id !== reaction.id);
      }, 3000);
    };

    const getReactionStyle = (index) => {
      const left = Math.random() * 80 + 10; // 10% to 90%
      const animationDelay = index * 0.1;
      return {
        left: `${left}%`,
        animationDelay: `${animationDelay}s`
      };
    };

    onMounted(() => {
      reactionsUnsubscribe = reactionsService.subscribeToReactions(props.roomId, (reaction) => {
        handleReaction(reaction);
      });
    });

    onUnmounted(() => {
      if (reactionsUnsubscribe && typeof reactionsUnsubscribe === 'function') {
        reactionsUnsubscribe();
      }
    });

    return {
      activeReactions,
      reactionsDisplay,
      availableReactions,
      sendReaction,
      getReactionStyle
    };
  }
};
</script>

<style scoped>
.reactions-overlay {
  position: relative;
}

.reactions-panel {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-md);
  box-shadow: var(--shadow-md);
}

.reactions-panel h3 {
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-lg);
}

.reaction-buttons {
  display: flex;
  gap: var(--spacing-sm);
  flex-wrap: wrap;
}

.reaction-btn {
  background-color: var(--bg-tertiary);
  border: none;
  border-radius: var(--border-radius);
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: var(--font-size-xl);
  cursor: pointer;
  transition: transform var(--transition-fast), background-color var(--transition-fast);
}

.reaction-btn:hover:not(:disabled) {
  transform: scale(1.2);
  background-color: var(--bg-hover);
}

.reaction-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.reactions-display {
  position: relative;
  height: 200px;
  margin-top: var(--spacing-md);
  pointer-events: none;
  overflow: hidden;
}

.reaction-bubble {
  position: absolute;
  font-size: var(--font-size-xxl);
  animation: floatUp 3s ease-out forwards;
  pointer-events: none;
}

@keyframes floatUp {
  0% {
    transform: translateY(0) scale(0);
    opacity: 0;
  }
  10% {
    transform: translateY(-20px) scale(1);
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-200px) scale(0.5);
    opacity: 0;
  }
}
</style>

