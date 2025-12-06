<template>
  <div class="player-controls">
    <div class="controls-top">
      <div class="time-display">
        <span>{{ formatTime(currentTime) }}</span>
        <span class="separator">/</span>
        <span>{{ formatTime(duration) }}</span>
      </div>
      <div v-if="buffering" class="buffering-indicator">
        Buffering...
      </div>
      <div v-if="isMaster" class="master-badge">
        Master
      </div>
    </div>

    <div class="progress-container">
      <input
        type="range"
        class="progress-slider"
        :min="0"
        :max="duration || 0"
        :value="currentTime"
        @input="handleSeek"
        :disabled="!duration"
      />
    </div>

    <div class="controls-bottom">
      <div class="controls-left">
        <button 
          @click="handlePlayPause" 
          class="control-btn"
          :disabled="!duration"
        >
          {{ isPlaying ? '⏸' : '▶' }}
        </button>
        <div class="volume-control">
          <span>🔊</span>
          <input
            type="range"
            class="volume-slider"
            :min="0"
            :max="1"
            :step="0.1"
            :value="volume"
            @input="handleVolumeChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';

export default {
  name: 'PlayerControls',
  props: {
    isPlaying: {
      type: Boolean,
      default: false
    },
    currentTime: {
      type: Number,
      default: 0
    },
    duration: {
      type: Number,
      default: 0
    },
    buffering: {
      type: Boolean,
      default: false
    },
    isMaster: {
      type: Boolean,
      default: false
    }
  },
  emits: ['play', 'pause', 'seek', 'volume-change'],
  setup(props, { emit }) {
    const volume = ref(1);

    const handlePlayPause = () => {
      if (props.isPlaying) {
        emit('pause');
      } else {
        emit('play');
      }
    };

    const handleSeek = (event) => {
      const time = parseFloat(event.target.value);
      emit('seek', time);
    };

    const handleVolumeChange = (event) => {
      volume.value = parseFloat(event.target.value);
      emit('volume-change', volume.value);
    };

    const formatTime = (seconds) => {
      if (!seconds || isNaN(seconds)) return '0:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return {
      volume,
      handlePlayPause,
      handleSeek,
      handleVolumeChange,
      formatTime
    };
  }
};
</script>

<style scoped>
.player-controls {
  background-color: var(--bg-tertiary);
  padding: var(--spacing-md);
}

.controls-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-sm);
}

.time-display {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  font-family: monospace;
}

.separator {
  margin: 0 var(--spacing-xs);
  color: var(--text-muted);
}

.buffering-indicator {
  font-size: var(--font-size-sm);
  color: var(--primary);
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.master-badge {
  background-color: var(--primary);
  color: white;
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-xs);
  font-weight: 600;
}

.progress-container {
  margin-bottom: var(--spacing-md);
}

.progress-slider {
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: var(--bg-secondary);
  outline: none;
  -webkit-appearance: none;
}

.progress-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--primary);
  cursor: pointer;
}

.progress-slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--primary);
  cursor: pointer;
  border: none;
}

.controls-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.controls-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.control-btn {
  background: none;
  border: none;
  color: var(--text-primary);
  font-size: var(--font-size-xl);
  cursor: pointer;
  padding: var(--spacing-sm);
  transition: transform var(--transition-fast);
}

.control-btn:hover:not(:disabled) {
  transform: scale(1.1);
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
}

.volume-slider {
  width: 100px;
  height: 4px;
  border-radius: 2px;
  background: var(--bg-secondary);
  outline: none;
  -webkit-appearance: none;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--primary);
  cursor: pointer;
}

.volume-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--primary);
  cursor: pointer;
  border: none;
}
</style>

