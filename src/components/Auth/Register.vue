<template>
  <div v-if="authStore.error" class="error-message">
  {{ authStore.error }}
</div>

  <div class="auth-container">
    <div class="auth-card">
      <h1>Register</h1>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label>Display Name</label>
          <input 
            v-model="displayName" 
            type="text" 
            required 
            class="input"
            placeholder="Enter your name"
          />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input 
            v-model="email" 
            type="email" 
            required 
            class="input"
            placeholder="Enter your email"
          />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input 
            v-model="password" 
            type="password" 
            required 
            class="input"
            placeholder="Enter your password (min 6 characters)"
            minlength="6"
          />
        </div>
        <div class="form-group">
          <label>Confirm Password</label>
          <input 
            v-model="confirmPassword" 
            type="password" 
            required 
            class="input"
            placeholder="Confirm your password"
          />
        </div>
        <div v-if="authStore.error" class="error-message">
          {{ authStore.error }}
        </div>
        <div v-if="passwordMismatch" class="error-message">
          Passwords do not match
        </div>
        <button 
          type="submit" 
          class="btn btn-primary btn-block"
          :disabled="authStore.loading || passwordMismatch"
        >
          {{ authStore.loading ? 'Registering...' : 'Register' }}
        </button>
      </form>
      <div class="auth-footer">
        <p>Already have an account? <router-link to="/login">Login</router-link></p>
        <p>Or <router-link to="/">enter as guest</router-link></p>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

export default {
  name: 'RegisterView',
  setup() {
    const router = useRouter();
    const authStore = useAuthStore();
    const displayName = ref('');
    const email = ref('');
    const password = ref('');
    const confirmPassword = ref('');

    const passwordMismatch = computed(() => {
      return password.value && confirmPassword.value && password.value !== confirmPassword.value;
    });

    const handleRegister = async () => {
      if (passwordMismatch.value) return;
      
      try {
        await authStore.register(email.value, password.value, displayName.value);
        router.push('/dashboard');
      } catch (error) {
        // Error is handled by the store
      }
    };

    return {
      authStore,
      displayName,
      email,
      password,
      confirmPassword,
      passwordMismatch,
      handleRegister
    };
  }
};
</script>

<style scoped>
.auth-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-lg);
}

.auth-card {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  width: 100%;
  max-width: 400px;
  box-shadow: var(--shadow-lg);
}

.auth-card h1 {
  text-align: center;
  margin-bottom: var(--spacing-xl);
  color: var(--primary);
}

.form-group {
  margin-bottom: var(--spacing-lg);
}

.form-group label {
  display: block;
  margin-bottom: var(--spacing-sm);
  color: var(--text-secondary);
  font-weight: 500;
}

.btn-block {
  width: 100%;
  margin-top: var(--spacing-md);
}

.error-message {
  background-color: rgba(231, 76, 60, 0.2);
  color: var(--error);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-sm);
}

.auth-footer {
  margin-top: var(--spacing-lg);
  text-align: center;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}

.auth-footer a {
  color: var(--primary);
  text-decoration: none;
}

.auth-footer a:hover {
  text-decoration: underline;
}

.auth-footer p {
  margin-bottom: var(--spacing-sm);
}
</style>


