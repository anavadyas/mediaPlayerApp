import { ref as dbRef, get } from 'firebase/database';
import { getDownloadURL } from 'firebase/storage';
import { ref as storageRef } from 'firebase/storage';
import { storage, database } from './firebase';
import { storageService } from './storage';

class DownloadService {
  async downloadFile(fileId, userId, roomId = null) {
    try {
      // Get file metadata
      const fileMetadata = await storageService.getFileMetadata(fileId);

      // Check permissions
      const hasPermission = await this.checkDownloadPermission(
        fileMetadata,
        userId,
        roomId
      );

      if (!hasPermission) {
        throw new Error('You do not have permission to download this file');
      }

      // Get download URL
      const downloadURL = fileMetadata.downloadURL || 
        await getDownloadURL(storageRef(storage, `mediaFiles/${fileMetadata.storagePath}`));

      // Trigger browser download
      const link = document.createElement('a');
      link.href = downloadURL;
      link.download = fileMetadata.fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      return true;
    } catch (error) {
      throw new Error('Failed to download file: ' + error.message);
    }
  }

  async checkDownloadPermission(fileMetadata, userId, roomId) {
    // Owner can always download
    if (fileMetadata.ownerId === userId) {
      return true;
    }

    // If in a room, check if user is a participant
    if (roomId) {
      try {
        const roomRef = dbRef(database, `rooms/${roomId}/participants/${userId}`);
        const snapshot = await get(roomRef);
        return snapshot.exists();
      } catch (error) {
        return false;
      }
    }

    return false;
  }
}

export const downloadService = new DownloadService();

