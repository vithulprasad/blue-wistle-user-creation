<template>
  <form @submit.prevent="handleSubmit">
    <div v-for="field in fields" :key="field.name" class="mb-3">
      <label :for="field.name" class="form-label">{{ field.label }}</label>
      <input
        v-if="field.type === 'text' || field.type === 'email'"
        :type="field.type"
        :name="field.name"
        v-model="formData[field.name]"
        :id="field.name"
        class="form-control"
        :pattern="field.validation"
        :title="field.validationMessage"
        required
      />
      <select
        v-if="field.type === 'select'"
        :name="field.name"
        v-model="formData[field.name]"
        :id="field.name"
        class="form-control"
        required
      >
        <option v-for="option in field.options" :key="option.value" :value="option.value">{{ option.text }}</option>
      </select>
    </div>
    <button type="submit" class="btn btn-primary">{{ buttonText }}</button>
  </form>
</template>

<script setup>
import { reactive, watch } from 'vue';

const props = defineProps({
  fields: Array,
  buttonText: String,
  onSubmit: Function,
});

const emit = defineEmits(['submit']);

const formData = reactive({});

watch(
  () => props.fields,
  (newFields) => {
    newFields.forEach((field) => {
      if (!(field.name in formData)) {
        formData[field.name] = '';
      }
    });
  },
  { immediate: true }
);

const handleSubmit = () => {
  emit('submit', { ...formData });
};
</script>
