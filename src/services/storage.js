import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import { ref as dbRef, push, set, get, remove } from 'firebase/database';
import { storage, database } from './firebase';

class StorageService {
  async uploadFile(file, userId) {
    return new Promise((resolve, reject) => {
      // Validate file type
      const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg'];
      if (!validTypes.includes(file.type)) {
        reject(new Error('Invalid file type. Please upload video or audio files only.'));
        return;
      }

      // Validate file size (max 500MB)
      const maxSize = 500 * 1024 * 1024; // 500MB
      if (file.size > maxSize) {
        reject(new Error('File size exceeds 500MB limit.'));
        return;
      }

      // Create storage reference
      const timestamp = Date.now();
      const fileName = `${userId}/${timestamp}_${file.name}`;
      const storageRef = ref(storage, `mediaFiles/${fileName}`);

      // Upload file
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        () => {
          // Progress tracking can be handled by the component
          // const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        },
        (error) => {
          reject(new Error('Upload failed: ' + error.message));
        },
        async () => {
          try {
            // Get download URL
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);

            // Create file metadata in database
            const fileId = push(dbRef(database, 'mediaFiles')).key;
            const fileData = {
              ownerId: userId,
              fileName: file.name,
              fileType: file.type,
              fileSize: file.size,
              uploadDate: Date.now(),
              storagePath: fileName,
              downloadURL: downloadURL
            };

            await set(dbRef(database, `mediaFiles/${fileId}`), fileData);
            
            // Add reference to user's media files
            await set(dbRef(database, `users/${userId}/mediaFiles/${fileId}`), true);

            resolve({
              fileId,
              ...fileData
            });
          } catch (error) {
            reject(new Error('Failed to save file metadata: ' + error.message));
          }
        }
      );
    });
  }

  async getUserMediaFiles(userId) {
    try {
      const userMediaRef = dbRef(database, `users/${userId}/mediaFiles`);
      const snapshot = await get(userMediaRef);
      
      if (!snapshot.exists()) {
        return [];
      }

      const fileIds = Object.keys(snapshot.val());
      const files = [];

      for (const fileId of fileIds) {
        const fileRef = dbRef(database, `mediaFiles/${fileId}`);
        const fileSnapshot = await get(fileRef);
        if (fileSnapshot.exists()) {
          files.push({
            fileId,
            ...fileSnapshot.val()
          });
        }
      }

      return files.sort((a, b) => b.uploadDate - a.uploadDate);
    } catch (error) {
      throw new Error('Failed to fetch media files: ' + error.message);
    }
  }

  async deleteFile(fileId, userId) {
    try {
      // Verify ownership
      const fileRef = dbRef(database, `mediaFiles/${fileId}`);
      const snapshot = await get(fileRef);
      
      if (!snapshot.exists()) {
        throw new Error('File not found');
      }

      const fileData = snapshot.val();
      if (fileData.ownerId !== userId) {
        throw new Error('You do not have permission to delete this file');
      }

      // Delete from storage
      const storageRef = ref(storage, `mediaFiles/${fileData.storagePath}`);
      await deleteObject(storageRef);

      // Delete from database
      await remove(dbRef(database, `mediaFiles/${fileId}`));
      await remove(dbRef(database, `users/${userId}/mediaFiles/${fileId}`));

      return true;
    } catch (error) {
      throw new Error('Failed to delete file: ' + error.message);
    }
  }

  async getFileMetadata(fileId) {
    try {
      const fileRef = dbRef(database, `mediaFiles/${fileId}`);
      const snapshot = await get(fileRef);
      
      if (!snapshot.exists()) {
        throw new Error('File not found');
      }

      return {
        fileId,
        ...snapshot.val()
      };
    } catch (error) {
      throw new Error('Failed to fetch file metadata: ' + error.message);
    }
  }
}

export const storageService = new StorageService();

