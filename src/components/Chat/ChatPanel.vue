<template>
  <div class="chat-panel">
    <div class="chat-header">
      <h3>Chat</h3>
    </div>
    <div class="chat-messages" ref="messagesContainer">
      <div 
        v-for="message in messages" 
        :key="message.messageId"
        class="message"
        :class="{ 'own-message': message.userId === userId }"
      >
        <div class="message-header">
          <span class="username">{{ message.username }}</span>
          <span class="timestamp">{{ formatTime(message.timestamp) }}</span>
        </div>
        <div class="message-content">{{ message.message }}</div>
      </div>
    </div>
    <div class="chat-input">
      <input
        v-model="messageText"
        type="text"
        placeholder="Type a message..."
        class="input"
        @keyup.enter="sendMessage"
        :disabled="!userId"
      />
      <button 
        @click="sendMessage" 
        class="btn btn-primary"
        :disabled="!messageText.trim() || !userId"
      >
        Send
      </button>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { chatService } from '../../services/chat';

export default {
  name: 'ChatPanel',
  props: {
    roomId: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    },
    username: {
      type: String,
      required: true
    }
  },
  setup(props) {
    const messages = ref([]);
    const messageText = ref('');
    const messagesContainer = ref(null);
    let chatUnsubscribe = null;

    const sendMessage = async () => {
      if (!messageText.value.trim() || !props.userId) return;

      try {
        await chatService.sendMessage(
          props.roomId,
          props.userId,
          props.username,
          messageText.value
        );
        messageText.value = '';
      } catch (error) {
        alert('Failed to send message: ' + error.message);
      }
    };

    const scrollToBottom = () => {
      nextTick(() => {
        if (messagesContainer.value) {
          messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
        }
      });
    };

    const formatTime = (timestamp) => {
      const date = new Date(timestamp);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    onMounted(() => {
      chatUnsubscribe = chatService.subscribeToMessages(props.roomId, (message) => {
        messages.value.push(message);
        scrollToBottom();
      });
    });

    onUnmounted(() => {
      if (chatUnsubscribe) {
        chatUnsubscribe();
      }
    });

    return {
      messages,
      messageText,
      messagesContainer,
      sendMessage,
      formatTime
    };
  }
};
</script>

<style scoped>
.chat-panel {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  display: flex;
  flex-direction: column;
  height: 500px;
  box-shadow: var(--shadow-md);
}

.chat-header {
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.chat-header h3 {
  margin: 0;
  font-size: var(--font-size-lg);
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-md);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.message {
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: var(--bg-tertiary);
  border-radius: var(--border-radius);
  max-width: 80%;
}

.message.own-message {
  align-self: flex-end;
  background-color: var(--primary);
  color: white;
}

.message-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--spacing-xs);
  font-size: var(--font-size-xs);
}

.username {
  font-weight: 600;
}

.timestamp {
  opacity: 0.7;
  margin-left: var(--spacing-sm);
}

.message-content {
  word-wrap: break-word;
}

.chat-input {
  display: flex;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

.chat-input .input {
  flex: 1;
}

@media (max-width: 768px) {
  .chat-panel {
    height: 300px;
  }
}
</style>

