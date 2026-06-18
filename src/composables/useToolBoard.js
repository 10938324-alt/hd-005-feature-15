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

function normalizeTool(tool) {
  return {
    autoFlowFrozen: false,
    borrowRequests: [],
    activeBorrow: null,
    notifications: [],
    ...tool,
    borrowerReviews: tool.borrowerReviews || [],
    ownerReviews: tool.ownerReviews || []
  };
}

export function useToolBoard() {
  const tools = ref(loadTools().map(normalizeTool));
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
    const tool = normalizeTool({
      ...payload,
      id: createId('tool'),
      status: '可借用',
      shareCount: 0,
      borrowerReviews: [],
      ownerReviews: [],
      createdAt: new Date().toISOString()
    });
    tools.value = [tool, ...tools.value];
    selectedToolId.value = tool.id;
  }

  function updateStatus(toolId, status, manual = true) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (!tool) return;
    tool.status = status;
    if (manual) {
      tool.autoFlowFrozen = true;
      tool.notifications.unshift({
        id: createId('notif'),
        type: 'info',
        text: `已手动切换为「${status}」，自动流转规则暂时冻结，完成一次借用→归还周期后恢复。`,
        createdAt: new Date().toISOString().slice(0, 10)
      });
    }
  }

  function requestBorrow(toolId, borrowerInfo) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (!tool || tool.status !== '可借用') return;

    tool.borrowRequests.unshift({
      id: createId('borrow'),
      borrowerName: borrowerInfo.borrowerName.trim() || '社区居民',
      purpose: borrowerInfo.purpose.trim(),
      contact: borrowerInfo.contact.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      status: 'pending'
    });
  }

  function approveBorrowRequest(toolId, requestId) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (!tool) return;

    const request = tool.borrowRequests.find((r) => r.id === requestId);
    if (!request || request.status !== 'pending') return;

    request.status = 'approved';
    tool.activeBorrow = {
      requestId,
      borrowerName: request.borrowerName,
      purpose: request.purpose,
      contact: request.contact,
      startedAt: new Date().toISOString().slice(0, 10),
      frozenAtStart: tool.autoFlowFrozen
    };
    tool.borrowRequests = tool.borrowRequests.filter((r) => r.id !== requestId);

    if (!tool.autoFlowFrozen) {
      tool.status = '已借出';
      tool.notifications.unshift({
        id: createId('notif'),
        type: 'success',
        text: `借用申请已同意，状态自动更新为「已借出」。`,
        createdAt: new Date().toISOString().slice(0, 10)
      });
    } else {
      tool.notifications.unshift({
        id: createId('notif'),
        type: 'warning',
        text: `借用申请已同意。当前自动流转已冻结，请手动更新状态。`,
        createdAt: new Date().toISOString().slice(0, 10)
      });
    }
  }

  function rejectBorrowRequest(toolId, requestId) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (!tool) return;
    tool.borrowRequests = tool.borrowRequests.filter((r) => r.id !== requestId);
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
      hasAnomaly: false,
      isReturn: false,
      createdAt: new Date().toISOString().slice(0, 10)
    });
  }

  function addReturnReview(toolId, review) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (!tool || !tool.activeBorrow) return;

    const hasAnomaly = review.hasAnomaly === true;

    tool.ownerReviews.unshift({
      id: createId('review'),
      rating: Number(review.rating),
      text: review.text.trim(),
      reviewer: review.reviewer.trim() || '社区居民',
      hasAnomaly,
      isReturn: true,
      createdAt: new Date().toISOString().slice(0, 10)
    });

    tool.shareCount += 1;

    if (!tool.autoFlowFrozen) {
      if (!hasAnomaly) {
        tool.status = '可借用';
        tool.notifications.unshift({
          id: createId('notif'),
          type: 'success',
          text: `归还确认已提交，无异常记录，状态自动恢复为「可借用」。`,
          createdAt: new Date().toISOString().slice(0, 10)
        });
      } else {
        tool.notifications.unshift({
          id: createId('notif'),
          type: 'warning',
          text: `归还确认已提交，存在异常记录，请手动确认状态。`,
          createdAt: new Date().toISOString().slice(0, 10)
        });
      }
    }

    const returnReviews = tool.ownerReviews.filter((r) => r.isReturn);
    const recentReturns = returnReviews.slice(0, 3);
    if (recentReturns.length === 3) {
      const avg = averageRating(recentReturns);
      if (avg < 3 && !tool.autoFlowFrozen) {
        tool.status = '维护中';
        tool.notifications.unshift({
          id: createId('notif'),
          type: 'danger',
          text: `近3次归还评价均分（${avg}分）低于3分，已自动标记为「维护中」，请发布者及时检查维护。`,
          createdAt: new Date().toISOString().slice(0, 10)
        });
      } else if (avg < 3 && tool.autoFlowFrozen) {
        tool.notifications.unshift({
          id: createId('notif'),
          type: 'danger',
          text: `近3次归还评价均分（${avg}分）低于3分，建议标记为维护中（当前自动流转已冻结）。`,
          createdAt: new Date().toISOString().slice(0, 10)
        });
      }
    }

    const wasFrozenAtStart = tool.activeBorrow.frozenAtStart === true;
    tool.activeBorrow = null;

    if (tool.autoFlowFrozen && wasFrozenAtStart && !hasAnomaly) {
      tool.autoFlowFrozen = false;
      tool.notifications.unshift({
        id: createId('notif'),
        type: 'info',
        text: `已完成一次完整且无异常的借用周期，自动流转规则已恢复。`,
        createdAt: new Date().toISOString().slice(0, 10)
      });
    } else if (tool.autoFlowFrozen && wasFrozenAtStart && hasAnomaly) {
      tool.notifications.unshift({
        id: createId('notif'),
        type: 'warning',
        text: `本次归还存在异常记录，自动流转仍保持冻结，需再完成一次无异常的借用周期后恢复。`,
        createdAt: new Date().toISOString().slice(0, 10)
      });
    }
  }

  function clearFilters() {
    filters.value = { ...defaultFilters };
  }

  function restoreDemoData() {
    tools.value = resetTools().map(normalizeTool);
    selectedToolId.value = tools.value[0]?.id ?? '';
    clearFilters();
  }

  function clearNotification(toolId, notificationId) {
    const tool = tools.value.find((item) => item.id === toolId);
    if (!tool) return;
    tool.notifications = tool.notifications.filter((n) => n.id !== notificationId);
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
    addReturnReview,
    requestBorrow,
    approveBorrowRequest,
    rejectBorrowRequest,
    clearNotification,
    clearFilters,
    restoreDemoData
  };
}
