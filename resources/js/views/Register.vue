<template>
  <div class="login-container">
    <div class="login-box">
      <h2>GenV - HR Register</h2>
      <form @submit.prevent="handleRegister">
        <div class="form-group">
          <label>Name</label>
          <input type="text" v-model="form.name" required placeholder="John Doe" />
        </div>
        <div class="form-group">
          <label>Email</label>
          <input type="email" v-model="form.email" required placeholder="admin@genv.com" />
        </div>
        <div class="form-group">
          <label>Password</label>
          <input type="password" v-model="form.password" required />
        </div>
        <div class="form-group">
          <label>Confirm Password</label>
          <input type="password" v-model="form.password_confirmation" required />
        </div>
        <div v-if="error" class="error-msg">{{ error }}</div>
        <button type="submit" :disabled="loading">
          {{ loading ? 'Registering...' : 'Register' }}
        </button>
        <div class="links">
          <router-link to="/login">Already have an account? Login</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';

const router = useRouter();
const authStore = useAuthStore();

const form = ref({ name: '', email: '', password: '', password_confirmation: '' });
const error = ref('');
const loading = ref(false);

const handleRegister = async () => {
    if (form.value.password !== form.value.password_confirmation) {
        error.value = 'Passwords do not match';
        return;
    }
    
    loading.value = true;
    error.value = '';
    try {
        await authStore.register(form.value);
        router.push('/');
    } catch (err) {
        if (err.response && err.response.data && err.response.data.message) {
            error.value = err.response.data.message;
        } else {
            error.value = 'Registration failed. Please try again.';
        }
    } finally {
        loading.value = false;
    }
};
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f4f6f8;
}
.login-box {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  width: 100%;
  max-width: 400px;
}
.login-box h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
}
.form-group {
  margin-bottom: 1rem;
}
.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #666;
}
.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}
button {
  width: 100%;
  padding: 0.75rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  margin-top: 1rem;
}
button:disabled {
  background: #a8e0b6;
}
.error-msg {
  color: red;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}
.links {
  text-align: center;
  margin-top: 1rem;
}
.links a {
  color: #007bff;
  text-decoration: none;
  font-size: 0.9rem;
}
.links a:hover {
  text-decoration: underline;
}
</style>
