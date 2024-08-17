<template>
  <div class="container" v-if="schools.length > 0">
    <div class="d-flex justify-content-between mb-3">
      <h4>Schools</h4>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>School Name</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="school in schools" :key="school.school_id">
          <td>
            <nuxt-link
              :to="'/school-management/schools/' + school.school_id"
              class="text-decoration-none text-dark"
            >
              {{ school.school_name }}
            </nuxt-link>
          </td>
        </tr>
        <tr v-if="schools.length === 0">
          <td colspan="1" class="text-center">No schools found for this organization.</td>
        </tr>
      </tbody>
    </table>
  </div>
  <div v-else>
    <p>No schools found for this organization.</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const schools = ref([]);

const fetchSchoolDetails = async () => {
  try {
    const response = await axios.get(`http://localhost:3002/api/getOrgDetails/${route.params.org_id}`);
    schools.value = response.data;
  } catch (error) {
    console.error('Error fetching school details:', error);
  }
};

onMounted(fetchSchoolDetails);
</script>

<style scoped>
.container {
  padding: 20px;
}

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
