<template>
  <div class="dashboard">
    <header class="dashboard-header">
      <h1>Dashboard</h1>
      <div class="user-info">
        <span>Welcome, {{ authStore.user?.displayName }}</span>
        <button @click="handleLogout" class="btn btn-secondary">Logout</button>
      </div>
    </header>

    <div class="dashboard-content">
      <div class="tabs">
        <button 
          @click="activeTab = 'rooms'" 
          :class="['tab', { active: activeTab === 'rooms' }]"
        >
          Rooms
        </button>
        <button 
          @click="activeTab = 'media'" 
          :class="['tab', { active: activeTab === 'media' }]"
          v-if="!authStore.isGuest"
        >
          My Media
        </button>
      </div>

      <div class="tab-content">
        <!-- Rooms Tab -->
        <div v-if="activeTab === 'rooms'" class="rooms-section">
          <div class="section-header">
            <h2>My Rooms</h2>
            <button @click="showCreateRoom = true" class="btn btn-primary" v-if="!authStore.isGuest">
              Create Room
            </button>
          </div>

          <div v-if="loading" class="loading">Loading rooms...</div>
          <div v-else-if="rooms.length === 0" class="empty-state">
            <p>No rooms yet. Create one to get started!</p>
          </div>
          <div v-else class="rooms-grid">
            <div 
              v-for="room in rooms" 
              :key="room.roomId" 
              class="room-card"
              @click="joinRoom(room.roomId)"
            >
              <h3>{{ room.roomName }}</h3>
              <p class="room-meta">
                Created {{ formatDate(room.createdAt) }}
              </p>
              <p class="participants">
                {{ Object.keys(room.participants || {}).length }} participant(s)
              </p>
            </div>
          </div>
        </div>

        <!-- Media Tab -->
        <div v-if="activeTab === 'media' && !authStore.isGuest" class="media-section">
          <div class="section-header">
            <h2>My Media Library</h2>
            <button @click="showUpload = true" class="btn btn-primary">
              Upload Media
            </button>
          </div>

          <div v-if="mediaLoading" class="loading">Loading media...</div>
          <div v-else-if="mediaFiles.length === 0" class="empty-state">
            <p>No media files yet. Upload one to get started!</p>
          </div>
          <div v-else class="media-grid">
            <div 
              v-for="file in mediaFiles" 
              :key="file.fileId" 
              class="media-card"
            >
              <div class="media-info">
                <h4>{{ file.fileName }}</h4>
                <p class="file-meta">
                  {{ formatFileSize(file.fileSize) }} • {{ formatDate(file.uploadDate) }}
                </p>
              </div>
              <div class="media-actions">
                <button @click.stop="downloadFile(file.fileId)" class="btn btn-primary btn-sm">
                  Download
                </button>
                <button @click.stop="deleteFile(file.fileId)" class="btn btn-danger btn-sm">
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create Room Modal -->
    <div v-if="showCreateRoom" class="modal-overlay" @click="showCreateRoom = false">
      <div class="modal" @click.stop>
        <h2>Create New Room</h2>
        <input 
          v-model="newRoomName" 
          type="text" 
          placeholder="Room name (optional)" 
          class="input"
        />
        <div class="modal-actions">
          <button @click="createRoom" class="btn btn-primary">Create</button>
          <button @click="showCreateRoom = false" class="btn btn-secondary">Cancel</button>
        </div>
      </div>
    </div>

    <!-- Upload Modal -->
    <MediaUpload 
      v-if="showUpload" 
      @close="showUpload = false"
      @uploaded="handleMediaUploaded"
    />
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { roomsService } from '../services/rooms';
import { storageService } from '../services/storage';
import { downloadService } from '../services/download';
import MediaUpload from '../components/Upload/MediaUpload.vue';

export default {
  name: 'DashboardView',
  components: {
    MediaUpload
  },
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();
    const activeTab = ref('rooms');
    const rooms = ref([]);
    const mediaFiles = ref([]);
    const loading = ref(false);
    const mediaLoading = ref(false);
    const showCreateRoom = ref(false);
    const showUpload = ref(false);
    const newRoomName = ref('');

    const loadRooms = async () => {
      if (!authStore.user) return;
      
      loading.value = true;
      try {
        rooms.value = await roomsService.getUserRooms(authStore.user.uid);
      } catch (error) {
        alert('Failed to load rooms: ' + error.message);
      } finally {
        loading.value = false;
      }
    };

    const loadMedia = async () => {
      if (!authStore.user || authStore.isGuest) return;
      
      mediaLoading.value = true;
      try {
        mediaFiles.value = await storageService.getUserMediaFiles(authStore.user.uid);
      } catch (error) {
        alert('Failed to load media: ' + error.message);
      } finally {
        mediaLoading.value = false;
      }
    };

    const createRoom = async () => {
      if (!authStore.user) return;
      
      try {
        const roomId = await roomsService.createRoom(
          authStore.user.uid,
          newRoomName.value || null
        );
        showCreateRoom.value = false;
        newRoomName.value = '';
        await loadRooms();
        router.push(`/room/${roomId}`);
      } catch (error) {
        alert('Failed to create room: ' + error.message);
      }
    };

    const joinRoom = (roomId) => {
      router.push(`/room/${roomId}`);
    };

    const downloadFile = async (fileId) => {
      try {
        await downloadService.downloadFile(fileId, authStore.user.uid);
      } catch (error) {
        alert('Failed to download file: ' + error.message);
      }
    };

    const deleteFile = async (fileId) => {
      if (!confirm('Are you sure you want to delete this file?')) return;
      
      try {
        await storageService.deleteFile(fileId, authStore.user.uid);
        await loadMedia();
      } catch (error) {
        alert('Failed to delete file: ' + error.message);
      }
    };

    const handleMediaUploaded = () => {
      loadMedia();
    };

    const handleLogout = async () => {
      try {
        await authStore.logout();
        router.push('/');
      } catch (error) {
        alert('Failed to logout: ' + error.message);
      }
    };

    const formatDate = (timestamp) => {
      return new Date(timestamp).toLocaleDateString();
    };

    const formatFileSize = (bytes) => {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
      if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
      return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    };

    onMounted(() => {
      loadRooms();
      if (!authStore.isGuest) {
        loadMedia();
      }
    });

    return {
      authStore,
      activeTab,
      rooms,
      mediaFiles,
      loading,
      mediaLoading,
      showCreateRoom,
      showUpload,
      newRoomName,
      createRoom,
      joinRoom,
      downloadFile,
      deleteFile,
      handleMediaUploaded,
      handleLogout,
      formatDate,
      formatFileSize
    };
  }
};
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
  background-color: var(--bg-primary);
}

.dashboard-header {
  background-color: var(--bg-secondary);
  padding: var(--spacing-lg);
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: var(--shadow-md);
}

.user-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.dashboard-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--spacing-lg);
}

.tabs {
  display: flex;
  gap: var(--spacing-sm);
  margin-bottom: var(--spacing-lg);
  border-bottom: 2px solid var(--border-color);
}

.tab {
  padding: var(--spacing-md) var(--spacing-lg);
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: var(--font-size-md);
  transition: all var(--transition-fast);
}

.tab:hover {
  color: var(--text-primary);
}

.tab.active {
  color: var(--primary);
  border-bottom-color: var(--primary);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-lg);
}

.loading, .empty-state {
  text-align: center;
  padding: var(--spacing-xl);
  color: var(--text-secondary);
}

.rooms-grid, .media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--spacing-lg);
}

.room-card, .media-card {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-lg);
  cursor: pointer;
  transition: transform var(--transition-fast), box-shadow var(--transition-fast);
}

.room-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.room-card h3 {
  margin-bottom: var(--spacing-sm);
  color: var(--primary);
}

.room-meta, .file-meta {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-sm);
}

.participants {
  font-size: var(--font-size-sm);
  color: var(--text-muted);
}

.media-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: default;
}

.media-info h4 {
  margin-bottom: var(--spacing-xs);
}

.media-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.btn-sm {
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: var(--font-size-sm);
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
  min-width: 400px;
  max-width: 90%;
}

.modal h2 {
  margin-bottom: var(--spacing-lg);
}

.modal-actions {
  display: flex;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    gap: var(--spacing-md);
    align-items: flex-start;
  }
  
  .rooms-grid, .media-grid {
    grid-template-columns: 1fr;
  }
  
  .modal {
    min-width: auto;
    width: 90%;
  }
}
</style>

