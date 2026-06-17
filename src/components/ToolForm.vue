<script setup>
import { reactive, ref } from 'vue';
import { TOOL_CATEGORIES, TOOL_CONDITIONS, TOOL_STATUSES } from '../constants/toolOptions';

const emit = defineEmits(['submit']);

const emptyForm = {
  name: '',
  category: TOOL_CATEGORIES[0],
  condition: TOOL_CONDITIONS[2],
  location: '',
  pricing: '免费借用',
  availability: '',
  contact: '',
  ownerName: '',
  photo: '',
  status: TOOL_STATUSES[0]
};

const form = reactive({ ...emptyForm });
const photoName = ref('');

function resetForm() {
  Object.assign(form, emptyForm);
  photoName.value = '';
}

function handlePhoto(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  photoName.value = file.name;
  const reader = new FileReader();
  reader.onload = () => {
    form.photo = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}

function submitForm() {
  if (!form.name.trim() || !form.location.trim() || !form.contact.trim() || !form.ownerName.trim()) {
    return;
  }

  emit('submit', {
    ...form,
    name: form.name.trim(),
    location: form.location.trim(),
    contact: form.contact.trim(),
    ownerName: form.ownerName.trim(),
    pricing: form.pricing.trim() || '免费借用',
    availability: form.availability.trim() || '可协商'
  });
  resetForm();
}
</script>

<template>
  <form class="panel tool-form" @submit.prevent="submitForm">
    <div class="section-heading">
      <p>发布共享</p>
      <h2>登记闲置工具</h2>
    </div>

    <label>
      工具名称
      <input v-model="form.name" required placeholder="如：电钻、梯子、烧烤架" />
    </label>

    <div class="form-grid">
      <label>
        类别
        <select v-model="form.category">
          <option v-for="category in TOOL_CATEGORIES" :key="category" :value="category">{{ category }}</option>
        </select>
      </label>
      <label>
        新旧程度
        <select v-model="form.condition">
          <option v-for="condition in TOOL_CONDITIONS" :key="condition" :value="condition">{{ condition }}</option>
        </select>
      </label>
    </div>

    <label>
      存放位置
      <input v-model="form.location" required placeholder="所在小区或区域" />
    </label>

    <div class="form-grid">
      <label>
        押金或租金
        <input v-model="form.pricing" placeholder="免费借用/押金50元/日租10元" />
      </label>
      <label>
        可借用时段
        <input v-model="form.availability" placeholder="周末全天/工作日晚间" />
      </label>
    </div>

    <div class="form-grid">
      <label>
        联系人
        <input v-model="form.ownerName" required placeholder="姓名或昵称" />
      </label>
      <label>
        联系方式
        <input v-model="form.contact" required placeholder="手机号/微信/门牌留言" />
      </label>
    </div>

    <div class="form-grid">
      <label>
        状态
        <select v-model="form.status">
          <option v-for="status in TOOL_STATUSES" :key="status" :value="status">{{ status }}</option>
        </select>
      </label>
      <label class="file-field">
        工具照片
        <input accept="image/*" type="file" @change="handlePhoto" />
        <span>{{ photoName || '可选，保存为本地 base64' }}</span>
      </label>
    </div>

    <button class="primary-button" type="submit">发布工具</button>
  </form>
</template>
