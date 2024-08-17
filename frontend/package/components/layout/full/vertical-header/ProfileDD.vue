]
<template>
  <div class="d-flex p-4 pb-2">
    <v-avatar
      size="35"
      class="profileBtn custom-hover-primary"
      variant="text"
      icon
    >
      <img src="/images/users/avatar-1.jpg" height="35" alt="user" />
    </v-avatar>
    <div>
      <h5 class="m-0">{{ user.user_name }}</h5>
      <p class="m-0 fs-8">{{ user.role }}</p>
    </div>
  </div>
</template>

<!-- <template>
    <div>
      <v-menu :close-on-content-click="false">
        <template v-slot:activator="{ props }">
          <v-btn class="profileBtn custom-hover-primary" variant="text" v-bind="props" icon>
            <v-avatar size="35">
              <img src="/images/users/avatar-1.jpg" height="35" alt="user" />
            </v-avatar>
          </v-btn>
        </template>
        <v-sheet rounded="md" width="200" elevation="10" class="mt-2">
          <div class="pt-4 pb-4 px-5 text-center">
            <div>
              <span>User: {{ user.user_name }}</span>
            </div>
            <LogoutButton />
          </div>
        </v-sheet>
      </v-menu>
    </div>
  </template> -->

<script setup lang="ts">
import { ref, onMounted } from "vue";
import axios from "axios";
import { UserIcon, ListCheckIcon } from "vue-tabler-icons";

const user = ref({ user_name: "" , role: ""});

onMounted(async () => {
  try {
    const response = await axios.get("http://localhost:3002/api/user-profile", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });
    user.value = response.data;
    console.log(response.data);
  } catch (error) {
    console.error("Error fetching user details:", error);
  }
});
</script>
