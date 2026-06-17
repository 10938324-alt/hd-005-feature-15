<script setup>
import Leaderboard from './components/Leaderboard.vue';
import ToolDetail from './components/ToolDetail.vue';
import ToolFilters from './components/ToolFilters.vue';
import ToolForm from './components/ToolForm.vue';
import ToolList from './components/ToolList.vue';
import { useToolBoard } from './composables/useToolBoard';

const {
  filters,
  selectedToolId,
  filteredTools,
  selectedTool,
  stats,
  leaderboard,
  addTool,
  updateStatus,
  addReview,
  clearFilters,
  restoreDemoData
} = useToolBoard();

function handleReview(target, review) {
  if (!selectedTool.value) return;
  addReview(selectedTool.value.id, target, review);
}
</script>

<template>
  <main class="app-shell">
    <header class="hero">
      <div>
        <p>社区共享工具站</p>
        <h1>让闲置工具在邻里之间流动起来</h1>
      </div>
      <button class="ghost-button" type="button" @click="restoreDemoData">恢复示例数据</button>
    </header>

    <section class="stats-bar" aria-label="共享统计">
      <div>
        <span>工具总数</span>
        <strong>{{ stats.total }}</strong>
      </div>
      <div>
        <span>可借用</span>
        <strong>{{ stats.available }}</strong>
      </div>
      <div>
        <span>累计共享</span>
        <strong>{{ stats.shared }}</strong>
      </div>
      <div>
        <span>平均评分</span>
        <strong>{{ stats.average || '暂无' }}</strong>
      </div>
    </section>

    <section class="workspace">
      <div class="left-column">
        <ToolForm @submit="addTool" />
        <Leaderboard :items="leaderboard" />
      </div>

      <div class="middle-column">
        <ToolFilters v-model="filters" :count="filteredTools.length" @clear="clearFilters" />
        <ToolList :tools="filteredTools" :selected-id="selectedToolId" @select="selectedToolId = $event" />
      </div>

      <ToolDetail
        :tool="selectedTool"
        @status-change="updateStatus(selectedTool.id, $event)"
        @review="handleReview"
      />
    </section>
  </main>
</template>
