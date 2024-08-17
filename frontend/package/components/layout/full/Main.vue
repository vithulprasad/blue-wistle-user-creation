<script setup lang="ts">
import { ref, shallowRef, onMounted } from 'vue';
import axios from 'axios';
import { Menu2Icon } from 'vue-tabler-icons';
// import LayoutFullLogo from './components/LayoutFullLogo.vue';
// import LayoutFullVerticalSidebarNavGroup from './components/NavGroup/index.vue';
// import LayoutFullVerticalSidebarNavItem from './components/NavItem/index.vue';
// import LayoutFullVerticalHeaderNotificationDD from './components/LayoutFullVerticalHeaderNotificationDD.vue';
// import LayoutFullVerticalHeaderProfileDD from './components/LayoutFullVerticalHeaderProfileDD.vue';
// import LayoutFullVerticalSidebarExtraBox from './components/LayoutFullVerticalSidebarExtraBox.vue';

interface menu {
  header?: string;
  title?: string;
  icon?: any;
  to?: string;
  chip?: string;
  chipColor?: string;
  chipVariant?: string;
  chipIcon?: string;
  children?: menu[];
  disabled?: boolean;
  type?: string;
  subCaption?: string;
}

const sidebarMenu = shallowRef<menu[]>([]);
const sDrawer = ref(true);

const fetchModules = async () => {
  try {
    const roleId = localStorage.getItem('role_id');

    if (!roleId) {
      console.error("Role ID is not available in local storage.");
      return;
    }

    const response = await axios.get(`http://localhost:3002/api/get-permissions/${roleId}`);
    const modules = response.data;

    console.log("Modules from API:", modules);

    const groupedModules: menu[] = [];

    const groupedByHeader = modules.reduce((acc, mod) => {
      const { module_header, module_name, module_route } = mod;
      if (!acc[module_header]) {
        acc[module_header] = [];
      }
      acc[module_header].push({ title: module_name, to: module_route });
      return acc;
    }, {} as Record<string, menu[]>);

    console.log("Grouped By Header:", groupedByHeader);

    for (const header in groupedByHeader) {
      groupedModules.push({ header });
      groupedModules.push(...groupedByHeader[header]);
    }

    console.log("Final Grouped Modules:", groupedModules);

    sidebarMenu.value = groupedModules;
  } catch (error) {
    console.error("Error fetching modules:", error);
  }
};

onMounted(() => {
  fetchModules();
});
</script>

<template>
  <v-navigation-drawer left elevation="0" app class="leftSidebar" v-model="sDrawer">
    <div class="pa-5">
      <LayoutFullLogo />
    </div>
    <div>
      <perfect-scrollbar class="scrollnavbar">
        <v-list class="pa-6">
          <template v-for="(item, i) in sidebarMenu" :key="i">
            <LayoutFullVerticalSidebarNavGroup :item="item" v-if="item.header" />
            <LayoutFullVerticalSidebarNavItem :item="item" v-else class="leftPadding" />
          </template>
        </v-list>
        <div class="pa-4 sidebar-extra-box">
          <LayoutFullVerticalSidebarExtraBox />
        </div>
      </perfect-scrollbar>
    </div>
  </v-navigation-drawer>
  <v-app-bar elevation="0" height="70">
    <div class="d-flex align-center justify-space-between w-100">
      <div>
        <v-btn class="hidden-lg-and-up ms-md-3 ms-sm-5 ms-3 text-muted" @click="sDrawer = !sDrawer" icon variant="flat" size="small">
          <Menu2Icon size="20" stroke-width="1.5" />
        </v-btn>
        <!-- <LayoutFullVerticalHeaderNotificationDD /> -->
      </div>
      <div>
        <LayoutFullVerticalHeaderProfileDD />
      </div>
    </div>
  </v-app-bar>
</template>

<style scoped>
.sidebar-extra-box {
  padding: 1rem;
  position: absolute;
  bottom: 0;
  width: 100%;
}
</style>