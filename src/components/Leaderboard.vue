<script setup>
defineProps({
  items: {
    type: Array,
    required: true
  }
});
</script>

<template>
  <section class="panel leaderboard">
    <div class="section-heading">
      <p>共享达人榜</p>
      <h2>共享次数 × 好评率</h2>
    </div>

    <ol>
      <li v-for="(item, index) in items" :key="`${item.ownerName}-${item.toolName}`">
        <span class="rank">{{ index + 1 }}</span>
        <div>
          <strong>{{ item.ownerName }}</strong>
          <p>{{ item.toolName }} · {{ item.shareCount }} 次 · 好评率 {{ item.goodRate }}%</p>
        </div>
        <b>{{ item.score }}</b>
      </li>
    </ol>
  </section>
</template>
