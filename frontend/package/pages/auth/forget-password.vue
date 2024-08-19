<script setup lang="ts">
/*-For Set Blank Layout-*/
definePageMeta({
  layout: "blank",
});

import { ref } from "vue";
import axios from "axios";

const email = ref("");
const message = ref("");
const loading = ref(false); 

const sendResetLink = async () => {
  loading.value = true; 
  message.value = ""; 

  try {
    const response = await axios.post(
      "http://localhost:3002/api/forgot-password",
      { user_email: email.value }
    );
    message.value = "Password reset email sent successfully!";
  } catch (error) {
    message.value = "Error sending reset link";
    console.error(error);
  } finally {
    loading.value = false; 
  }
};
</script>

<template>
  <div class="authentication">
    <v-container fluid class="pa-3">
      <v-row class="h-100vh d-flex justify-center align-center">
        <v-col cols="12" lg="4" xl="3" class="d-flex align-center">
          <v-card
            rounded="md"
            elevation="10"
            class="px-sm-1 px-0 withbg mx-auto"
            max-width="500"
          >
            <v-card-item class="pa-sm-8">
              <div class="d-flex justify-center py-4">
                <LayoutFullLogo />
              </div>
              <form @submit.prevent="sendResetLink">
                <div class="form-group">
                  <v-label class="font-weight-bold mb-1">Email</v-label>
                  <v-text-field
                    v-model="email"
                    variant="outlined"
                    type="email"
                    required
                  ></v-text-field>
                </div>
                <v-btn
                  type="submit"
                  color="primary"
                  class="btn btn-primary"
                  size="large"
                  block
                  flat
                  :loading="loading" 
                  :disabled="loading"
                >
                  Send Reset Link
                </v-btn>
              </form>
              <p v-if="message" class="mt-3">{{ message }}</p>
              <h6
                class="text-h6 text-muted font-weight-medium d-flex justify-center align-center mt-3"
              >
                <NuxtLink
                  to="/auth/login"
                  class="text-primary text-decoration-none text-body-1 opacity-1 font-weight-medium pl-2 mt-6"
                >
                  Back to Login
                </NuxtLink>
              </h6>
            </v-card-item>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

