<template>
  <v-row class="d-flex mb-3">
    <v-col cols="12">
      <label class="font-weight-medium mb-1">Name</label>
      <v-text-field v-model="name" variant="outlined" hide-details color="primary" required></v-text-field>
    </v-col>
    <v-col cols="12">
      <label class="font-weight-medium mb-1">Email Address</label>
      <v-text-field v-model="email" variant="outlined" type="email" hide-details color="primary" required></v-text-field>
    </v-col>
    <v-col cols="12">
      <label class="font-weight-medium mb-1">Phone</label>
      <v-text-field v-model="phone" variant="outlined" type="phone" hide-details color="primary" required></v-text-field>
    </v-col>
    <v-col cols="12">
      <label class="font-weight-medium mb-1">Select Role</label>
      <v-menu :close-on-content-click="false" v-model:open="menuOpen">
        <template v-slot:activator="{ props }">
          <v-btn variant="text" v-bind="props" large>
            <v-list-item-subtitle>{{ selectedRole ? selectedRole.role : 'Select Role' }}</v-list-item-subtitle>
          </v-btn>
        </template>
        <v-sheet rounded="xl" elevation="10" class="mt-2">
          <v-list class="py-0" lines="one" density="compact">
            <v-list-item v-for="(role, i) in roles" :key="i" @click="selectRole(role)">
              <v-list-item-title>{{ role.role }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-sheet>
      </v-menu>
    </v-col>
    <v-col cols="12">
      <v-btn @click="signUp" color="primary" size="large" block flat>Sign Up</v-btn>
    </v-col>
    <v-col cols="12">
      <div v-if="alertMessage" class="alert" :class="alertClass" role="alert">
        {{ alertMessage }}
      </div>
    </v-col>
  </v-row>
</template>


<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const name = ref('');
const email = ref('');
const phone = ref('');
const selectedRole = ref<{ role_id: string, role: string } | null>(null);
const roles = ref<Array<{ role_id: string, role: string }>>([]);
const menuOpen = ref(false);
const alertMessage = ref('');
const alertClass = ref('');

const router = useRouter();

const fetchRoles = async () => {
  try {
    const response = await axios.get('http://localhost:3002/api/getRoles');
    if (response.data && response.data.roles) {
      roles.value = response.data.roles.filter(role =>
        ['admin', 'super admin'].includes(role.role.toLowerCase())
      );
    } else {
      setAlert('Unable to fetch roles', 'alert-danger');
    }
  } catch (error) {
    setAlert('Unable to fetch roles. Please try again later.', 'alert-danger');
    console.error('Error fetching roles:', error);
  }
};

const selectRole = (role: { role_id: string, role: string }) => {
  selectedRole.value = role;
  menuOpen.value = false; // Close the menu after selection
};

const signUp = async () => {
  const emailPattern = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
  const phonePattern = /^\d{10}$/;

  if (!name.value || !email.value || !selectedRole.value) {
    setAlert('All fields are required', 'alert-danger');
    return;
  }

  if (!emailPattern.test(email.value)) {
    setAlert('Please enter a valid email address.', 'alert-danger');
    return;
  }

  if (phone.value && !phonePattern.test(phone.value)) {
    setAlert('Phone number must be exactly 10 digits.', 'alert-danger');
    return;
  }

  try {
    const response = await axios.post('http://localhost:3002/api/register', {
      user_name: name.value,
      user_email: email.value,
      phone: phone.value,
      role: selectedRole.value.role
    });

    if (response.data.status === 'success') {
      setAlert('User created successfully and password setup email sent!', 'alert-success');
      setTimeout(() => {
        router.push('/'); // Redirect to the desired page after success
      }, 2000); // Redirect after 2 seconds
    } else {
      setAlert(response.data.message, 'alert-danger');
    }
  } catch (error) {
    setAlert('Unable to create user. Please try again later.', 'alert-danger');
    console.error('Error creating user:', error);
  }
};

const setAlert = (message: string, type: string) => {
  alertMessage.value = message;
  alertClass.value = type;
};

onMounted(fetchRoles);
</script>