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
        <h1>Departments</h1>
        <button class="btn-primary" @click="showForm = true; editMode = false; resetForm()">Add Department</button>
      </header>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Department Name</th>
              <th>Employees Count</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="dept in departments" :key="dept.id">
              <td>{{ dept.name }}</td>
              <td>{{ dept.employees_count }}</td>
              <td class="actions">
                <button class="btn-edit" @click="editDepartment(dept)">Edit</button>
                <button class="btn-delete" @click="deleteDepartment(dept.id)" :disabled="dept.employees_count > 0">Delete</button>
              </td>
            </tr>
            <tr v-if="departments.length === 0">
              <td colspan="3" class="text-center">No departments found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Simple Modal for Form -->
      <div v-if="showForm" class="modal-overlay">
        <div class="modal">
          <h2>{{ editMode ? 'Edit Department' : 'Add Department' }}</h2>
          <form @submit.prevent="saveDepartment">
            <div class="form-group">
              <label>Name</label>
              <input type="text" v-model="form.name" required />
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" @click="showForm = false">Cancel</button>
              <button type="submit" class="btn-primary">Save</button>
            </div>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../store/auth';
import api from '../../utils/axios';

const router = useRouter();
const authStore = useAuthStore();

const departments = ref([]);

const showForm = ref(false);
const editMode = ref(false);
const form = ref({ id: null, name: '' });

const fetchDepartments = async () => {
    try {
        const response = await api.get('/departments');
        departments.value = response.data;
    } catch (error) {
        console.error('Error fetching departments', error);
    }
};

const saveDepartment = async () => {
    try {
        if (editMode.value) {
            await api.put(`/departments/${form.value.id}`, form.value);
        } else {
            await api.post('/departments', form.value);
        }
        showForm.value = false;
        fetchDepartments();
    } catch (error) {
        console.error('Error saving department', error);
        alert('An error occurred. Please check your inputs.');
    }
};

const editDepartment = (dept) => {
    form.value = { ...dept };
    editMode.value = true;
    showForm.value = true;
};

const deleteDepartment = async (id) => {
    if (confirm('Are you sure you want to delete this department?')) {
        try {
            await api.delete(`/departments/${id}`);
            fetchDepartments();
        } catch (error) {
            console.error('Error deleting department', error);
            alert('Cannot delete department. It may have associated employees.');
        }
    }
};

const resetForm = () => {
    form.value = { id: null, name: '' };
};

const logout = async () => {
    await authStore.logout();
    router.push('/login');
};

onMounted(() => {
    fetchDepartments();
});
</script>

<style scoped>
/* Reuse layout styles from Dashboard.vue for MVP */
.layout { display: flex; min-height: 100vh; }
.sidebar { width: 250px; background: #2c3e50; color: white; padding: 2rem 1rem; }
.sidebar h2 { text-align: center; margin-bottom: 2rem; }
.sidebar ul { list-style: none; padding: 0; }
.sidebar ul li { margin-bottom: 1rem; }
.sidebar ul li a { color: #bdc3c7; text-decoration: none; display: block; padding: 0.5rem; border-radius: 4px; }
.sidebar ul li a:hover, .sidebar ul li a.router-link-active { background: #34495e; color: white; }
.content { flex: 1; padding: 2rem; }
header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
header h1 { margin: 0; }

.table-container { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #eee; }
th { background: #f8f9fa; font-weight: bold; color: #333; }
.text-center { text-align: center; }

.actions { display: flex; gap: 0.5rem; }
.btn-primary { background: #007bff; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
.btn-secondary { background: #6c757d; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
.btn-edit { background: #ffc107; color: #000; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer; font-size: 0.85rem; }
.btn-delete { background: #dc3545; color: white; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer; font-size: 0.85rem; }
.btn-delete:disabled { background: #e49199; cursor: not-allowed; }

/* Modal */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal { background: white; padding: 2rem; border-radius: 8px; width: 100%; max-width: 500px; }
.modal h2 { margin-top: 0; margin-bottom: 1.5rem; }
.form-group { margin-bottom: 1rem; }
.form-group label { display: block; margin-bottom: 0.5rem; color: #666; }
.form-group input[type="text"] { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
.form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
</style>
