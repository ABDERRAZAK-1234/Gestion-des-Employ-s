<template>
  <div class="layout">
    <nav class="sidebar">
      <h2>GenV</h2>
      <ul>
        <li><router-link to="/">Dashboard</router-link></li>
        <li><router-link to="/employees">Employees</router-link></li>
        <li><router-link to="/departments">Departments</router-link></li>
        <li><a href="#" @click.prevent="logout">Logout</a></li>
      </ul>
    </nav>
    <main class="content">
      <header>
        <h1>Dashboard</h1>
      </header>
      <div class="stats-grid">
        <div class="stat-card">
          <h3>Total Employees</h3>
          <p class="stat-number">{{ stats.employee_count }}</p>
        </div>
        <div class="stat-card">
          <h3>Total Departments</h3>
          <p class="stat-number">{{ stats.department_count }}</p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import api from '../utils/axios';

const router = useRouter();
const authStore = useAuthStore();
const stats = ref({ employee_count: 0, department_count: 0 });

const fetchStats = async () => {
    try {
        const response = await api.get('/dashboard/stats');
        stats.value = response.data;
    } catch (error) {
        console.error('Error fetching stats', error);
    }
};

const logout = async () => {
    await authStore.logout();
    router.push('/login');
};

onMounted(() => {
    fetchStats();
});
</script>

<style scoped>
.layout {
  display: flex;
  min-height: 100vh;
}
.sidebar {
  width: 250px;
  background: #2c3e50;
  color: white;
  padding: 2rem 1rem;
}
.sidebar h2 {
  text-align: center;
  margin-bottom: 2rem;
}
.sidebar ul {
  list-style: none;
  padding: 0;
}
.sidebar ul li {
  margin-bottom: 1rem;
}
.sidebar ul li a {
  color: #bdc3c7;
  text-decoration: none;
  display: block;
  padding: 0.5rem;
  border-radius: 4px;
}
.sidebar ul li a:hover, .sidebar ul li a.router-link-active {
  background: #34495e;
  color: white;
}
.content {
  flex: 1;
  padding: 2rem;
}
header h1 {
  margin-bottom: 2rem;
}
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
}
.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  text-align: center;
}
.stat-card h3 {
  margin: 0 0 1rem 0;
  color: #666;
}
.stat-number {
  font-size: 2.5rem;
  font-weight: bold;
  color: #2c3e50;
  margin: 0;
}
</style>
