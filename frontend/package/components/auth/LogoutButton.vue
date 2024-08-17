<script setup lang="ts">
import { useUserStore } from '@/stores/users'
import { useRouter } from 'vue-router'

const userStore = useUserStore()
const router = useRouter()

const logout = () => {
  userStore.clearSession()
  router.push('/auth/login')
}
</script>

<template>
  <button @click="logout">Logout</button>
</template>
