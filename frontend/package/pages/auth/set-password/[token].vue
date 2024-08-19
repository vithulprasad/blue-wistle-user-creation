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
              <form @submit.prevent="submitPassword">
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
                <v-btn type="submit" color="primary" class="btn btn-primary">Set Password</v-btn>
              </form>
              <v-alert v-if="errorMessage" type="error" class="mt-3">
                {{ errorMessage }}
              </v-alert>
              <v-alert v-if="successMessage" type="success" class="mt-3">
                {{ successMessage }}
              </v-alert>
            </v-card-item>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
definePageMeta({
  layout: 'blank',
});

import axios from "axios";
import { useRoute, useRouter } from "vue-router";
import { ref } from 'vue';

export default {
  data() {
    return {
      password: "",
      confirmPassword: "",
      errorMessage: "",
      successMessage: "",
      showPassword: false,
    };
  },
  setup() {
    const route = useRoute();
    const router = useRouter();
    return { route, router };
  },
  methods: {
    toggleShowPassword() {
      this.showPassword = !this.showPassword;
    },
    async submitPassword() {
      try {
        const response = await axios.post(
          `http://localhost:3002/api/set-password/${this.route.params.token}`,
          {
            password: this.password,
            confirmPassword: this.confirmPassword,
          }
        );
        this.successMessage = response.data.message;
        this.errorMessage = "";
        setTimeout(() => {
          this.$router.push("/auth/login");
        }, 1000);
      } catch (error) {
        this.successMessage = "";
        this.errorMessage = error.response?.data?.message || "An error occurred";
      }
    },
  },
};
</script>

<style scoped>
.container {
  max-width: 500px;
  margin: auto;
  padding-top: 50px;
}
</style>
