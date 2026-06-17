<script setup>
import { averageRating } from '../utils/ratings';

defineProps({
  tools: {
    type: Array,
    required: true
  },
  selectedId: {
    type: String,
    default: ''
  }
});

defineEmits(['select']);
</script>

<template>
  <section class="tool-list" aria-label="工具列表">
    <button
      v-for="tool in tools"
      :key="tool.id"
      class="tool-card"
      :class="{ active: tool.id === selectedId }"
      type="button"
      @click="$emit('select', tool.id)"
    >
      <img v-if="tool.photo" :src="tool.photo" :alt="tool.name" />
      <div v-else class="photo-placeholder">{{ tool.name.slice(0, 2) }}</div>
      <div class="tool-card-body">
        <div class="card-title-row">
          <h3>{{ tool.name }}</h3>
          <span class="status-pill" :class="`status-${tool.status}`">{{ tool.status }}</span>
        </div>
        <p>{{ tool.category }} · {{ tool.condition }} · {{ tool.location }}</p>
        <div class="meta-row">
          <span>{{ tool.pricing }}</span>
          <span>★ {{ averageRating(tool.ownerReviews) || '暂无' }}</span>
        </div>
      </div>
    </button>
    <div v-if="!tools.length" class="empty-state">没有匹配的共享工具</div>
  </section>
</template>
