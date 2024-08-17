<template>
    <div v-if="orgDetails">
      <h1>Organization Details for {{ orgDetails.org_name }}</h1>
      <p><strong>Organization Name:</strong> {{ orgDetails.org_name }}</p>
      <p><strong>SPOC Name:</strong> {{ orgDetails.spoc_name }}</p>
      <p><strong>SPOC Email:</strong> {{ orgDetails.spoc_email }}</p>
      <p><strong>SPOC Phone:</strong> {{ orgDetails.spoc_phone }}</p>
    </div>
    <div v-else>
      <p>Loading...</p>
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import axios from 'axios';
  
  const route = useRoute();
  const orgDetails = ref(null);
  
  const getOrgDetails = async () => {
    try {
      const org_id = route.query.org_id;
      const response = await axios.get(`http://localhost:3002/api/getOrgDetails/${org_id}`);
      orgDetails.value = response.data;
    } catch (error) {
      console.error("Error fetching organization details:", error);
    }
  };
  
  onMounted(getOrgDetails);
  </script>
  
  <style scoped>
  /* Add any styles for your component here */
  </style>
  