<template>
  <div>
    <div v-if="step === 1">
      <h1>Add School Details</h1>
      <form @submit.prevent="handleNext">
        <div class="form-group">
          <label for="org_id">Organization</label>
          <select v-model="schoolData.org_id" class="form-control" required>
            <option v-for="org in orgs" :key="org.value" :value="org.value">{{ org.text }}</option>
          </select>
          <span v-if="validationErrors.org_id" class="error">{{ validationErrors.org_id }}</span>
        </div>
        <div class="form-group">
          <label for="school_name">School Name</label>
          <input v-model="schoolData.school_name" type="text" class="form-control" required>
          <span v-if="validationErrors.school_name" class="error">{{ validationErrors.school_name }}</span>
        </div>
        <div class="form-row">
          <div class="form-group col-md-4">
            <label for="school_building">School Building</label>
            <input v-model="schoolData.school_building" type="text" class="form-control" required>
            <span v-if="validationErrors.school_building" class="error">{{ validationErrors.school_building }}</span>
          </div>
          <div class="form-group col-md-4">
            <label for="area">Area</label>
            <input v-model="schoolData.area" type="text" class="form-control" required>
            <span v-if="validationErrors.area" class="error">{{ validationErrors.area }}</span>
          </div>
          <div class="form-group col-md-4">
            <label for="landmark">Landmark</label>
            <input v-model="schoolData.landmark" type="text" class="form-control" required>
            <span v-if="validationErrors.landmark" class="error">{{ validationErrors.landmark }}</span>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group col-md-6">
            <label for="state">State</label>
            <input v-model="schoolData.state" type="text" class="form-control" required>
            <span v-if="validationErrors.state" class="error">{{ validationErrors.state }}</span>
          </div>
          <div class="form-group col-md-6">
            <label for="city">City</label>
            <input v-model="schoolData.city" type="text" class="form-control" required>
            <span v-if="validationErrors.city" class="error">{{ validationErrors.city }}</span>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group col-md-6">
            <label for="country">Country</label>
            <input v-model="schoolData.country" type="text" class="form-control" required>
            <span v-if="validationErrors.country" class="error">{{ validationErrors.country }}</span>
          </div>
          <div class="form-group col-md-6">
            <label for="pin">PIN Code</label>
            <input v-model="schoolData.pin" type="text" class="form-control" required pattern="^[0-9]{6}$" title="PIN code must be exactly 6 digits">
            <span v-if="validationErrors.pin" class="error">{{ validationErrors.pin }}</span>
          </div>
        </div>
        <button type="button" @click="handleNext" class="btn btn-primary">Next</button>
      </form>
    </div>
    <div v-if="step === 2">
      <h1>Branch Details</h1>
      <form @submit.prevent="handleBranchSubmit">
        <div v-for="title in branchTitles" :key="title.value" class="form-row">
          <div class="form-group col-md-4">
            <label :for="`${title.value}_name`">{{ title.text }} Name</label>
            <input v-model="branchData[`${title.value}_name`]" :id="`${title.value}_name`" type="text" class="form-control" required>
            <span v-if="validationErrors[`${title.value}_name`]" class="error">{{ validationErrors[`${title.value}_name`] }}</span>
          </div>
          <div class="form-group col-md-4">
            <label :for="`${title.value}_email`">{{ title.text }} Email</label>
            <input v-model="branchData[`${title.value}_email`]" :id="`${title.value}_email`" type="email" class="form-control" required>
            <span v-if="validationErrors[`${title.value}_email`]" class="error">{{ validationErrors[`${title.value}_email`] }}</span>
          </div>
          <div class="form-group col-md-4">
            <label :for="`${title.value}_phone`">{{ title.text }} Phone</label>
            <input v-model="branchData[`${title.value}_phone`]" :id="`${title.value}_phone`" type="text" class="form-control" required pattern="^[0-9]{10}$" title="Phone number must be exactly 10 digits">
            <span v-if="validationErrors[`${title.value}_phone`]" class="error">{{ validationErrors[`${title.value}_phone`] }}</span>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">Submit</button>
      </form>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: ['auth', 'check-permission']
})


import { ref, reactive, onMounted } from 'vue';
import axios from 'axios';

const step = ref(1);
const schoolId = ref(null);

const orgs = ref([]);
const schoolData = reactive({
  org_id: '',
  school_name: '',
  school_building: '',
  area: '',
  landmark: '',
  state: '',
  city: '',
  country: '',
  pin: '',
});
const branchData = reactive({
  principal_name: '',
  principal_email: '',
  principal_phone: '',
  vice_principal_name: '',
  vice_principal_email: '',
  vice_principal_phone: '',
  management_name: '',
  management_email: '',
  management_phone: '',
  spoc_name: '',
  spoc_email: '',
  spoc_phone: '',
});
const validationErrors = reactive({});

const branchTitles = [
  { value: 'Principal', text: 'Principal' },
  { value: 'Vice Principal', text: 'Vice Principal' },
  { value: 'Management', text: 'Management' },
  { value: 'SPOC', text: 'SPOC' },
];

const getOrgDetails = async () => {
  try {
    const response = await axios.get('http://localhost:3002/api/getOrgName');
    orgs.value = response.data.map(org => ({ value: org.org_id, text: org.org_name }));
  } catch (error) {
    console.error('Error fetching organizations:', error);
  }
};

const handleNext = () => {
  validationErrors.org_id = !schoolData.org_id ? 'Organization is required' : '';
  validationErrors.school_name = !schoolData.school_name ? 'School name is required' : '';
  validationErrors.school_building = !schoolData.school_building ? 'School building is required' : '';
  validationErrors.area = !schoolData.area ? 'Area is required' : '';
  validationErrors.landmark = !schoolData.landmark ? 'Landmark is required' : '';
  validationErrors.state = !schoolData.state ? 'State is required' : '';
  validationErrors.city = !schoolData.city ? 'City is required' : '';
  validationErrors.country = !schoolData.country ? 'Country is required' : '';
  validationErrors.pin = !/^[0-9]{6}$/.test(schoolData.pin) ? 'PIN code must be exactly 6 digits' : '';

  const isValid = Object.values(validationErrors).every(error => !error);

  if (isValid) {
    step.value = 2;
  }
};

const handleBranchSubmit = async () => {
  try {
    const schoolResponse = await axios.post('http://localhost:3002/api/addSchoolDetails', schoolData);
    schoolId.value = schoolResponse.data.school.school_id;

    const branchDetails = branchTitles.map(title => ({
      title: title.value,
      email: branchData[`${title.value}_email`],
      phone: branchData[`${title.value}_phone`],
      name: branchData[`${title.value}_name`],
      branch_id: schoolId.value,
    }));

    await axios.post('http://localhost:3002/api/addBranchDetails', { branchDetails });
    alert('Branch details added successfully');
    step.value = 1;
    // Reset form data
    Object.keys(schoolData).forEach(key => schoolData[key] = '');
    Object.keys(branchData).forEach(key => branchData[key] = '');
  } catch (error) {
    console.error('Error adding branch details:', error);
  }
};

onMounted(() => {
  getOrgDetails();
});
</script>

<style scoped>
.form-group {
  margin-bottom: 1rem;
}
.form-row {
  display: flex;
  justify-content: space-between;
}
.form-row .form-group {
  flex: 1;
  margin-right: 1rem;
}
.form-row .form-group:last-child {
  margin-right: 0;
}
.error {
  color: red;
  font-size: 0.9em;
  margin-top: 0.5em;
  display: block;
}
</style>


