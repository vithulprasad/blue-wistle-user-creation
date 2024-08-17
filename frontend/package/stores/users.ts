// stores/user.ts
import { defineStore } from 'pinia';
import axios from 'axios';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    role_id: localStorage.getItem('role_id') || null,
    permissions: [] as string[],
    userModules: [] as any[], // Adjusted type for modules
    accessibleRoutes: [] as string[], // Store the accessible routes
    modulesPromise: null as Promise<any> | null,
  }),
  actions: {
    async fetchUserModules() {
      if (!this.role_id) return;

      // If the promise is already in progress, return it
      if (this.modulesPromise) {
        return this.modulesPromise;
      }

      // Create a new promise to fetch user modules
      this.modulesPromise = axios.get(`http://localhost:3002/api/get-permissions/${this.role_id}`)
        .then(response => {
          this.userModules = response.data;
          this.accessibleRoutes = response.data.map(module => module.module_route); // Store accessible routes

          if (this.accessibleRoutes.includes('/school-management/view-school-branches')) {
            this.accessibleRoutes.push('/school-management/add-school');
          }
          
          return response.data;
        })
        .catch(error => {
          console.error('Error fetching user modules:', error);
          throw error;
        })
        .finally(() => {
          // Clear the promise once the request is complete
          this.modulesPromise = null;
        });

      return this.modulesPromise;
    },
    setToken(token: string) {
      this.token = token;
      localStorage.setItem('token', token);
    },
    setRoleId(roleId: string) {
      this.role_id = roleId;
      localStorage.setItem('role_id', roleId);
    },
    clearSession() {
      this.token = null;
      this.role_id = null;
      this.permissions = [];
      this.userModules = [];
      this.accessibleRoutes = [];
      this.modulesPromise = null; // Clear the promise
      localStorage.removeItem('token');
      localStorage.removeItem('role_id');
    },
    logout() {
      if (this.token) {
        this.clearSession();
        const router = useRouter();
        return navigateTo('/auth/login');
      }
    }
  }
});
