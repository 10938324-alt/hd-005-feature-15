import { computed, ref, watch } from 'vue';
import { loadTools, resetTools, saveTools } from '../services/storageService';
import { averageRating, favorableRate, leaderboardScore } from '../utils/ratings';

const defaultFilters = {
  category: '全部',
  location: '',
  status: '全部',
  keyword: ''
};

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function byNewest(first, second) {
  return new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime();
}

export function useToolBoard() {
  const tools = ref(loadTools());
  const filters = ref({ ...defaultFilters });
  const selectedToolId = ref(tools.value[0]?.id ?? '');

  watch(
    tools,
    (value) => {
      saveTools(value);
      if (value.length && !value.some((tool) => tool.id === selectedToolId.value)) {
        selectedToolId.value = value[0].id;
      }
    },
    { deep: true }
  );

  const filteredTools = computed(() => {
    const keyword = filters.value.keyword.trim().toLowerCase();
    const location = filters.value.location.trim().toLowerCase();

    return tools.value
      .filter((tool) => filters.value.category === '全部' || tool.category === filters.value.category)
      .filter((tool) => filters.value.status === '全部' || tool.status === filters.value.status)
      .filter((tool) => !location || tool.location.toLowerCase().includes(location))
      .filter((tool) => {
        if (!keyword) return true;
        return [tool.name, tool.category, tool.location, tool.pricing, tool.availability, tool.ownerName]
          .join(' ')
          .toLowerCase()
          .includes(keyword);
      })
      .sort(byNewest);
  });

  const selectedTool = computed(() => {
    return filteredTools.value.find((tool) => tool.id === selectedToolId.value) ?? filteredTools.value[0] ?? null;
  });

  const stats = computed(() => ({
    total: tools.value.length,
    available: tools.value.filter((tool) => tool.status === '可借用').length,
    shared: tools.value.reduce((total, tool) => total + Number(tool.shareCount || 0), 0),
    average: averageRating(tools.value.flatMap((tool) => tool.ownerReviews))
  }));

  const leaderboard = computed(() => {
    return [...tools.value]
      .map((tool) => ({
        ownerName: tool.ownerName,
        toolName: tool.name,
        shareCount: tool.shareCount,
        goodRate: favorableRate(tool.ownerReviews),
        averageRating: averageRating(tool.ownerReviews),
        score: leaderboardScore(tool)
      }))
      .sort((first, second) => second.score - first.score)
      .slice(0, 8);
  });

  function addTool(payload) {
    const tool = {
      ...payload,
      id: createId('tool'),
      shareCount: 0,
      borrowerReviews: [],
      ownerReviews: [],
      createdAt: new Date().toISOString()
    };
    tools.value = [tool, ...tools.value];
    selectedToolId.value = tool.id;
  }

  function updateStatus(toolId, status) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (tool) tool.status = status;
  }

  function addReview(toolId, target, review) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (!tool) return;

    const listKey = target === 'borrower' ? 'borrowerReviews' : 'ownerReviews';
    tool[listKey].unshift({
      id: createId('review'),
      rating: Number(review.rating),
      text: review.text.trim(),
      reviewer: review.reviewer.trim() || '社区居民',
      createdAt: new Date().toISOString().slice(0, 10)
    });

    if (target === 'owner') {
      tool.shareCount += 1;
    }
  }

  function clearFilters() {
    filters.value = { ...defaultFilters };
  }

  function restoreDemoData() {
    tools.value = resetTools();
    selectedToolId.value = tools.value[0]?.id ?? '';
    clearFilters();
  }

  return {
    tools,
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
  };
}
