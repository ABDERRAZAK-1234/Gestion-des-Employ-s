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
        <h1>Employees</h1>
        <button class="btn-primary" @click="showForm = true; editMode = false; resetForm()">Add Employee</button>
      </header>

      <div class="filters">
        <input type="text" v-model="filters.name" placeholder="Search by name..." @input="fetchEmployees" />
        <select v-model="filters.department_id" @change="fetchEmployees">
          <option value="">All Departments</option>
          <option v-for="dept in departments" :key="dept.id" :value="dept.id">
            {{ dept.name }}
          </option>
        </select>
      </div>

      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="emp in employees" :key="emp.id">
              <td>{{ emp.first_name }} {{ emp.last_name }}</td>
              <td>{{ emp.email }}</td>
              <td>{{ emp.department ? emp.department.name : 'N/A' }}</td>
              <td>
                <span :class="['badge', emp.is_active ? 'badge-active' : 'badge-inactive']">
                  {{ emp.is_active ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="actions">
                <button class="btn-edit" @click="editEmployee(emp)">Edit</button>
                <button class="btn-delete" @click="deleteEmployee(emp.id)">Delete</button>
              </td>
            </tr>
            <tr v-if="employees.length === 0">
              <td colspan="5" class="text-center">No employees found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Simple Modal for Form -->
      <div v-if="showForm" class="modal-overlay">
        <div class="modal">
          <h2>{{ editMode ? 'Edit Employee' : 'Add Employee' }}</h2>
          <form @submit.prevent="saveEmployee">
            <div class="form-group">
              <label>First Name</label>
              <input type="text" v-model="form.first_name" required />
            </div>
            <div class="form-group">
              <label>Last Name</label>
              <input type="text" v-model="form.last_name" required />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" v-model="form.email" required />
            </div>
            <div class="form-group">
              <label>Department</label>
              <select v-model="form.department_id" required>
                <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
              </select>
            </div>
            <div class="form-group checkbox-group">
              <label>
                <input type="checkbox" v-model="form.is_active" /> Active
              </label>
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

const employees = ref([]);
const departments = ref([]);
const filters = ref({ name: '', department_id: '' });

const showForm = ref(false);
const editMode = ref(false);
const form = ref({ id: null, first_name: '', last_name: '', email: '', department_id: '', is_active: true });

const fetchEmployees = async () => {
    try {
        const response = await api.get('/employees', { params: filters.value });
        employees.value = response.data;
    } catch (error) {
        console.error('Error fetching employees', error);
    }
};

const fetchDepartments = async () => {
    try {
        const response = await api.get('/departments');
        departments.value = response.data;
    } catch (error) {
        console.error('Error fetching departments', error);
    }
};

const saveEmployee = async () => {
    try {
        if (editMode.value) {
            await api.put(`/employees/${form.value.id}`, form.value);
        } else {
            await api.post('/employees', form.value);
        }
        showForm.value = false;
        fetchEmployees();
    } catch (error) {
        console.error('Error saving employee', error);
        alert('An error occurred. Please check your inputs.');
    }
};

const editEmployee = (emp) => {
    form.value = { ...emp };
    editMode.value = true;
    showForm.value = true;
};

const deleteEmployee = async (id) => {
    if (confirm('Are you sure you want to delete this employee?')) {
        try {
            await api.delete(`/employees/${id}`);
            fetchEmployees();
        } catch (error) {
            console.error('Error deleting employee', error);
        }
    }
};

const resetForm = () => {
    form.value = { id: null, first_name: '', last_name: '', email: '', department_id: '', is_active: true };
};

const logout = async () => {
    await authStore.logout();
    router.push('/login');
};

onMounted(() => {
    fetchDepartments();
    fetchEmployees();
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

.filters { display: flex; gap: 1rem; margin-bottom: 1.5rem; }
.filters input, .filters select { padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }

.table-container { background: white; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); overflow: hidden; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 1rem; text-align: left; border-bottom: 1px solid #eee; }
th { background: #f8f9fa; font-weight: bold; color: #333; }
.text-center { text-align: center; }

.badge { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.85rem; }
.badge-active { background: #d4edda; color: #155724; }
.badge-inactive { background: #f8d7da; color: #721c24; }

.actions { display: flex; gap: 0.5rem; }
.btn-primary { background: #007bff; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
.btn-secondary { background: #6c757d; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer; }
.btn-edit { background: #ffc107; color: #000; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer; font-size: 0.85rem; }
.btn-delete { background: #dc3545; color: white; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer; font-size: 0.85rem; }

/* Modal */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; z-index: 1000; }
.modal { background: white; padding: 2rem; border-radius: 8px; width: 100%; max-width: 500px; }
.modal h2 { margin-top: 0; margin-bottom: 1.5rem; }
.form-group { margin-bottom: 1rem; }
.form-group label { display: block; margin-bottom: 0.5rem; color: #666; }
.form-group input[type="text"], .form-group input[type="email"], .form-group select { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
.checkbox-group label { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; }
.checkbox-group input { width: auto; }
.form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1.5rem; }
</style>
