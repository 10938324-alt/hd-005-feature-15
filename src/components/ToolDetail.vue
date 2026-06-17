<script setup>
import { computed } from 'vue';
import { TOOL_STATUSES } from '../constants/toolOptions';
import { averageRating, favorableRate } from '../utils/ratings';
import ReviewForm from './ReviewForm.vue';

const props = defineProps({
  tool: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['status-change', 'review']);

const ownerAverage = computed(() => (props.tool ? averageRating(props.tool.ownerReviews) : 0));
const ownerGoodRate = computed(() => (props.tool ? favorableRate(props.tool.ownerReviews) : 0));

function submitReview(target, review) {
  emit('review', target, review);
}
</script>

<template>
  <aside class="panel detail-panel">
    <template v-if="tool">
      <div class="detail-photo">
        <img v-if="tool.photo" :src="tool.photo" :alt="tool.name" />
        <div v-else>{{ tool.name.slice(0, 2) }}</div>
      </div>

      <div class="detail-title">
        <div>
          <p>{{ tool.category }} · {{ tool.condition }}</p>
          <h2>{{ tool.name }}</h2>
        </div>
        <select :value="tool.status" @change="emit('status-change', $event.target.value)">
          <option v-for="status in TOOL_STATUSES" :key="status" :value="status">{{ status }}</option>
        </select>
      </div>

      <dl class="detail-grid">
        <div>
          <dt>存放位置</dt>
          <dd>{{ tool.location }}</dd>
        </div>
        <div>
          <dt>费用</dt>
          <dd>{{ tool.pricing }}</dd>
        </div>
        <div>
          <dt>可借用时段</dt>
          <dd>{{ tool.availability }}</dd>
        </div>
        <div>
          <dt>联系人方式</dt>
          <dd>{{ tool.contact }}</dd>
        </div>
      </dl>

      <div class="owner-summary">
        <div>
          <span>拥有者</span>
          <strong>{{ tool.ownerName }}</strong>
        </div>
        <div>
          <span>共享次数</span>
          <strong>{{ tool.shareCount }}</strong>
        </div>
        <div>
          <span>好评率</span>
          <strong>{{ ownerGoodRate || 0 }}%</strong>
        </div>
        <div>
          <span>均分</span>
          <strong>{{ ownerAverage || '暂无' }}</strong>
        </div>
      </div>

      <div class="reviews-block">
        <ReviewForm label="借用者评价工具拥有者" @submit="submitReview('owner', $event)" />
        <ReviewForm label="工具拥有者评价借用者" @submit="submitReview('borrower', $event)" />
      </div>

      <div class="reviews-list">
        <h3>工具评价</h3>
        <article v-for="review in tool.ownerReviews" :key="review.id">
          <span>{{ '★'.repeat(review.rating) }}</span>
          <p>{{ review.text }}</p>
          <small>{{ review.reviewer }} · {{ review.createdAt }}</small>
        </article>
        <p v-if="!tool.ownerReviews.length" class="muted">暂无工具评价</p>

        <h3>借用者评价</h3>
        <article v-for="review in tool.borrowerReviews" :key="review.id">
          <span>{{ '★'.repeat(review.rating) }}</span>
          <p>{{ review.text }}</p>
          <small>{{ review.reviewer }} · {{ review.createdAt }}</small>
        </article>
        <p v-if="!tool.borrowerReviews.length" class="muted">暂无借用者评价</p>
      </div>
    </template>
    <div v-else class="empty-state">请选择一个工具查看详情</div>
  </aside>
</template>
