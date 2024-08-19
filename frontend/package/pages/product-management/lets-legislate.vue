<template>
  <div>
    <div class="d-flex justify-content-between">
      <h1>Events List</h1>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>Event Name</th>
          <th>Event Schedule</th>
          <th>Description</th>
          <th>Venue</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="event in events" :key="event.event_id">
          <td>{{ event.event_name }}</td>
          <td>{{ event.event_start_date }} to {{ event.event_end_date }} </td>
          <td>{{ event.event_description }}</td>
          <td>{{ event.event_venue }}</td>
        </tr>
        <tr v-if="events.length === 0">
          <td colspan="3" class="text-center">No events found</td>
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

const events = ref([]);
const router = useRouter();

const fetchEvents = async () => {
  try {
    const response = await axios.get("http://localhost:8088/api/get_all_events");
    events.value = response.data.data; 
    
  } catch (error) {
    console.error("Error fetching events:", error);
  }
};

onMounted(fetchEvents);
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
