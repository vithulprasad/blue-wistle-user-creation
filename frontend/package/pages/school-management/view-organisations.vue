<template>
  <div>
    <div class="d-flex justify-content-between">
      <h1>Organization Details</h1>
      <button class="btn btn-primary mb-3" @click="showModal = true">
        Add Organization
      </button>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>Org Name</th>
          <th>SPOC Name</th>
          <th>SPOC Email</th>
          <th>SPOC Phone</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="org in orgDetails" :key="org.org_id">
          <td>
            <nuxt-link :to="'/school-management/organizations/' + org.org_id" class="text-decoration-none text-dark">
              {{ org.org_name }}
            </nuxt-link>
          </td>
          <td>{{ org.spoc_name }}</td>
          <td>{{ org.spoc_email }}</td>
          <td>{{ org.spoc_phone }}</td>
        </tr>
        <tr v-if="orgDetails.length === 0">
          <td colspan="4" class="text-center">No organizations found</td>
        </tr>
      </tbody>
    </table>

    <!-- Modal -->
    <div v-if="showModal" class="modal fade show d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5);">
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Add Organization</h5>
            <button
              type="button"
              class="btn-close"
              @click="showModal = false"
            ></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="addOrgDetails">
              <div class="mb-3">
                <label for="org_name" class="form-label">Organization Name</label>
                <input
                  type="text"
                  id="org_name"
                  v-model="form.org_name"
                  class="form-control"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="spoc_name" class="form-label">SPOC Name</label>
                <input
                  type="text"
                  id="spoc_name"
                  v-model="form.spoc_name"
                  class="form-control"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="spoc_email" class="form-label">SPOC Email</label>
                <input
                  type="email"
                  id="spoc_email"
                  v-model="form.spoc_email"
                  class="form-control"
                  required
                />
              </div>
              <div class="mb-3">
                <label for="spoc_phone" class="form-label">SPOC Phone</label>
                <input
                  type="text"
                  id="spoc_phone"
                  v-model="form.spoc_phone"
                  class="form-control"
                  pattern="^[0-9]{10}$"
                  title="Phone number must be exactly 10 digits"
                  required
                />
              </div>
              <div v-if="errorMessage" class="alert alert-danger">
                {{ errorMessage }}
              </div>
              <button type="submit" class="btn btn-primary">Add Organization</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: ['auth', 'check-permission']
})

import { ref, onMounted } from "vue";
import axios from "axios";

const orgDetails = ref([]);
const showModal = ref(false); // Ensure this is a ref
const form = ref({
  org_name: '',
  spoc_name: '',
  spoc_email: '',
  spoc_phone: ''
});
const errorMessage = ref('');

const getOrgDetails = async () => {
  try {
    const response = await axios.get("http://localhost:3002/api/getOrgDetails");
    orgDetails.value = response.data;
  } catch (error) {
    console.error("Error fetching organization details:", error);
  }
};

const addOrgDetails = async () => {
  try {
    const response = await axios.post("http://localhost:3002/api/addOrgDetails", form.value);
    getOrgDetails();
    showModal.value = false;
    errorMessage.value = ''; // Clear error message on success
    // Reset form
    form.value = {
      org_name: '',
      spoc_name: '',
      spoc_email: '',
      spoc_phone: ''
    };
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage.value = error.response.data.message;
    } else {
      console.error("Error adding organization details:", error);
    }
  }
};

onMounted(getOrgDetails);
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
