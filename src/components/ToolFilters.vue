<script setup>
import { TOOL_CATEGORIES, TOOL_STATUSES } from '../constants/toolOptions';

defineProps({
  modelValue: {
    type: Object,
    required: true
  },
  count: {
    type: Number,
    required: true
  }
});

const emit = defineEmits(['update:modelValue', 'clear']);
</script>

<template>
  <section class="panel filters-panel">
    <div class="section-heading inline-heading">
      <div>
        <p>筛选工具</p>
        <h2>{{ count }} 个匹配结果</h2>
      </div>
      <button class="ghost-button" type="button" @click="$emit('clear')">清空</button>
    </div>

    <div class="filters-grid">
      <label>
        类别
        <select :value="modelValue.category" @change="$emit('update:modelValue', { ...modelValue, category: $event.target.value })">
          <option value="全部">全部</option>
          <option v-for="category in TOOL_CATEGORIES" :key="category" :value="category">{{ category }}</option>
        </select>
      </label>
      <label>
        区域
        <input
          :value="modelValue.location"
          placeholder="输入小区或区域"
          @input="$emit('update:modelValue', { ...modelValue, location: $event.target.value })"
        />
      </label>
      <label>
        状态
        <select :value="modelValue.status" @change="$emit('update:modelValue', { ...modelValue, status: $event.target.value })">
          <option value="全部">全部</option>
          <option v-for="status in TOOL_STATUSES" :key="status" :value="status">{{ status }}</option>
        </select>
      </label>
      <label>
        搜索
        <input
          :value="modelValue.keyword"
          placeholder="名称、费用、联系人"
          @input="$emit('update:modelValue', { ...modelValue, keyword: $event.target.value })"
        />
      </label>
    </div>
  </section>
</template>
