<template>
    <h1>YPC-page</h1>
</template>

<script setup>
definePageMeta({
  middleware: ['auth', 'check-permission']
})

</script>