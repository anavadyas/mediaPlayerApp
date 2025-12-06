import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { getStorage } from 'firebase/storage';

// Firebase configuration
// TODO: Replace with your actual Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyDvm85L91-1mEOnFEL6a7TlWAg4o8jQLOk",
    authDomain: "syncstream-dev.firebaseapp.com",
    databaseURL: "https://syncstream-dev-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "syncstream-dev",
    storageBucket: "syncstream-dev.firebasestorage.app",
    messagingSenderId: "965303354556",
    appId: "1:965303354556:web:2e66d45cc35e1d84c13cb9",
    measurementId: "G-WBY0CMWMC5"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const database = getDatabase(app);
export const storage = getStorage(app);

export default app;

