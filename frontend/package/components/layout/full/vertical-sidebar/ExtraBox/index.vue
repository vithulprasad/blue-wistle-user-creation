<script setup lang="ts">
import { useUserStore } from '@/stores/users'

const userStore = useUserStore()

const logout = () => {
  if (userStore.token) {
    userStore.logout()
  }
}
</script>
<template>
  <v-sheet
    rounded="md"
    class="ExtraBox hide-menu mx-2 py-2 flex-end"
  >
    <div class="d-flex">
      <button @click="logout" class="btn btn-primary">Logout</button>
    </div>
  </v-sheet>
</template>
<style lang="scss">
.ExtraBox {
  position: relative;
}
.line-height-none {
  line-height: normal;
}
</style>
