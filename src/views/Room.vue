<template>
  <div class="room-view">
    <header class="room-header">
      <div class="room-info">
        <h1>{{ room?.roomName || 'Loading...' }}</h1>
        <p v-if="room">{{ Object.keys(room.participants || {}).length }} participant(s)</p>
      </div>
      <div class="room-actions">
        <button 
          v-if="room && room.currentMedia" 
          @click="downloadCurrentMedia" 
          class="btn btn-primary"
        >
          Download Media
        </button>
        <button @click="goToDashboard" class="btn btn-secondary">Back to Dashboard</button>
      </div>
    </header>

    <div class="room-content">
      <div class="player-section">
        <MediaPlayer 
          v-if="room && room.currentMedia"
          :media-url="room.currentMedia.downloadURL"
          :media-type="room.currentMedia.fileType"
          :room-id="roomId"
          :user-id="userId"
          :is-master="isMaster"
        />
        <div v-else class="no-media">
          <p>No media selected. {{ isMaster ? 'Select a media file to play.' : 'Waiting for media...' }}</p>
          <button 
            v-if="isMaster && !authStore.isGuest" 
            @click="showMediaSelector = true" 
            class="btn btn-primary"
          >
            Select Media
          </button>
        </div>
      </div>

      <div class="sidebar">
        <ChatPanel :room-id="roomId" :user-id="userId" :username="username" />
        <ReactionOverlay 
          :room-id="roomId" 
          :user-id="userId"
          v-if="room && room.currentMedia"
        />
      </div>
    </div>

    <!-- Media Selector Modal -->
    <div v-if="showMediaSelector" class="modal-overlay" @click="showMediaSelector = false">
      <div class="modal" @click.stop>
        <h2>Select Media</h2>
        <div v-if="mediaLoading" class="loading">Loading media...</div>
        <div v-else-if="availableMedia.length === 0" class="empty-state">
          <p>No media files available. Upload some media first!</p>
        </div>
        <div v-else class="media-list">
          <div 
            v-for="file in availableMedia" 
            :key="file.fileId"
            class="media-item"
            @click="selectMedia(file)"
          >
            <h4>{{ file.fileName }}</h4>
            <p class="file-meta">{{ formatFileSize(file.fileSize) }}</p>
          </div>
        </div>
        <div class="modal-actions">
          <button @click="showMediaSelector = false" class="btn btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { roomsService } from '../services/rooms';
import { storageService } from '../services/storage';
import { downloadService } from '../services/download';
import MediaPlayer from '../components/Player/MediaPlayer.vue';
import ChatPanel from '../components/Chat/ChatPanel.vue';
import ReactionOverlay from '../components/Reactions/ReactionOverlay.vue';

export default {
  name: 'RoomView',
  components: {
    MediaPlayer,
    ChatPanel,
    ReactionOverlay
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const authStore = useAuthStore();
    const roomId = route.params.roomId;
    const room = ref(null);
    const showMediaSelector = ref(false);
    const availableMedia = ref([]);
    const mediaLoading = ref(false);
    let roomUnsubscribe = null;

    const userId = computed(() => authStore.user?.uid);
    const username = computed(() => authStore.user?.displayName || 'Guest');
    const isMaster = computed(() => room.value?.ownerId === userId.value);

    const loadRoom = async () => {
      try {
        const roomData = await roomsService.getRoom(roomId);
        room.value = roomData;
        
        // Join room if not already a participant
        if (userId.value && !roomData.participants?.[userId.value]) {
          await roomsService.joinRoom(roomId, userId.value, authStore.isGuest);
        }
      } catch (error) {
        alert('Failed to load room: ' + error.message);
        router.push('/dashboard');
      }
    };

    const subscribeToRoom = () => {
      roomUnsubscribe = roomsService.subscribeToRoom(roomId, (roomData) => {
        if (roomData) {
          room.value = roomData;
        } else {
          alert('Room not found');
          router.push('/dashboard');
        }
      });
    };

    const loadAvailableMedia = async () => {
      if (authStore.isGuest) return;
      
      mediaLoading.value = true;
      try {
        availableMedia.value = await storageService.getUserMediaFiles(userId.value);
      } catch (error) {
        alert('Failed to load media: ' + error.message);
      } finally {
        mediaLoading.value = false;
      }
    };

    const selectMedia = async (file) => {
      try {
        await roomsService.setCurrentMedia(roomId, {
          fileId: file.fileId,
          downloadURL: file.downloadURL,
          fileType: file.fileType,
          fileName: file.fileName,
          metadata: {
            size: file.fileSize,
            uploadDate: file.uploadDate
          }
        });
        showMediaSelector.value = false;
      } catch (error) {
        alert('Failed to select media: ' + error.message);
      }
    };

    const downloadCurrentMedia = async () => {
      if (!room.value?.currentMedia || !userId.value) return;
      
      try {
        await downloadService.downloadFile(
          room.value.currentMedia.fileId,
          userId.value,
          roomId
        );
      } catch (error) {
        alert('Failed to download: ' + error.message);
      }
    };

    const goToDashboard = () => {
      router.push('/dashboard');
    };

    const formatFileSize = (bytes) => {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
      if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
      return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    };

    onMounted(async () => {
      if (!authStore.user) {
        router.push({ name: 'Login', query: { redirect: route.fullPath } });
        return;
      }

      await loadRoom();
      subscribeToRoom();
      
      if (!authStore.isGuest) {
        loadAvailableMedia();
      }
    });

    onUnmounted(() => {
      if (roomUnsubscribe) {
        roomUnsubscribe();
      }
    });

    return {
      room,
      roomId,
      userId,
      username,
      isMaster,
      authStore,
      showMediaSelector,
      availableMedia,
      mediaLoading,
      selectMedia,
      downloadCurrentMedia,
      goToDashboard,
      formatFileSize
    };
  }
};
</script>

<style scoped>
.room-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-primary);
}

.room-header {
  background-color: var(--bg-secondary);
  padding: var(--spacing-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: var(--shadow-md);
}

.room-info h1 {
  margin-bottom: var(--spacing-xs);
}

.room-info p {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}

.room-content {
  flex: 1;
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: var(--spacing-lg);
  padding: var(--spacing-lg);
  max-width: 1600px;
  margin: 0 auto;
  width: 100%;
}

.player-section {
  min-height: 400px;
}

.no-media {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  min-width: 500px;
  max-width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.media-list {
  max-height: 400px;
  overflow-y: auto;
  margin: var(--spacing-lg) 0;
}

.media-item {
  background-color: var(--bg-tertiary);
  border-radius: var(--border-radius);
  padding: var(--spacing-md);
  margin-bottom: var(--spacing-sm);
  cursor: pointer;
  transition: background-color var(--transition-fast);
}

.media-item:hover {
  background-color: var(--bg-hover);
}

.media-item h4 {
  margin-bottom: var(--spacing-xs);
}

.file-meta {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

@media (max-width: 1024px) {
  .room-content {
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    order: -1;
  }
}
</style>

