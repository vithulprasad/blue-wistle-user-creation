<template>
    <div class="container" v-if="schoolDetails">
      <h4>School Details</h4>
      <v-form>
        <div class="form-row">
          <v-text-field label="School Name" v-model="schoolDetails.school_name" readonly></v-text-field>
          <v-text-field label="Building" v-model="schoolDetails.school_building" readonly></v-text-field>
          <v-text-field label="Area" v-model="schoolDetails.area" readonly></v-text-field>
        </div>
        <div class="form-row">
          <v-text-field label="Landmark" v-model="schoolDetails.landmark" readonly></v-text-field>
          <v-text-field label="State" v-model="schoolDetails.state" readonly></v-text-field>
          <v-text-field label="City" v-model="schoolDetails.city" readonly></v-text-field>
        </div>
        <div class="form-row">
          <v-text-field label="Country" v-model="schoolDetails.country" readonly></v-text-field>
          <v-text-field label="PIN" v-model="schoolDetails.pin" readonly></v-text-field>
        </div>
        <div class="branch-spoc-details">
          <h4>Branch SPOC Details</h4>
          <div v-for="spoc in schoolDetails.branch_spoc_details" :key="spoc.email" class="spoc-row">
            <v-text-field label="Title" v-model="spoc.title" readonly></v-text-field>
            <v-text-field label="Name" v-model="spoc.name" readonly></v-text-field>
            <v-text-field label="Email" v-model="spoc.email" readonly></v-text-field>
            <v-text-field label="Phone" v-model="spoc.phone" readonly></v-text-field>
          </div>
        </div>
      </v-form>
    </div>
    <div v-else>
      Loading...
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue';
  import { useRoute } from 'vue-router';
  import axios from 'axios';
  
  const route = useRoute();
  const schoolDetails = ref(null);
  
  const fetchSchoolDetails = async () => {
    try {
      const response = await axios.get(`http://localhost:3002/api/getSchoolDetails/${route.params.school_id}`);
      schoolDetails.value = response.data;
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
  
  .school-form {
    background: #f9f9f9;
    border: 1px solid #ddd;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    padding: 20px;
    margin: 10px 0;
    width: 100%;
    box-sizing: border-box;
  }
  
  .form-row {
    display: flex;
    gap: 10px;
  }
  
  .branch-spoc-details {
    margin-top: 20px;
  }
  
  .branch-spoc-details h4 {
    margin-bottom: 10px;
  }
  
  .spoc-row {
    display: flex;
    gap: 10px;
    margin-bottom: 10px;
  }
  </style>
  