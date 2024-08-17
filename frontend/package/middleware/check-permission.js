import { useUserStore } from '@/stores/users';

export default defineNuxtRouteMiddleware(async (to, from) => {
  const userStore = useUserStore();

  // Ensure the user modules are fetched
  if (userStore.userModules.length === 0) {
    await userStore.fetchUserModules();
  }

  // Get the list of accessible routes
  const accessibleRoutes = userStore.accessibleRoutes;

  // Check if the requested route is accessible
  const requestedRoute = to.path;

  if (!accessibleRoutes.includes(requestedRoute)) {
    // Redirect to the home page if the user does not have access
    return navigateTo('/');
  }
});
