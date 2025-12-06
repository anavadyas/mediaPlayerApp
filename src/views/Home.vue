<template>
  <div class="home">
    <div class="hero">
      <h1>Media Player Sync Platform</h1>
      <p class="subtitle">Synchronized media playback for shared viewing experiences</p>
      
      <div class="actions" v-if="!authStore.isAuthenticated">
        <router-link to="/login" class="btn btn-primary">Login</router-link>
        <router-link to="/register" class="btn btn-secondary">Register</router-link>
        <button @click="enterAsGuest" class="btn btn-secondary">Enter as Guest</button>
      </div>
      
      <div class="actions" v-else>
        <router-link to="/dashboard" class="btn btn-primary">Go to Dashboard</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { useAuthStore } from '../stores/auth';
import { useRouter } from 'vue-router';

export default {
  name: 'HomeView',
  setup() {
    const authStore = useAuthStore();
    const router = useRouter();

    const enterAsGuest = async () => {
      const displayName = prompt('Enter your name (optional):') || 'Guest';
      try {
        await authStore.loginAsGuest(displayName);
        router.push('/dashboard');
      } catch (error) {
        alert('Failed to enter as guest: ' + error.message);
      }
    };

    return {
      authStore,
      enterAsGuest
    };
  }
};
</script>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
}

.hero {
  text-align: center;
  max-width: 600px;
}

.hero h1 {
  font-size: var(--font-size-xxl);
  margin-bottom: var(--spacing-md);
  color: var(--primary);
}

.subtitle {
  font-size: var(--font-size-lg);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xl);
}

.actions {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .hero h1 {
    font-size: var(--font-size-xl);
  }
  
  .actions {
    flex-direction: column;
  }
  
  .actions .btn {
    width: 100%;
  }
}
</style>

