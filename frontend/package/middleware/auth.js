import { useUserStore } from '@/stores/users'

export default defineNuxtRouteMiddleware((to, from) => {
  const userStore = useUserStore()
  const token = userStore.token

  if (!token) {
    return navigateTo('/auth/login')
  }
})
