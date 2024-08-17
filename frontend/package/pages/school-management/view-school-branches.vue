<template>
  <div>
    <div class="d-flex justify-content-between">
      <h1>School Details</h1>
      <button @click="goToAddSchool" class="btn btn-primary mb-3">
        Add School
      </button>
    </div>
    <v-table class="styled-table">
      <thead>
        <tr>
          <th>Org Name</th>
          <th>School Name</th>
          <th>Building</th>
          <th>Area</th>
          <th>Landmark</th>
          <th>State</th>
          <th>City</th>
          <th>Country</th>
          <th>PIN</th>
          <th>Principal Details</th>
          <th>Vice Principal Details</th>
          <th>Management Details</th>
          <th>SPOC Details</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="school in schools" :key="school.school_id">
          <td>{{ school.org_name }}</td>
          <td>{{ school.school_name }}</td>
          <td>{{ school.school_building }}</td>
          <td>{{ school.area }}</td>
          <td>{{ school.landmark }}</td>
          <td>{{ school.state }}</td>
          <td>{{ school.city }}</td>
          <td>{{ school.country }}</td>
          <td>{{ school.pin }}</td>
          <td>
            <div v-if="school.branch_spoc_details['Principal']">
              <div>{{ school.branch_spoc_details['Principal'].name }}</div>
              <div>{{ school.branch_spoc_details['Principal'].email }}</div>
              <div>{{ school.branch_spoc_details['Principal'].phone }}</div>
            </div>
          </td>
          <td>
            <div v-if="school.branch_spoc_details['Vice Principal']">
              <div>{{ school.branch_spoc_details['Vice Principal'].name }}</div>
              <div>{{ school.branch_spoc_details['Vice Principal'].email }}</div>
              <div>{{ school.branch_spoc_details['Vice Principal'].phone }}</div>
            </div>
          </td>
          <td>
            <div v-if="school.branch_spoc_details['Management']">
              <div>{{ school.branch_spoc_details['Management'].name }}</div>
              <div>{{ school.branch_spoc_details['Management'].email }}</div>
              <div>{{ school.branch_spoc_details['Management'].phone }}</div>
            </div>
          </td>
          <td>
            <div v-if="school.branch_spoc_details['SPOC']">
              <div>{{ school.branch_spoc_details['SPOC'].name }}</div>
              <div>{{ school.branch_spoc_details['SPOC'].email }}</div>
              <div>{{ school.branch_spoc_details['SPOC'].phone }}</div>
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

definePageMeta({
  middleware: ['auth', 'check-permission']
})

const schools = ref([]);
const router = useRouter();

const fetchSchoolDetails = async () => {
  try {
    const response = await axios.get('http://localhost:3002/api/getAllSchoolDetails');
    if (response.data) {
      schools.value = response.data.map(school => {
        const spocDetails = school.branch_spoc_details.reduce((acc, spoc) => {
          acc[spoc.title] = spoc;
          return acc;
        }, {});
        return { ...school, branch_spoc_details: spocDetails };
      });
    }
  } catch (error) {
    console.error('Error fetching school details:', error);
  }
};

const goToAddSchool = () => {
  router.push('/school-management/add-school');
};

onMounted(() => {
  fetchSchoolDetails();
});
</script>


<style scoped>
.styled-table {
  border-collapse: collapse;
  width: 100%;
  margin: 25px 0;
  font-size: 1rem;
  text-align: left;
}

.styled-table thead tr {
  background-color: #5D87FF;
  color: white;
  text-align: left;
  font-weight: bold;
}

.styled-table th,
.styled-table td {
  border: 1px solid #ddd;
  padding: 12px 15px;
}

.styled-table tbody tr {
  border-bottom: 2px solid #ddd;
}

</style>
