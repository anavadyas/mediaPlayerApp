<template>
  <div class="modal-overlay" @click="$emit('close')">
    <div class="modal" @click.stop>
      <h2>Upload Media</h2>
      
      <div class="upload-area" 
           @drop="handleDrop"
           @dragover.prevent
           @dragenter.prevent
           :class="{ 'drag-over': isDragging }"
      >
        <input 
          ref="fileInput"
          type="file" 
          accept="video/*,audio/*"
          @change="handleFileSelect"
          style="display: none"
        />
        <div v-if="!uploading && !uploaded" class="upload-prompt">
          <p>Drag and drop your media file here</p>
          <p class="text-muted">or</p>
          <button @click="$refs.fileInput.click()" class="btn btn-primary">
            Browse Files
          </button>
          <p class="file-info">Supported: MP4, WebM, OGG, MP3, WAV (Max 500MB)</p>
        </div>
        
        <div v-if="selectedFile && !uploading && !uploaded" class="file-preview">
          <p><strong>Selected:</strong> {{ selectedFile.name }}</p>
          <p class="file-size">{{ formatFileSize(selectedFile.size) }}</p>
          <div class="upload-actions">
            <button @click="uploadFile" class="btn btn-primary">Upload</button>
            <button @click="clearSelection" class="btn btn-secondary">Cancel</button>
          </div>
        </div>

        <div v-if="uploading" class="upload-progress">
          <p>Uploading... {{ uploadProgress }}%</p>
          <div class="progress-bar">
            <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
          </div>
        </div>

        <div v-if="uploaded" class="upload-success">
          <p>✓ Upload successful!</p>
          <button @click="reset" class="btn btn-primary">Upload Another</button>
          <button @click="$emit('close')" class="btn btn-secondary">Close</button>
        </div>
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import { useAuthStore } from '../../stores/auth';
import { storageService } from '../../services/storage';

export default {
  name: 'MediaUpload',
  emits: ['close', 'uploaded'],
  setup(props, { emit }) {
    const authStore = useAuthStore();
    const fileInput = ref(null);
    const selectedFile = ref(null);
    const uploading = ref(false);
    const uploaded = ref(false);
    const uploadProgress = ref(0);
    const error = ref(null);
    const isDragging = ref(false);

    const handleFileSelect = (event) => {
      const file = event.target.files[0];
      if (file) {
        selectedFile.value = file;
        error.value = null;
      }
    };

    const handleDrop = (event) => {
      event.preventDefault();
      isDragging.value = false;
      const file = event.dataTransfer.files[0];
      if (file) {
        selectedFile.value = file;
        error.value = null;
      }
    };

    const clearSelection = () => {
      selectedFile.value = null;
      if (fileInput.value) {
        fileInput.value.value = '';
      }
    };

    const reset = () => {
      selectedFile.value = null;
      uploading.value = false;
      uploaded.value = false;
      uploadProgress.value = 0;
      error.value = null;
      if (fileInput.value) {
        fileInput.value.value = '';
      }
    };

    const uploadFile = async () => {
      if (!selectedFile.value || !authStore.user) return;

      uploading.value = true;
      error.value = null;
      uploadProgress.value = 0;

      try {
        // Note: storageService.uploadFile doesn't currently support progress callbacks
        // This would need to be enhanced to track upload progress
        await storageService.uploadFile(selectedFile.value, authStore.user.uid);
        uploaded.value = true;
        uploadProgress.value = 100;
        emit('uploaded');
      } catch (err) {
        error.value = err.message;
        uploading.value = false;
      }
    };

    const formatFileSize = (bytes) => {
      if (bytes < 1024) return bytes + ' B';
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
      if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
      return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
    };

    return {
      fileInput,
      selectedFile,
      uploading,
      uploaded,
      uploadProgress,
      error,
      isDragging,
      handleFileSelect,
      handleDrop,
      clearSelection,
      reset,
      uploadFile,
      formatFileSize
    };
  }
};
</script>

<style scoped>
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
}

.upload-area {
  border: 2px dashed var(--border-color);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  text-align: center;
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color var(--transition-fast);
}

.upload-area.drag-over {
  border-color: var(--primary);
  background-color: rgba(74, 144, 226, 0.1);
}

.upload-prompt p {
  margin-bottom: var(--spacing-md);
}

.file-info {
  font-size: var(--font-size-sm);
  color: var(--text-muted);
  margin-top: var(--spacing-md);
}

.file-preview {
  width: 100%;
}

.file-size {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  margin-bottom: var(--spacing-lg);
}

.upload-actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
}

.upload-progress {
  width: 100%;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background-color: var(--bg-tertiary);
  border-radius: var(--border-radius);
  overflow: hidden;
  margin-top: var(--spacing-md);
}

.progress-fill {
  height: 100%;
  background-color: var(--primary);
  transition: width var(--transition-normal);
}

.upload-success {
  text-align: center;
}

.upload-success p {
  color: var(--success);
  font-size: var(--font-size-lg);
  margin-bottom: var(--spacing-lg);
}

.error-message {
  background-color: rgba(231, 76, 60, 0.2);
  color: var(--error);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
  margin-top: var(--spacing-md);
  font-size: var(--font-size-sm);
}

@media (max-width: 768px) {
  .modal {
    min-width: auto;
    width: 90%;
  }
}
</style>

