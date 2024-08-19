<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const name = ref('');
const email = ref('');
const phone = ref('');
const about = ref('');
const selectedOrg = ref(null);
const selectedRole = ref(null);
const orgDetails = ref([]);
const roles = ref([]);
const alertMessage = ref('');
const alertClass = ref('');
const router = useRouter();
const orgMenuOpen = ref(false);
const roleMenuOpen = ref(false);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^[0-9]{10}$/;

const validateForm = () => {
  if (!name.value || !email.value || !phone.value || !about.value || !selectedOrg.value || !selectedRole.value) {
    setAlert('All fields are required.', 'alert-danger');
    return false;
  }
  if (!emailPattern.test(email.value)) {
    setAlert('Please enter a valid email address.', 'alert-danger');
    return false;
  }
  if (!phonePattern.test(phone.value)) {
    setAlert('Phone number must be exactly 10 digits.', 'alert-danger');
    return false;
  }
  return true;
};

const setAlert = (message, type) => {
  alertMessage.value = message;
  alertClass.value = type;
  setTimeout(() => {
    alertMessage.value = '';
    alertClass.value = '';
  }, 3000);
};

const signUp = async () => {
  if (!validateForm()) return;

  try {
    const response = await axios.post('http://localhost:3002/api/addMentorSpeaker', {
      user_name: name.value,
      user_email: email.value,
      user_phone: phone.value,
      about: about.value,
      org_id: selectedOrg.value.org_id,
      role_id: selectedRole.value.role_id,
    });
    if (response.data.message === 'Mentor/Speaker registered successfully and password setup email sent') {
      setAlert('Sign up successful! A password setup email has been sent.', 'alert-success');
      router.push('/auth/login');
    } else {
      setAlert(response.data.message, 'alert-danger');
    }
  } catch (error) {
    setAlert('Sign up failed. Please try again later.', 'alert-danger');
    console.error('Error during sign up:', error);
  }
};

const getOrgDetails = async () => {
  try {
    const response = await axios.get('http://localhost:3002/api/getOrgDetails');
    orgDetails.value = response.data;
  } catch (error) {
    console.error('Error fetching organization details:', error);
  }
};

const fetchRoles = async () => {
  try {
    const response = await axios.get('http://localhost:3002/api/getRoles');
    if (response.data && response.data.roles) {
      roles.value = response.data.roles.filter(role =>
        ['speaker', 'mentor'].includes(role.role.toLowerCase())
      );
    } else {
      setAlert('Unable to fetch roles', 'alert-danger');
    }
  } catch (error) {
    setAlert('Unable to fetch roles. Please try again later.', 'alert-danger');
    console.error('Error fetching roles:', error);
  }
};

const selectOrg = (org) => {
  selectedOrg.value = org;
  orgMenuOpen.value = false;
};

const selectRole = (role) => {
  selectedRole.value = role;
  roleMenuOpen.value = false;
};

onMounted(() => {
  getOrgDetails();
  fetchRoles();
});

definePageMeta({
  layout: 'blank',
});
</script>

<template>
  <div class="authentication">
    <v-container fluid class="pa-3">
      <v-row class="h-100vh d-flex justify-center align-center">
        <v-col cols="12" lg="4" xl="3" class="d-flex align-center">
          <v-card rounded="md" elevation="10" class="px-sm-1 px-0 withbg mx-auto" max-width="500">
            <v-card-item class="pa-sm-8">
              <div class="d-flex justify-center py-4">
                <LayoutFullLogo />
              </div>
              <center><h4>Speaker/Mentor Registration</h4></center>
              <v-row class="d-flex mb-3">
                <v-col cols="12">
                  <label class="font-weight-medium">Name</label>
                  <v-text-field v-model="name" variant="outlined" hide-details color="primary" required />
                </v-col>
                <v-col cols="12">
                  <label class="font-weight-medium">Email Address</label>
                  <v-text-field v-model="email" variant="outlined" type="email" hide-details color="primary" required />
                </v-col>
                <v-col cols="12">
                  <label class="font-weight-medium">Phone</label>
                  <v-text-field v-model="phone" variant="outlined" type="text" hide-details color="primary" required />
                </v-col>
                <v-col cols="12">
                  <label class="font-weight-medium">About</label>
                  <v-text-field v-model="about" variant="outlined" hide-details color="primary" required />
                </v-col>
                <v-col cols="12">
                  <label class="font-weight-medium mr-2">Select Organisation</label>
                  <v-menu :close-on-content-click="false" v-model:open="orgMenuOpen">
                    <template v-slot:activator="{ props }">
                      <v-btn variant="text" v-bind="props" large>
                        <v-list-item-subtitle>{{ selectedOrg ? selectedOrg.org_name : 'Select Organisation' }}</v-list-item-subtitle>
                      </v-btn>
                    </template>
                    <v-sheet rounded="xl" elevation="10" class="mt-2">
                      <v-list class="py-0" lines="one" density="compact">
                        <v-list-item v-for="(org, i) in orgDetails" :key="i" @click="selectOrg(org)">
                          <v-list-item-title>{{ org.org_name }}</v-list-item-title>
                        </v-list-item>
                      </v-list>
                    </v-sheet>
                  </v-menu>
                </v-col>
                <v-col cols="12">
                  <label class="font-weight-medium mr-2">Select Role</label>
                  <v-menu :close-on-content-click="false" v-model:open="roleMenuOpen">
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
                  <v-btn @click="signUp" color="primary" size="large" block flat>Register</v-btn>
                </v-col>
                <v-col cols="12">
                  <div v-if="alertMessage" class="alert" :class="alertClass" role="alert">
                    {{ alertMessage }}
                  </div>
                </v-col>
              </v-row>
            </v-card-item>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<style scoped>
.authentication {
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.alert {
  padding: 1rem;
  margin-top: 1rem;
  border: 1px solid transparent;
  border-radius: 0.25rem;
}

.alert-danger {
  color: #721c24;
  background-color: #f8d7da;
  border-color: #f5c6cb;
}

.alert-success {
  color: #155724;
  background-color: #d4edda;
  border-color: #c3e6cb;
}
</style>
