<script setup lang="ts">
/*-For Set Blank Layout-*/
definePageMeta({
  layout: "blank",
});

import { ref } from 'vue';
import axios from 'axios';
import { useRoute } from 'vue-router';

const route = useRoute();
const password = ref('');
const confirmPassword = ref('');
const message = ref('');
const showPassword = ref(false);

const toggleShowPassword = () => {
  showPassword.value = !showPassword.value;
};

const resetPassword = async () => {
  try {
    const response = await axios.post(`http://localhost:3002/api/reset-password/${route.params.token}`, {
      password: password.value,
      confirmPassword: confirmPassword.value,
    });
    message.value = response.data.message;
    password.value = '';
    confirmPassword.value = '';
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      message.value = error.response.data.message;
    } else {
      message.value = 'Error resetting password';
    }
    console.error(error);
  }
};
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
              <form @submit.prevent="resetPassword">
                <div class="form-group">
                  <v-label for="password">New Password</v-label>
                  <v-text-field
                    v-model="password"
                    :type="showPassword ? 'text' : 'password'"
                    class="form-control"
                    required
                  ></v-text-field>
                </div>
                <div class="form-group">
                  <v-label for="confirmPassword">Confirm Password</v-label>
                  <v-text-field
                    v-model="confirmPassword"
                    :type="showPassword ? 'text' : 'password'"
                    class="form-control"
                    required
                  ></v-text-field>
                  <v-btn @click="toggleShowPassword" text small class="my-2">
                    {{ showPassword ? 'Hide' : 'Show' }} Password
                  </v-btn>
                </div>
                <v-btn type="submit" color="primary" class="btn btn-primary">Reset Password</v-btn>
              </form>
              <v-alert v-if="message" type="info" class="mt-3">
                {{ message }}
              </v-alert>
              <h6
                class="text-h6 text-muted font-weight-medium d-flex justify-center align-center mt-3"
              >
                <NuxtLink
                  to="/auth/login"
                  class="text-primary text-decoration-none text-body-1 opacity-1 font-weight-medium pl-2 mt-6"
                >
                  Back to Login</NuxtLink
                >
              </h6>
            </v-card-item>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<style scoped>
.container {
  max-width: 500px;
  margin: auto;
  padding-top: 50px;
}
</style>
