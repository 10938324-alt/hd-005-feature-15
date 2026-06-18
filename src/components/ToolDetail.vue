<script setup>
import { computed, reactive } from 'vue';
import { TOOL_STATUSES } from '../constants/toolOptions';
import { averageRating, favorableRate } from '../utils/ratings';
import ReviewForm from './ReviewForm.vue';

const props = defineProps({
  tool: {
    type: Object,
    default: null
  }
});

const emit = defineEmits([
  'status-change',
  'review',
  'return-review',
  'request-borrow',
  'approve-request',
  'reject-request',
  'clear-notification'
]);

const ownerAverage = computed(() => (props.tool ? averageRating(props.tool.ownerReviews) : 0));
const ownerGoodRate = computed(() => (props.tool ? favorableRate(props.tool.ownerReviews) : 0));

const borrowForm = reactive({
  borrowerName: '',
  purpose: '',
  contact: ''
});

function submitReview(target, review) {
  emit('review', target, review);
}

function submitReturnReview(review) {
  emit('return-review', review);
}

function submitBorrowRequest() {
  if (!borrowForm.purpose.trim()) return;
  emit('request-borrow', {
    borrowerName: borrowForm.borrowerName,
    purpose: borrowForm.purpose,
    contact: borrowForm.contact
  });
  borrowForm.borrowerName = '';
  borrowForm.purpose = '';
  borrowForm.contact = '';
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
        <div class="status-wrapper">
          <select :value="tool.status" @change="emit('status-change', $event.target.value)">
            <option v-for="status in TOOL_STATUSES" :key="status" :value="status">{{ status }}</option>
          </select>
          <span v-if="tool.autoFlowFrozen" class="frozen-badge" title="自动流转已冻结，完成一次借用周期后恢复">⛔ 已冻结</span>
        </div>
      </div>

      <div v-if="tool.notifications && tool.notifications.length" class="notifications-block">
        <div class="notifications-header">
          <strong>状态提醒</strong>
        </div>
        <div
          v-for="notif in tool.notifications"
          :key="notif.id"
          class="notification-item"
          :class="`notif-${notif.type}`"
        >
          <span class="notif-text">{{ notif.text }}</span>
          <button class="notif-close" type="button" title="关闭提醒" @click="emit('clear-notification', notif.id)">×</button>
        </div>
      </div>

      <div v-if="tool.activeBorrow" class="active-borrow-block">
        <h4>📌 借用中</h4>
        <div class="borrow-info">
          <div><span>借用者：</span><strong>{{ tool.activeBorrow.borrowerName }}</strong></div>
          <div><span>用途：</span>{{ tool.activeBorrow.purpose }}</div>
          <div><span>联系方式：</span>{{ tool.activeBorrow.contact }}</div>
          <div><span>借出日期：</span>{{ tool.activeBorrow.startedAt }}</div>
        </div>
      </div>

      <div v-if="tool.status === '可借用'" class="borrow-request-block">
        <h4>🙋 申请借用</h4>
        <form class="borrow-form" @submit.prevent="submitBorrowRequest">
          <label>
            姓名
            <input v-model="borrowForm.borrowerName" placeholder="您的姓名或昵称" />
          </label>
          <label>
            用途
            <input v-model="borrowForm.purpose" required placeholder="简要说明使用用途" />
          </label>
          <label>
            联系方式
            <input v-model="borrowForm.contact" placeholder="手机号或微信" />
          </label>
          <button class="primary-button" type="submit">提交申请</button>
        </form>
      </div>

      <div v-if="tool.borrowRequests && tool.borrowRequests.length" class="pending-requests-block">
        <h4>⏳ 待处理申请（{{ tool.borrowRequests.length }}）</h4>
        <div v-for="req in tool.borrowRequests" :key="req.id" class="request-item">
          <div class="request-info">
            <div><strong>{{ req.borrowerName }}</strong> · {{ req.createdAt }}</div>
            <div class="muted">用途：{{ req.purpose }}</div>
            <div class="muted">联系：{{ req.contact }}</div>
          </div>
          <div class="request-actions">
            <button class="primary-button small" type="button" @click="emit('approve-request', req.id)">同意</button>
            <button class="ghost-button small" type="button" @click="emit('reject-request', req.id)">拒绝</button>
          </div>
        </div>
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
        <div v-if="tool.activeBorrow" class="return-review-section">
          <div class="return-review-notice">
            <strong>📝 归还确认</strong>
            <p class="muted">请在工具实际归还后填写，此确认将触发工具状态流转。</p>
          </div>
          <ReviewForm
            label="归还确认（借用者→工具拥有者）"
            :show-anomaly-option="true"
            @submit="submitReturnReview($event)"
          />
        </div>

        <div v-if="tool.activeBorrow" class="divider-line"></div>

        <div class="regular-review-section">
          <div v-if="tool.activeBorrow" class="muted small-text">
            💡 下方为普通评价区，不会影响工具状态、共享次数或维护判断
          </div>
          <ReviewForm
            :label="tool.activeBorrow ? '补充评价工具' : '借用者评价工具拥有者'"
            :show-anomaly-option="false"
            @submit="submitReview('owner', $event)"
          />
          <ReviewForm label="工具拥有者评价借用者" @submit="submitReview('borrower', $event)" />
        </div>
      </div>

      <div class="reviews-list">
        <h3>工具评价</h3>
        <article v-for="review in tool.ownerReviews" :key="review.id">
          <div class="review-header">
            <span>{{ '★'.repeat(review.rating) }}</span>
            <span v-if="review.isReturn" class="return-tag">✓ 归还</span>
            <span v-if="review.hasAnomaly" class="anomaly-tag">⚠ 异常</span>
          </div>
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
