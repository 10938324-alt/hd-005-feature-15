<script setup>
import { reactive } from 'vue';

defineProps({
  label: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['submit']);

const form = reactive({
  rating: 5,
  reviewer: '',
  text: ''
});

function submitReview() {
  if (!form.text.trim()) return;

  emit('submit', {
    rating: form.rating,
    reviewer: form.reviewer,
    text: form.text
  });

  form.rating = 5;
  form.reviewer = '';
  form.text = '';
}
</script>

<template>
  <form class="review-form" @submit.prevent="submitReview">
    <h4>{{ label }}</h4>
    <div class="review-fields">
      <label>
        星级
        <select v-model.number="form.rating">
          <option v-for="star in [5, 4, 3, 2, 1]" :key="star" :value="star">{{ star }} 星</option>
        </select>
      </label>
      <label>
        评价人
        <input v-model="form.reviewer" placeholder="姓名或昵称" />
      </label>
    </div>
    <textarea v-model="form.text" required rows="3" placeholder="写下借用体验或归还情况"></textarea>
    <button class="secondary-button" type="submit">提交评价</button>
  </form>
</template>
