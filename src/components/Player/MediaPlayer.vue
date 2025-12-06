<template>
  <div class="media-player-container">
    <div class="player-wrapper">
      <video 
        v-if="isVideo"
        ref="mediaElement"
        :src="mediaUrl"
        class="media-element"
        @loadedmetadata="onLoadedMetadata"
        @timeupdate="onTimeUpdate"
        @play="onPlay"
        @pause="onPause"
        @ended="onEnded"
        @waiting="onWaiting"
        @canplay="onCanPlay"
      ></video>
      <audio 
        v-else
        ref="mediaElement"
        :src="mediaUrl"
        class="media-element"
        @loadedmetadata="onLoadedMetadata"
        @timeupdate="onTimeUpdate"
        @play="onPlay"
        @pause="onPause"
        @ended="onEnded"
        @waiting="onWaiting"
        @canplay="onCanPlay"
      ></audio>
    </div>
    
    <PlayerControls
      :is-playing="isPlaying"
      :current-time="currentTime"
      :duration="duration"
      :buffering="buffering"
      :is-master="isMaster"
      @play="handlePlay"
      @pause="handlePause"
      @seek="handleSeek"
      @volume-change="handleVolumeChange"
    />
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { syncService } from '../../services/sync';
import { driftDetectionService } from '../../services/driftDetection';
import PlayerControls from './PlayerControls.vue';

export default {
  name: 'MediaPlayer',
  components: {
    PlayerControls
  },
  props: {
    mediaUrl: {
      type: String,
      required: true
    },
    mediaType: {
      type: String,
      required: true
    },
    roomId: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    },
    isMaster: {
      type: Boolean,
      default: false
    }
  },
  setup(props) {
    const mediaElement = ref(null);
    const isPlaying = ref(false);
    const currentTime = ref(0);
    const duration = ref(0);
    const buffering = ref(false);
    let syncUnsubscribe = null;
    let lastSyncTime = 0;
    const SYNC_INTERVAL = 2000; // 2 seconds

    const isVideo = computed(() => {
      return props.mediaType.startsWith('video/');
    });

    const onLoadedMetadata = () => {
      if (mediaElement.value) {
        duration.value = mediaElement.value.duration;
      }
    };

    const onTimeUpdate = () => {
      if (mediaElement.value) {
        currentTime.value = mediaElement.value.currentTime;
        
        // Master sends sync updates periodically
        if (props.isMaster && Date.now() - lastSyncTime > SYNC_INTERVAL) {
          syncService.updatePlaybackState({
            isPlaying: isPlaying.value,
            currentTime: currentTime.value
          });
          lastSyncTime = Date.now();
        }
      }
    };

    const onPlay = () => {
      isPlaying.value = true;
      if (props.isMaster) {
        syncService.updatePlaybackState({
          isPlaying: true,
          currentTime: currentTime.value
        });
      }
    };

    const onPause = () => {
      isPlaying.value = false;
      if (props.isMaster) {
        syncService.updatePlaybackState({
          isPlaying: false,
          currentTime: currentTime.value
        });
      }
    };

    const onEnded = () => {
      isPlaying.value = false;
      if (props.isMaster) {
        syncService.updatePlaybackState({
          isPlaying: false,
          currentTime: 0
        });
      }
    };

    const onWaiting = () => {
      buffering.value = true;
    };

    const onCanPlay = () => {
      buffering.value = false;
    };

    const handlePlay = () => {
      if (mediaElement.value) {
        mediaElement.value.play();
      }
    };

    const handlePause = () => {
      if (mediaElement.value) {
        mediaElement.value.pause();
      }
    };

    const handleSeek = (time) => {
      if (mediaElement.value) {
        mediaElement.value.currentTime = time;
        currentTime.value = time;
        if (props.isMaster) {
          syncService.updatePlaybackState({
            isPlaying: isPlaying.value,
            currentTime: time
          });
        }
      }
    };

    const handleVolumeChange = (volume) => {
      if (mediaElement.value) {
        mediaElement.value.volume = volume;
      }
    };

    const applySyncState = (state) => {
      if (!mediaElement.value || props.isMaster) return;

      const timeDiff = Math.abs(mediaElement.value.currentTime - state.currentTime);
      
      // Only apply if difference is significant (> 0.5 seconds)
      if (timeDiff > 0.5) {
        mediaElement.value.currentTime = state.currentTime;
      }

      // Sync play/pause state
      if (state.isPlaying && mediaElement.value.paused) {
        mediaElement.value.play().catch(() => {
          // Auto-play may be blocked by browser
        });
      } else if (!state.isPlaying && !mediaElement.value.paused) {
        mediaElement.value.pause();
      }
    };

    const handleDrift = (driftData) => {
      if (!mediaElement.value || props.isMaster) return;
      
      // Smooth correction
      const correction = driftData.correction;
      if (Math.abs(correction) > 0.5) {
        mediaElement.value.currentTime = driftData.masterTime;
      }
    };

    onMounted(() => {
      // Initialize sync service
      syncService.initialize(props.roomId, props.userId, props.isMaster);

      // Subscribe to playback state changes (for non-master clients)
      if (!props.isMaster) {
        syncUnsubscribe = syncService.subscribeToPlaybackState((state) => {
          applySyncState(state);
        });

        // Start drift detection
        driftDetectionService.start(
          props.roomId,
          props.userId,
          () => mediaElement.value?.currentTime || 0,
          handleDrift
        );
      }

      // Calculate network latency
      syncService.calculateNetworkLatency();
    });

    onUnmounted(() => {
      if (syncUnsubscribe) {
        syncUnsubscribe();
      }
      driftDetectionService.stop();
      syncService.cleanup();
    });

    return {
      mediaElement,
      isPlaying,
      currentTime,
      duration,
      buffering,
      isVideo,
      onLoadedMetadata,
      onTimeUpdate,
      onPlay,
      onPause,
      onEnded,
      onWaiting,
      onCanPlay,
      handlePlay,
      handlePause,
      handleSeek,
      handleVolumeChange
    };
  }
};
</script>

<style scoped>
.media-player-container {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.player-wrapper {
  position: relative;
  width: 100%;
  background-color: #000;
  aspect-ratio: 16 / 9;
}

.media-element {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

@media (max-width: 768px) {
  .player-wrapper {
    aspect-ratio: 4 / 3;
  }
}
</style>

