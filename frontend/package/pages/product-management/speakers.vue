<template>
    <div>
      <div class="d-flex justify-content-between">
        <h1>Speaker list</h1>
        <button @click="goToAddSpeaker" class="btn btn-primary mb-3">
          Add Speaker
        </button>
      </div>
      <table class="table">
        <thead>
          <tr>
            <th>User Name</th>
            <th>Email</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.user_id">
            <td>{{ user.user_name }}</td>
            <td>{{ user.user_email }}</td>
          </tr>
          <tr v-if="users.length === 0">
            <td colspan="3" class="text-center">No users found</td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
  
  <script setup>
  definePageMeta({
    middleware: ['auth', 'check-permission']
  })
  import { ref, onMounted } from "vue";
  import axios from "axios";
  import { useRouter } from 'vue-router';
  
  const users = ref([]);
  const router = useRouter();
  
  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:3002/api/get-speakers");
      users.value = response.data;
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };
  
  const goToAddSpeaker = () => {
    router.push('/auth/mentor-speaker-register');
  };
  
  onMounted(fetchUsers);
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
  
  .text-center {
    text-align: center;
  }
  </style>
  