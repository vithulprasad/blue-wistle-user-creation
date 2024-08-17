import { createRouter, createWebHistory } from 'vue-router';
import Organization from '@/components/OrganizationDetails.vue';
import ForgotPassword from '@/components/auth/ForgotPassword.vue';
import ResetPassword from '@/components/auth/ResetPassword.vue';

const routes = [
  {
    path: '/organization',
    name: 'Organization',
    component: Organization,
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
