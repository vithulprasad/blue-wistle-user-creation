<template>
  <div>
    <h1>Roles</h1>
    <table class="table">
      <thead>
        <tr>
          <th>Role</th>
          <th>Modules</th>
          <th>Update Write Access</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="role in roles" :key="role.role_id">
          <td>{{ role.role }}</td>
          <td>
            <ul>
              <li v-for="module in role.modules" :key="module.module_id">
                {{ module.module_name }}
              </li>
            </ul>
          </td>
          <td>
            <div v-for="module in role.modules" :key="module.module_id">
              <label class="checkbox-container">
                <input type="checkbox" class="checkmark mt-2" :checked="module.write_access" @change="updateWriteAccess(role.role_id, module.module_id, $event.target.checked)" :disabled="isNonDeletableRole(role.role)">
              </label>
            </div>
          </td>
          <td>
            <button @click="deleteRole(role.role_id)" :disabled="isNonDeletableRole(role.role)" class="btn btn-danger">
              Delete
            </button>
          </td>
        </tr>
        <tr v-if="roles.length === 0">
          <td colspan="4" class="text-center">No roles found</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

definePageMeta({
  middleware: ['auth', 'check-permission']
})

const roles = ref([]);

const nonDeletableRoles = ['admin', 'super admin', 'speaker', 'mentor', 'student'];

const fetchRoles = async () => {
  try {
    const response = await axios.get("http://localhost:3002/api/getRoles");
    const rolesData = response.data.roles;

    if (!Array.isArray(rolesData)) {
      throw new Error("Invalid response format");
    }

    // Fetch modules for each role
    for (let role of rolesData) {
      const modulesResponse = await axios.get(`http://localhost:3002/api/getRoleModules/${role.role_id}`);
      role.modules = modulesResponse.data.modules;
    }

    roles.value = rolesData;
  } catch (error) {
    console.error("Error fetching roles and modules:", error);
  }
};

const updateWriteAccess = async (role_id, module_id, write_access) => {
  try {
    await axios.put(`http://localhost:3002/api/updateRoleModuleAccess/${role_id}/${module_id}`, {
      write_access: write_access // This is already a boolean
    });
    // Fetch updated data
    fetchRoles();
  } catch (error) {
    console.error("Error updating write access:", error);
  }
};

const deleteRole = async (role_id) => {
  try {
    await axios.delete(`http://localhost:3002/api/deleteRole/${role_id}`);
    alert('Role deleted successfully');
    fetchRoles();
  } catch (error) {
    console.error("Error deleting role:", error);
  }
};

const isNonDeletableRole = (role) => {
  return nonDeletableRoles.includes(role.toLowerCase());
};

onMounted(fetchRoles);
</script>

<style scoped>
.table {
  margin-top: 1rem;
  width: 100%;
  border-collapse: collapse;
  font-family: Arial, sans-serif;
}

.table th, .table td {
  border: 1px solid #ddd;
  padding: 12px 15px;
}

.table th {
  background-color: #5D87FF;
  color: white;
  text-align: left;
}

.table tbody tr:nth-child(even) {
  background-color: #f2f2f2;
}

.table tbody tr:hover {
  background-color: #ddd;
}

.text-center {
  text-align: center;
}

ul {
  padding: 0;
  margin: 0;
  list-style-type: none;
}

li {
  margin-bottom: 5px;
}

.checkbox-container {
  display: flex;
  align-items: center;
}

.checkbox-container input {
  margin-right: 10px;
  cursor: pointer;
}

.checkbox-container .checkmark {
  display: inline-block;
  width: 20px;
  height: 20px;
  background-color: #eee;
  border: 1px solid #ccc;
  border-radius: 3px;
  position: relative;
}

.checkbox-container input:checked + .checkmark {
  background-color: #5D87FF;
}

.checkbox-container input:checked + .checkmark:after {
  content: '';
  position: absolute;
  left: 7px;
  top: 3px;
  width: 5px;
  height: 10px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.btn {
  cursor: pointer;
  border: none;
  padding: 10px 15px;
  border-radius: 4px;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-danger:disabled {
  background-color: #e0aeb2;
  cursor: not-allowed;
}
</style>
