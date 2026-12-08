/**
 * 孕期营养周食谱前端 API 请求模块
 * 与 vite.config.js 中的 /api 代理配置保持一致（转发至 http://localhost:3003）
 */

const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    cache: 'no-store',
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      Pragma: 'no-cache',
      ...(options.headers || {})
    },
    ...options
  };

  const response = await fetch(url, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || data.message || `请求失败 (${response.status})`);
  }

  return data;
}

/**
 * 1. 健康检查
 */
export async function checkHealth() {
  return request(`/health?_t=${Date.now()}`);
}

/**
 * 1.5 获取云端全量同步状态（供家庭多手机/电脑实时同步食谱、锁菜、采购勾选、私房菜与黑名单）
 * GET /api/state
 */
export async function fetchCloudState() {
  return request(`/state?_t=${Date.now()}`);
}

/**
 * 1.6 将本地未同步的新增菜品、黑名单、锁菜、冰箱库存等双向合并推送到云端
 * POST /api/state/sync
 */
export async function syncClientStateToServer(payload = {}) {
  return request('/state/sync', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/**
 * 2. 获取当前周食谱（周一至周五·每日一荤一半荤一素一汤）及营养配置
 * GET /api/plan
 */
export async function fetchWeeklyPlan() {
  return request('/plan');
}

/**
 * 3. 获取全部 28+ 道私房菜谱库（支持按 slotType、category、tag、store、keyword 筛选）
 * GET /api/dishes
 */
export async function fetchDishes(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      searchParams.set(key, val);
    }
  });
  const query = searchParams.toString();
  return request(`/dishes${query ? `?${query}` : ''}`);
}

/**
 * 4. 新增用户自己输入的自定义菜品
 * POST /api/dishes
 */
export async function createCustomDish(dishPayload) {
  return request('/dishes', {
    method: 'POST',
    body: JSON.stringify(dishPayload)
  });
}

/**
 * 5. 单菜“换一换”或指定替换某天某槽位菜品（支持传 targetDishId 自选，或不传则同类别随机替换）
 * POST /api/plan/swap
 * @param {Object} payload - { dayIndex, dayKey, mealKey, targetDishId }
 */
export async function swapDishSlot(payload) {
  return request('/plan/swap', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/**
 * 6. 一键智能重排或一键重置双周计划
 */
export async function regenerateWeeklyPlan({
  weekTitle,
  resetChecked = false,
  resetAll = false,
  lockedSlots = {},
  lockedSlotsMap,
  days
} = {}) {
  return request('/plan/generate', {
    method: 'POST',
    body: JSON.stringify({
      weekTitle,
      resetChecked,
      resetAll,
      lockedSlots,
      lockedSlotsMap,
      days
    })
  });
}

/**
 * 6.5 同步锁菜槽位状态（及当前日期菜单）至云端
 * POST /api/plan/locks
 */
export async function syncLockedSlots(lockedSlots = {}, planDays) {
  return request('/plan/locks', {
    method: 'POST',
    body: JSON.stringify({ lockedSlots, planDays })
  });
}

/**
 * 7. 获取反推采购清单（山姆周2次分批备肉 + 盒马T-1每日买鲜菜）
 * GET /api/shopping-list
 */
export async function fetchShoppingList() {
  return request('/shopping-list');
}

/**
 * 8. 勾选/取消勾选采购项（保留已购状态）或清空已购标记
 * POST /api/shopping-list/toggle
 * @param {Object} payload - { itemId, checked, clearAll }
 */
export async function toggleShoppingItem(payload) {
  return request('/shopping-list/toggle', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/**
 * 9. 编辑更新任意菜品（菜名、食材克重、山姆/盒马归属、做法、营养标签、大厨视频/食谱链接等）
 * PUT /api/dishes/:id
 */
export async function updateDish(dishId, updates) {
  return request(`/dishes/${encodeURIComponent(dishId)}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  });
}

/**
 * 10. 将菜品加入黑名单（支持同时传入 rejectedIngredients 拒绝该菜品的指定食材）或从黑名单恢复
 * POST /api/dishes/blacklist
 * @param {Object} payload - { dishId, reason, blacklisted: boolean, rejectedIngredients?: string[] }
 */
export async function setDishBlacklist(payload) {
  return request('/dishes/blacklist', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/**
 * 11. 将指定食材加入/移出「食材级黑名单」（所有含该食材的菜品均不再推荐）
 * POST /api/ingredients/blacklist
 * @param {Object} payload - { ingredientName, ingredientNames, reason, sourceDishName, blacklisted: boolean }
 */
export async function setIngredientBlacklist(payload) {
  return request('/ingredients/blacklist', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

/**
 * 12. 同步更新冰箱库存列表至云端
 * POST /api/fridge
 * @param {Array} fridgeInventory
 */
export async function syncFridgeInventory(fridgeInventory = []) {
  return request('/fridge', {
    method: 'POST',
    body: JSON.stringify({ fridgeInventory })
  });
}

/**
 * 13. 联网实时搜索菜品的真实食材配料与大厨分步做法（自动映射山姆/盒马）
 * POST /api/dishes/search-recipe
 * @param {Object} payload - { dishName, slotType }
 */
export async function searchOnlineRecipeByDishName({ dishName, slotType } = {}) {
  return request('/dishes/search-recipe', {
    method: 'POST',
    body: JSON.stringify({ dishName, slotType })
  });
}
