<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useUserStore } from '@/stores/users';

const user_email = ref('');
const password = ref('');
const router = useRouter();
const errorMessage = ref('');
const userStore = useUserStore();

const login = async () => {
  if (!user_email.value || !password.value) {
    errorMessage.value = 'All fields are required';
    return;
  }

  try {
    const response = await axios.post('http://localhost:3002/api/login', {
      user_email: user_email.value,
      password: password.value,
    });

    if (response.data.status === 'success') {
      userStore.setToken(response.data.token);
      userStore.setRoleId(response.data.role_id);
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('role_id', response.data.role_id);
      router.push('/');
    } else {
      errorMessage.value = response.data.message;
    }
  } catch (error) {
    errorMessage.value = 'Unable to login. Please try again later.';
    console.error('Error logging in:', error);
  }
};
</script>

<template>
  <v-row class="d-flex mb-3">
    <v-col cols="12">
      <v-label class="font-weight-bold mb-1">Email</v-label>
      <v-text-field v-model="user_email" variant="outlined" hide-details color="primary"></v-text-field>
    </v-col>
    <v-col cols="12">
      <v-label class="font-weight-bold mb-1">Password</v-label>
      <v-text-field v-model="password" variant="outlined" type="password" hide-details color="primary"></v-text-field>
    </v-col>
    <v-col cols="12" class="pt-0">
      <div class="d-flex flex-wrap align-center ml-n2">
        <div class="ml-sm-auto">
          <NuxtLink to="/auth/forget-password" class="text-primary text-decoration-none text-body-1 opacity-1 font-weight-medium">
            Forgot Password?
          </NuxtLink>
        </div>
      </div>
    </v-col>
    <v-col cols="12" class="pt-0">
      <v-btn @click="login" color="primary" size="large" block flat>Sign in</v-btn>
    </v-col>
    <v-col cols="12">
      <div v-if="errorMessage" class="alert alert-danger" role="alert">
        {{ errorMessage }}
      </div>
    </v-col>
  </v-row>
</template>

<style scoped>
.alert {
  margin-top: 1rem;
}
</style>
