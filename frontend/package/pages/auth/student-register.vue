<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';

const name = ref('');
const email = ref('');
const phone = ref('');
const parents_phone = ref('');
const student_class = ref('');
const section = ref('');
const dob = ref('');
const gender = ref('');
const selectedSchool = ref(null);
const schoolDetails = ref([]);
const schoolMenuOpen = ref(false);
const alertMessage = ref('');
const alertClass = ref('');

const emailPattern = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
const phonePattern = /^\d{10}$/;
const sectionPattern = /^[A-Za-z]$/;

const classOptions = [6, 7, 8, 9, 10, 11, 12];

const validateForm = () => {
  if (!name.value || !email.value || !phone.value || !parents_phone.value || !student_class.value || !section.value || !dob.value || !gender.value || !selectedSchool.value) {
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
  if (!phonePattern.test(parents_phone.value)) {
    setAlert('Phone number must be exactly 10 digits.', 'alert-danger');
    return false;
  }
  if (!sectionPattern.test(section.value)) {
    setAlert('Section must be a single letter.', 'alert-danger');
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

const clearFormFields = () => {
  name.value = '';
  email.value = '';
  phone.value = '';
  parents_phone.value = '';
  student_class.value = '';
  section.value = '';
  dob.value = '';
  gender.value = '';
  selectedSchool.value = null;
};

const signUp = async () => {
  if (!validateForm()) {
    return;
  }

  try {
    const response = await axios.post('http://localhost:3002/api/addStudent', {
      user_name: name.value,
      user_email: email.value,
      phone: phone.value,
      parents_phone: parents_phone.value,
      school_id: selectedSchool.value.school_id,
      student_class: student_class.value,
      section: section.value,
      dob: dob.value,
      gender: gender.value,
    });

    setAlert(response.data.message, 'alert-success');
    clearFormFields();
  } catch (error) {
    setAlert('Error saving form data.', 'alert-danger');
  }
};

const getSchoolDetails = async () => {
  try {
    const response = await axios.get('http://localhost:3002/api/getSchoolDetails');
    schoolDetails.value = response.data;
  } catch (error) {
    setAlert('Error retrieving school data.', 'alert-danger');
  }
};

const selectSchool = (school) => {
  selectedSchool.value = school;
};

onMounted(() => {
  getSchoolDetails();
});

definePageMeta({
  layout: 'blank',
});
</script>

<template>
  <div class="authentication">
    <v-container fluid class="pa-3">
      <v-row class="h-100vh d-flex justify-center align-center">
        <v-col cols="12" lg="6" xl="5" class="d-flex align-center">
          <v-card rounded="md" elevation="10" class="px-sm-4 px-2 withbg mx-auto" max-width="700">
            <v-card-item class="pa-sm-8">
              <div class="d-flex justify-center py-4">
                <LayoutFullLogo />
              </div>
              <center><h4>Student Registration</h4></center>
              <v-row class="d-flex mb-3">
                <!-- Email and Phone -->
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Name</label>
                  <v-text-field v-model="name" variant="outlined" type="text" hide-details color="primary" required />
                </v-col>
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Email Address</label>
                  <v-text-field v-model="email" variant="outlined" type="email" hide-details color="primary" required />
                </v-col>
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Phone</label>
                  <v-text-field v-model="phone" variant="outlined" type="text" hide-details color="primary" required />
                </v-col>
                <!-- Parents Phone -->
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Parents Phone</label>
                  <v-text-field v-model="parents_phone" variant="outlined" type="text" hide-details color="primary" required />
                </v-col>
                <!-- Select School -->
                <v-col cols="12" md="6">
                  <label class="font-weight-medium mr-2">Select School</label>
                  <v-menu :close-on-content-click="false" v-model:open="schoolMenuOpen">
                    <template v-slot:activator="{ props }">
                      <v-btn variant="text" v-bind="props" large>
                        <v-list-item-subtitle>{{ selectedSchool ? selectedSchool.school_name : 'School' }}</v-list-item-subtitle>
                      </v-btn>
                    </template>
                    <v-sheet rounded="xl" elevation="10" class="mt-2">
                      <v-list class="py-0" lines="one" density="compact">
                        <v-list-item v-for="(school, i) in schoolDetails" :key="i" @click="selectSchool(school)">
                          <v-list-item-title>{{ school.school_name }}</v-list-item-title>
                        </v-list-item>
                      </v-list>
                    </v-sheet>
                  </v-menu>
                </v-col>
                <!-- Class and Section -->
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Class</label>
                  <v-select v-model="student_class" :items="classOptions" variant="outlined" hide-details color="primary" required />
                </v-col>
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Section</label>
                  <v-text-field v-model="section" variant="outlined" hide-details color="primary" required />
                </v-col>
                <!-- DOB and Gender -->
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Date of Birth</label>
                  <v-text-field v-model="dob" type="date" variant="outlined" hide-details color="primary" required />
                </v-col>
                <v-col cols="12" md="6">
                  <label class="font-weight-medium">Gender</label>
                  <v-radio-group v-model="gender" row>
                    <v-radio label="Male" value="M" />
                    <v-radio label="Female" value="F" />
                  </v-radio-group>
                </v-col>
                <!-- Register Button -->
                <v-col cols="12">
                  <v-btn @click="signUp" color="primary" size="large" block flat>Register</v-btn>
                </v-col>
                <!-- Alert Message -->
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
  height: 100%;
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
