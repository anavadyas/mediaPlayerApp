import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { ref, set, get } from 'firebase/database';
import { auth, database } from './firebase';

class AuthService {
  constructor() {
    this.currentUser = null;
    this.authStateListeners = [];
  }

  async login(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Get user data from database
      const userRef = ref(database, `users/${user.uid}`);
      const snapshot = await get(userRef);
      const userData = snapshot.exists() ? snapshot.val() : null;
      
      return {
        uid: user.uid,
        email: user.email,
        displayName: userData?.displayName || user.email?.split('@')[0],
        isGuest: false
      };
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  async register(email, password, displayName) {
    try {
      // Create user account
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update Firebase Auth profile
      if (displayName) {
        await updateProfile(user, { displayName });
      }
      
      // Wait a bit for auth state to propagate
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Create user record in database
      try {
        const userRef = ref(database, `users/${user.uid}`);
        await set(userRef, {
          email: user.email,
          displayName: displayName || user.email?.split('@')[0],
          createdAt: Date.now()
        });
      } catch (dbError) {
        console.error('Database write error:', dbError);
        // If database write fails, still return user but log the error
        // The user account was created successfully
        throw new Error('Account created but failed to save profile. Please try logging in.');
      }
      
      return {
        uid: user.uid,
        email: user.email,
        displayName: displayName || user.email?.split('@')[0],
        isGuest: false
      };
    } catch (error) {
      console.error('Registration error:', error);
      // Check if it's a database error or auth error
      if (error.message.includes('Database write error') || error.message.includes('save profile')) {
        throw error;
      }
      throw new Error(this.getErrorMessage(error.code));
    }
  }

  async loginAsGuest(displayName) {
    // Generate a temporary guest ID
    const guestId = `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      uid: guestId,
      email: null,
      displayName: displayName || 'Guest',
      isGuest: true
    };
  }

  async logout() {
    try {
      await signOut(auth);
      this.currentUser = null;
    } catch (error) {
      console.error('Logout error:', error);
      throw new Error('Failed to logout');
    }
  }

  async getCurrentUser() {
    return new Promise((resolve) => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        unsubscribe();
        if (user) {
          try {
            const userRef = ref(database, `users/${user.uid}`);
            const snapshot = await get(userRef);
            const userData = snapshot.exists() ? snapshot.val() : null;
            
            this.currentUser = {
              uid: user.uid,
              email: user.email,
              displayName: userData?.displayName || user.displayName || user.email?.split('@')[0],
              isGuest: false
            };
            resolve(this.currentUser);
          } catch (error) {
            console.error('Error fetching user data:', error);
            // Return basic user info even if database read fails
            this.currentUser = {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || user.email?.split('@')[0],
              isGuest: false
            };
            resolve(this.currentUser);
          }
        } else {
          this.currentUser = null;
          resolve(null);
        }
      });
    });
  }

  getErrorMessage(errorCode) {
    const errorMessages = {
      'auth/user-not-found': 'No account found with this email',
      'auth/wrong-password': 'Incorrect password',
      'auth/email-already-in-use': 'Email is already registered',
      'auth/weak-password': 'Password should be at least 6 characters',
      'auth/invalid-email': 'Invalid email address',
      'auth/too-many-requests': 'Too many failed attempts. Please try again later',
      'auth/network-request-failed': 'Network error. Please check your connection',
      'auth/operation-not-allowed': 'This operation is not allowed',
      'PERMISSION_DENIED': 'Permission denied. Please check Firebase database rules',
      'permission-denied': 'Permission denied. Please check Firebase database rules'
    };
    
    // Handle database errors
    if (errorCode && (errorCode.includes('PERMISSION') || errorCode.includes('permission'))) {
      return 'Permission denied. Please check Firebase database rules';
    }
    
    return errorMessages[errorCode] || `Authentication failed: ${errorCode || 'Unknown error'}`;
  }
}

export const authService = new AuthService();