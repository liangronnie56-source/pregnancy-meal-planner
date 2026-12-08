import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import {
  Sparkles,
  Lock,
  Unlock,
  CalendarDays,
  Flame,
  Droplets,
  Heart,
  Utensils,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  ChefHat,
  Refrigerator,
  Clock,
  RefreshCw,
  RotateCcw,
  Plus,
  CalendarRange,
  ChevronsDownUp,
  ChevronsUpDown,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  fetchCloudState,
  syncClientStateToServer,
  fetchWeeklyPlan,
  fetchDishes,
  createCustomDish,
  updateDish,
  setDishBlacklist,
  setIngredientBlacklist,
  syncFridgeInventory,
  regenerateWeeklyPlan,
  syncLockedSlots,
  swapDishSlot,
  fetchShoppingList,
  toggleShoppingItem
} from './api/mealApi';
import {
  SEED_DISHES_28,
  DEFAULT_WEEKDAY_CONFIG,
  buildHydratedPlanFromConfig,
  buildShoppingDataFromPlan
} from './data/fallbackPlan';
import NutritionOverview from './components/NutritionOverview';
import DishSlotCard from './components/DishSlotCard';
import DishDetailModal from './components/DishDetailModal';
import DishPickerModal from './components/DishPickerModal';
import ShoppingChecklist from './components/ShoppingChecklist';
import DishLibraryManager, {
  getDishMatchedBlacklistedIngredients
} from './components/DishLibraryManager';
import FridgeInventoryMode from './components/FridgeInventoryMode';
import BlacklistConfirmModal from './components/BlacklistConfirmModal';

const LOCK_STORAGE_KEY = 'pregnancy_meal_planner_locked_slots_v2';
const CUSTOM_DISHES_STORAGE_KEY = 'pregnancy_meal_planner_custom_dishes_v1';
const EDITED_DISHES_STORAGE_KEY = 'pregnancy_meal_planner_edited_dishes_v1';
const BLACKLIST_STORAGE_KEY = 'pregnancy_meal_planner_blacklist_v1';
const ING_BLACKLIST_STORAGE_KEY = 'pregnancy_meal_planner_ing_blacklist_v1';
const FRIDGE_STORAGE_KEY = 'pregnancy_meal_planner_fridge_inventory_v1';
const PLAN_CONFIG_STORAGE_KEY = 'pregnancy_meal_planner_day_config_v3';
const CHECKED_ITEMS_STORAGE_KEY = 'pregnancy_meal_planner_checked_items_v2';
const CYCLE_ANCHOR_STORAGE_KEY = 'pregnancy_meal_planner_cycle_anchor_v1';

const WEEKDAY_KEYS = [
  'mon',
  'tue',
  'wed',
  'thu',
  'fri',
  'w2_mon',
  'w2_tue',
  'w2_wed',
  'w2_thu',
  'w2_fri'
];
const SLOT_KEYS = ['meat', 'semi', 'veg', 'soup'];

const JS_DAY_META = [
  { jsDay: 0, label: '星期日', short: '周日', baseKey: null, nextBaseKey: 'mon', nextShort: '周一' },
  { jsDay: 1, label: '星期一', short: '周一', baseKey: 'mon', nextBaseKey: 'tue', nextShort: '周二' },
  { jsDay: 2, label: '星期二', short: '周二', baseKey: 'tue', nextBaseKey: 'wed', nextShort: '周三' },
  { jsDay: 3, label: '星期三', short: '周三', baseKey: 'wed', nextBaseKey: 'thu', nextShort: '周四' },
  { jsDay: 4, label: '星期四', short: '周四', baseKey: 'thu', nextBaseKey: 'fri', nextShort: '周五' },
  { jsDay: 5, label: '星期五', short: '周五', baseKey: 'fri', nextBaseKey: 'mon', nextShort: '下周一' },
  { jsDay: 6, label: '星期六', short: '周六', baseKey: null, nextBaseKey: 'mon', nextShort: '周一' }
];

// 获取给定日期所在周（若为周六/周日则取下一周）的周一 00:00:00
function getActiveOrUpcomingMonday(d = new Date()) {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const jsDay = copy.getDay(); // 0=Sun, 1=Mon...6=Sat
  if (jsDay === 0) {
    copy.setDate(copy.getDate() + 1); // 周日 -> 明天（下周一）开启新一周
  } else if (jsDay === 6) {
    copy.setDate(copy.getDate() + 2); // 周六 -> 后天（下周一）开启新一周
  } else {
    copy.setDate(copy.getDate() - (jsDay - 1));
  }
  return copy;
}

function formatShortMonthDay(d) {
  return `${d.getMonth() + 1}/${String(d.getDate()).padStart(2, '0')}`;
}

export default function App() {
  // 顶部四大核心模块 Tab：'plan'（两周循环食谱） | 'fridge'（冰箱库存消耗模式） | 'shopping'（反推采购单） | 'library'（大厨美食库 & 黑名单）
  const [activeMainTab, setActiveMainTab] = useState('plan');

  // 双周循环起始基准日（默认以 2026-11-30 为第一周起点，每14天自动滚动，一键重置时更新为当前最新周一）
  const [cycleAnchorTime, setCycleAnchorTime] = useState(() => {
    try {
      const saved = localStorage.getItem(CYCLE_ANCHOR_STORAGE_KEY);
      if (saved) return Number(saved);
    } catch {
      // ignore
    }
    return new Date(2026, 10, 30).getTime(); // 2026-11-30 周一
  });

  // 实时时间指针状态（每30秒自动刷新，实时显示今天是星期几 & 明天是星期几，并自动衔接第一周/第二周）
  const [nowDate, setNowDate] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setNowDate(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const timePointer = useMemo(() => {
    const todayJs = nowDate.getDay();
    const tomorrowDate = new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate() + 1
    );
    const tomorrowJs = tomorrowDate.getDay();
    const todayMeta = JS_DAY_META[todayJs] || JS_DAY_META[1];
    const tomorrowMeta = JS_DAY_META[tomorrowJs] || JS_DAY_META[2];

    // 计算当前活跃周的周一（周六/周日过完第一周后，自动推进到新的一周）
    const activeMonday = getActiveOrUpcomingMonday(nowDate);
    const anchorMonday = getActiveOrUpcomingMonday(new Date(cycleAnchorTime));
    const diffWeeks = Math.round(
      (activeMonday.getTime() - anchorMonday.getTime()) / (7 * 86400000)
    );
    // 奇数周差代表已进入两周循环的「第二周」，偶数周差代表「第一周」
    const activeCycleWeekNum = ((diffWeeks % 2) + 2) % 2 === 1 ? 2 : 1;

    // 计算当前两周循环的 第一周周一 与 第二周周一 真实日期
    const week1Monday =
      activeCycleWeekNum === 1
        ? activeMonday
        : new Date(activeMonday.getFullYear(), activeMonday.getMonth(), activeMonday.getDate() - 7);
    const week2Monday = new Date(
      week1Monday.getFullYear(),
      week1Monday.getMonth(),
      week1Monday.getDate() + 7
    );

    const calendarDatesMap = {};
    ['mon', 'tue', 'wed', 'thu', 'fri'].forEach((k, i) => {
      const d1 = new Date(
        week1Monday.getFullYear(),
        week1Monday.getMonth(),
        week1Monday.getDate() + i
      );
      const d2 = new Date(
        week2Monday.getFullYear(),
        week2Monday.getMonth(),
        week2Monday.getDate() + i
      );
      calendarDatesMap[k] = formatShortMonthDay(d1);
      calendarDatesMap[`w2_${k}`] = formatShortMonthDay(d2);
    });

    const todayDateStr = formatShortMonthDay(nowDate);
    const tomorrowDateStr = formatShortMonthDay(tomorrowDate);

    const todayWeekdayKey =
      Object.keys(calendarDatesMap).find((k) => calendarDatesMap[k] === todayDateStr) ||
      (todayMeta.baseKey
        ? activeCycleWeekNum === 2
          ? `w2_${todayMeta.baseKey}`
          : todayMeta.baseKey
        : null);

    const tomorrowWeekdayKey =
      Object.keys(calendarDatesMap).find((k) => calendarDatesMap[k] === tomorrowDateStr) ||
      (tomorrowMeta.baseKey
        ? activeCycleWeekNum === 2
          ? `w2_${tomorrowMeta.baseKey}`
          : tomorrowMeta.baseKey
        : null);

    const nextBase = tomorrowMeta.baseKey || todayMeta.nextBaseKey || 'mon';
    const targetNextWeekdayKey =
      tomorrowWeekdayKey ||
      (activeCycleWeekNum === 2 ? `w2_${nextBase}` : nextBase);

    const targetNextWeekdayLabel = `${
      targetNextWeekdayKey.startsWith('w2_') ? '第二周·' : '第一周·'
    }${tomorrowMeta.baseKey ? tomorrowMeta.short : todayMeta.nextShort || '周一'} (${
      calendarDatesMap[targetNextWeekdayKey] || tomorrowDateStr
    })`;

    const month = nowDate.getMonth() + 1;
    const date = nowDate.getDate();
    const hours = String(nowDate.getHours()).padStart(2, '0');
    const minutes = String(nowDate.getMinutes()).padStart(2, '0');

    return {
      dateText: `${month}月${date}日`,
      timeText: `${hours}:${minutes}`,
      activeCycleWeekNum,
      calendarDatesMap,
      todayFullLabel: `${todayMeta.label}`,
      todayLabel: todayMeta.short,
      todayWeekdayKey,
      tomorrowFullLabel: `${tomorrowMeta.label} (${tomorrowDateStr})`,
      tomorrowLabel: tomorrowMeta.short,
      tomorrowWeekdayKey,
      targetNextWeekdayKey,
      targetNextWeekdayLabel
    };
  }, [nowDate, cycleAnchorTime]);

  // 1. 本地自定义菜品
  const [customDishes, setCustomDishes] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_DISHES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // 2. 在线编辑过的菜品覆写字典 Map: { "dish-01": { ...updates } }
  const [editedDishesMap, setEditedDishesMap] = useState(() => {
    try {
      const saved = localStorage.getItem(EDITED_DISHES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // 3. 菜品黑名单字典 Map: { "dish-04": { dishId, dishName, reason, blacklistedAt } }
  const [blacklistMap, setBlacklistMap] = useState(() => {
    try {
      const saved = localStorage.getItem(BLACKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // 3.5 食材级黑名单字典 Map: { "猪肝": { name: "猪肝", reason, sourceDishName, blacklistedAt } }
  const [ingredientBlacklistMap, setIngredientBlacklistMap] = useState(() => {
    try {
      const saved = localStorage.getItem(ING_BLACKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // 3.8 冰箱库存列表 Array: [{ id, name, category, amount, unit, store, addedAt }]
  const [fridgeInventory, setFridgeInventory] = useState(() => {
    try {
      const saved = localStorage.getItem(FRIDGE_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(EDITED_DISHES_STORAGE_KEY, JSON.stringify(editedDishesMap));
    } catch {
      // ignore
    }
  }, [editedDishesMap]);

  useEffect(() => {
    try {
      localStorage.setItem(BLACKLIST_STORAGE_KEY, JSON.stringify(blacklistMap));
    } catch {
      // ignore
    }
  }, [blacklistMap]);

  useEffect(() => {
    try {
      localStorage.setItem(ING_BLACKLIST_STORAGE_KEY, JSON.stringify(ingredientBlacklistMap));
    } catch {
      // ignore
    }
  }, [ingredientBlacklistMap]);

  useEffect(() => {
    try {
      localStorage.setItem(FRIDGE_STORAGE_KEY, JSON.stringify(fridgeInventory));
    } catch {
      // ignore
    }
  }, [fridgeInventory]);

  // 合成全量菜品库（含编辑覆写）以及排除【菜品黑名单 + 食材黑名单】后的可用菜品库
  const allDishesWithEdits = useMemo(() => {
    const base = [...SEED_DISHES_28, ...customDishes];
    const map = new Map();
    base.forEach((d) => {
      const edited = editedDishesMap[d.id] ? { ...d, ...editedDishesMap[d.id], id: d.id } : d;
      map.set(d.id, edited);
    });
    return Array.from(map.values());
  }, [customDishes, editedDishesMap]);

  const activeAvailableDishes = useMemo(() => {
    const filtered = allDishesWithEdits.filter(
      (d) =>
        !blacklistMap[d.id] &&
        getDishMatchedBlacklistedIngredients(d, ingredientBlacklistMap).length === 0
    );
    return filtered.length >= 4 ? filtered : allDishesWithEdits;
  }, [allDishesWithEdits, blacklistMap, ingredientBlacklistMap]);

  // 锁定的餐次槽位 Map: { "mon:meat": "dish-01", "wed:soup": "dish-25" }（记录具体 dishId 实现双重防丢）
  const [lockedSlots, setLockedSlots] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCK_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const lockedSlotsRef = useRef(lockedSlots);
  useEffect(() => {
    lockedSlotsRef.current = lockedSlots;
    try {
      localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(lockedSlots));
    } catch {
      // ignore
    }
  }, [lockedSlots]);

  // 4. 两周10日「一荤·一半荤·一素·一汤」食谱计划状态
  const [plan, setPlan] = useState(() => {
    try {
      const savedConfig =
        localStorage.getItem(PLAN_CONFIG_STORAGE_KEY) ||
        localStorage.getItem('pregnancy_meal_planner_day_config_v2');
      if (savedConfig) {
        return buildHydratedPlanFromConfig(
          JSON.parse(savedConfig),
          activeAvailableDishes,
          lockedSlots
        );
      }
    } catch {
      // ignore
    }
    return buildHydratedPlanFromConfig(
      DEFAULT_WEEKDAY_CONFIG,
      activeAvailableDishes,
      lockedSlots
    );
  });

  const planRef = useRef(plan);
  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  const allDishesWithEditsRef = useRef(allDishesWithEdits);
  useEffect(() => {
    allDishesWithEditsRef.current = allDishesWithEdits;
  }, [allDishesWithEdits]);

  // 当某道菜被新增或重新编辑后，自动刷新当前双周食谱里的菜品详情与食材克重
  useEffect(() => {
    setPlan((prev) => {
      if (!prev?.days) return prev;
      return buildHydratedPlanFromConfig(
        prev.days,
        allDishesWithEdits,
        lockedSlotsRef.current
      );
    });
  }, [allDishesWithEdits]);

  // 5. 采购清单已购勾选状态 Map
  const [checkedItemsMap, setCheckedItemsMap] = useState(() => {
    try {
      const saved = localStorage.getItem(CHECKED_ITEMS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CHECKED_ITEMS_STORAGE_KEY, JSON.stringify(checkedItemsMap));
    } catch {
      // ignore
    }
  }, [checkedItemsMap]);

  const [targets, setTargets] = useState({ dailyIronMg: 20, dailyCalciumMg: 800 });
  const [regenerating, setRegenerating] = useState(false);
  const [swappingSlotKey, setSwappingSlotKey] = useState(null);
  const [toast, setToast] = useState(null);
  const [activeDayFilter, setActiveDayFilter] = useState('all');
  const [expandAllCards, setExpandAllCards] = useState(false);
  const [expandedDayTips, setExpandedDayTips] = useState({});
  const [detailModal, setDetailModal] = useState(null);
  const [pickerContext, setPickerContext] = useState(null);
  const [blacklistModalState, setBlacklistModalState] = useState(null);
  const [globalEditingDish, setGlobalEditingDish] = useState(null);

  const persistLocalPlan = useCallback((nextPlan) => {
    planRef.current = nextPlan;
    setPlan(nextPlan);
    try {
      const compactDays = (nextPlan.days || []).map((d, idx) => ({
        dayIndex: idx,
        dayKey: d.dayKey,
        dayLabel: d.dayLabel,
        meals: d.meals
      }));
      localStorage.setItem(PLAN_CONFIG_STORAGE_KEY, JSON.stringify(compactDays));
    } catch {
      // ignore
    }
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  }, []);

  const lastCloudUpdatedAtRef = useRef(null);
  const pendingMutationsCountRef = useRef(0);
  const lastLocalMutationTimeRef = useRef(0);
  const hasInitialMergedRef = useRef(false);
  const [syncingCloud, setSyncingCloud] = useState(false);

  const latestClientStateRef = useRef({
    customDishes,
    editedDishesMap,
    blacklistMap,
    ingredientBlacklistMap,
    fridgeInventory,
    checkedItemsMap
  });
  useEffect(() => {
    latestClientStateRef.current = {
      customDishes,
      editedDishesMap,
      blacklistMap,
      ingredientBlacklistMap,
      fridgeInventory,
      checkedItemsMap
    };
  }, [
    customDishes,
    editedDishesMap,
    blacklistMap,
    ingredientBlacklistMap,
    fridgeInventory,
    checkedItemsMap
  ]);

  // 统一包装所有写入操作，防止后台轮询在写入飞行途中覆盖本地状态
  const runCloudMutation = useCallback(async (asyncMutationFn) => {
    pendingMutationsCountRef.current += 1;
    lastLocalMutationTimeRef.current = Date.now();
    try {
      const res = await asyncMutationFn();
      if (res?.updatedAt) {
        lastCloudUpdatedAtRef.current = res.updatedAt;
      }
      return res;
    } catch {
      return null;
    } finally {
      pendingMutationsCountRef.current = Math.max(0, pendingMutationsCountRef.current - 1);
      lastLocalMutationTimeRef.current = Date.now();
    }
  }, []);

  // 与云端后端接口静默同步（含冷启动自动恢复保护 + customDishes/editedDishesMap/lockedSlots 双向并集防丢）
  const pullCloudState = useCallback(
    async (force = false) => {
      if (
        !force &&
        (pendingMutationsCountRef.current > 0 ||
          Date.now() - lastLocalMutationTimeRef.current < 2500)
      ) {
        return;
      }

      try {
        let stateRes = await fetchCloudState().catch(() => null);
        if (!stateRes) return;

        const snap = latestClientStateRef.current || {};
        const localLocks = lockedSlotsRef.current || {};
        const currentPlanDays = (planRef.current?.days || []).map((d, idx) => ({
          dayIndex: idx,
          dayKey: d.dayKey,
          dayLabel: d.dayLabel,
          meals: d.meals
        }));

        // 检测本地是否有服务端尚未收录的新增菜品、编辑覆写、黑名单、锁菜，或服务端是否刚休眠重启处于未初始化状态
        const serverCustomIds = new Set((stateRes.customDishes || []).map((d) => d.id));
        const unsyncedLocalCustom = (snap.customDishes || []).filter(
          (d) => d && d.id && !serverCustomIds.has(d.id)
        );
        const serverLocks = stateRes.lockedSlots || {};
        const unsyncedLocalLocks = Object.keys(localLocks).filter(
          (k) => localLocks[k] && !serverLocks[k]
        );
        const serverIsFreshBlank = Boolean(stateRes.isDefaultUninitialized);
        const clientHasAnyLocalData =
          (snap.customDishes || []).length > 0 ||
          Object.keys(snap.editedDishesMap || {}).length > 0 ||
          Object.keys(snap.blacklistMap || {}).length > 0 ||
          Object.keys(snap.ingredientBlacklistMap || {}).length > 0 ||
          Object.keys(localLocks).length > 0 ||
          Boolean(localStorage.getItem(PLAN_CONFIG_STORAGE_KEY));

        if (
          (serverIsFreshBlank && clientHasAnyLocalData) ||
          unsyncedLocalCustom.length > 0 ||
          (!hasInitialMergedRef.current && unsyncedLocalLocks.length > 0)
        ) {
          hasInitialMergedRef.current = true;
          const mergedRes = await syncClientStateToServer({
            customDishes: snap.customDishes || [],
            editedDishesMap: snap.editedDishesMap || {},
            blacklistMap: snap.blacklistMap || {},
            ingredientBlacklist: snap.ingredientBlacklistMap || {},
            fridgeInventory: snap.fridgeInventory || [],
            lockedSlots: localLocks,
            checkedItems: snap.checkedItemsMap || {},
            planDays: currentPlanDays,
            forceRestorePlan: serverIsFreshBlank
          }).catch(() => null);
          if (mergedRes) {
            stateRes = mergedRes;
          }
        } else {
          hasInitialMergedRef.current = true;
        }

        if (!force && pendingMutationsCountRef.current > 0) {
          return;
        }

        // 若服务端仍处于 1970 冷启动默认态且本地已有排菜缓存，则不覆盖本地
        if (stateRes.isDefaultUninitialized && clientHasAnyLocalData) {
          return;
        }

        // 单调时间戳校验：只有服务端状态比本地已同步时间戳更新时才应用
        if (!force && stateRes.updatedAt && lastCloudUpdatedAtRef.current) {
          const remoteTs = new Date(stateRes.updatedAt).getTime();
          const localTs = new Date(lastCloudUpdatedAtRef.current).getTime();
          if (remoteTs <= localTs) {
            return;
          }
        }

        if (stateRes.updatedAt) {
          lastCloudUpdatedAtRef.current = stateRes.updatedAt;
        }

        // 自定义私房菜与编辑覆写采用「本地 ∪ 云端」并集保留，绝不因重复登录而丢失任何已添加菜品
        const mergedCustomMap = new Map();
        (snap.customDishes || []).forEach((d) => {
          if (d && d.id) mergedCustomMap.set(d.id, d);
        });
        (stateRes.customDishes || []).forEach((d) => {
          if (d && d.id) {
            mergedCustomMap.set(d.id, { ...(mergedCustomMap.get(d.id) || {}), ...d });
          }
        });
        const nextCustom = Array.from(mergedCustomMap.values());

        const nextEdits = {
          ...(snap.editedDishesMap || {}),
          ...(stateRes.editedDishesMap && typeof stateRes.editedDishesMap === 'object'
            ? stateRes.editedDishesMap
            : {})
        };
        const nextBlacklist =
          stateRes.blacklistMap && typeof stateRes.blacklistMap === 'object'
            ? stateRes.blacklistMap
            : {};
        const nextIngBlacklist =
          stateRes.ingredientBlacklist && typeof stateRes.ingredientBlacklist === 'object'
            ? stateRes.ingredientBlacklist
            : {};
        const nextFridge = Array.isArray(stateRes.fridgeInventory)
          ? stateRes.fridgeInventory
          : [];
        const nextLocks =
          stateRes.lockedSlots && typeof stateRes.lockedSlots === 'object'
            ? stateRes.lockedSlots
            : {};
        const nextChecked =
          stateRes.checkedItems && typeof stateRes.checkedItems === 'object'
            ? stateRes.checkedItems
            : {};

        setCustomDishes(nextCustom);
        try {
          localStorage.setItem(CUSTOM_DISHES_STORAGE_KEY, JSON.stringify(nextCustom));
        } catch {
          // ignore
        }
        setEditedDishesMap(nextEdits);
        setBlacklistMap(nextBlacklist);
        setIngredientBlacklistMap(nextIngBlacklist);
        setFridgeInventory(nextFridge);
        lockedSlotsRef.current = nextLocks;
        setLockedSlots(nextLocks);
        setCheckedItemsMap(nextChecked);

        if (stateRes.plan?.days && stateRes.plan.days.length > 0) {
          const mergedDishes = [...SEED_DISHES_28, ...nextCustom].map((d) =>
            nextEdits[d.id] ? { ...d, ...nextEdits[d.id], id: d.id } : d
          );
          const synced = buildHydratedPlanFromConfig(
            stateRes.plan.days,
            mergedDishes,
            nextLocks
          );
          persistLocalPlan(synced);
        }

        if (stateRes.meta?.targets || stateRes.plan?.targets) {
          setTargets(stateRes.meta?.targets || stateRes.plan?.targets);
        }
      } catch {
        // 离线或后端未启动时，前端无缝兜底
      }
    },
    [persistLocalPlan]
  );

  useEffect(() => {
    pullCloudState(true);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        pullCloudState(false);
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    // 每 4 秒轻量检测一次云端时间戳，实现电脑与老婆手机秒级同步
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        pullCloudState(false);
      }
    }, 4000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      clearInterval(intervalId);
    };
  }, [pullCloudState]);

  // 提取两周循环（10个工作日：第一周 mon~fri + 第二周 w2_mon~w2_fri）数据并附带真实日历日期
  const weekdayDays = useMemo(() => {
    if (!plan?.days) return [];
    return plan.days
      .filter((d, idx) => WEEKDAY_KEYS.includes(d.dayKey) || idx < 10)
      .map((d, idx) => ({
        ...d,
        weekNum: d.weekNum || (d.dayKey?.startsWith('w2_') || idx >= 5 ? 2 : 1),
        shortLabel: d.shortLabel || d.dayLabel?.replace(/^第[一二]周·/, '') || d.dayLabel,
        calendarDate: timePointer.calendarDatesMap?.[d.dayKey] || ''
      }));
  }, [plan, timePointer.calendarDatesMap]);

  // 实时根据当前两周食谱 + 勾选状态反推「山姆两周4批备肉 + 盒马T-1每日买鲜菜」采购数据
  const shoppingData = useMemo(() => {
    return buildShoppingDataFromPlan({ ...plan, days: weekdayDays }, checkedItemsMap);
  }, [plan, weekdayDays, checkedItemsMap]);

  const visibleDays = useMemo(() => {
    if (activeDayFilter === 'all') return weekdayDays;
    if (activeDayFilter === 'week1') return weekdayDays.filter((d) => d.weekNum === 1);
    if (activeDayFilter === 'week2') return weekdayDays.filter((d) => d.weekNum === 2);
    return weekdayDays.filter((d) => d.dayKey === activeDayFilter);
  }, [weekdayDays, activeDayFilter]);

  const lockedCount = useMemo(() => {
    return Object.keys(lockedSlots).filter((k) => lockedSlots[k]).length;
  }, [lockedSlots]);

  const blacklistCount = useMemo(() => Object.keys(blacklistMap).length, [blacklistMap]);

  const getActiveSlotsForDay = useCallback((dayObj) => {
    if (!dayObj) return SLOT_KEYS;
    const keys = Object.keys(dayObj.mealsDetailed || {});
    return keys.length > 0 ? keys : SLOT_KEYS.filter((k) => dayObj.meals?.[k] !== '__deleted__');
  }, []);

  const isFullDayLocked = useCallback(
    (dayKey) => {
      const dayObj = weekdayDays.find((d) => d.dayKey === dayKey);
      const activeKeys = getActiveSlotsForDay(dayObj);
      if (activeKeys.length === 0) return false;
      return activeKeys.every((slotKey) => Boolean(lockedSlots[`${dayKey}:${slotKey}`]));
    },
    [lockedSlots, weekdayDays, getActiveSlotsForDay]
  );

  // 锁定/解锁单道菜（直接记录该槽位当前菜品 ID，实现锁菜与具体菜品双重绑定）
  const handleToggleLock = async (dayKey, mealKey) => {
    const slotId = `${dayKey}:${mealKey}`;
    const prev = lockedSlotsRef.current || {};
    const nextState = !prev[slotId];
    const updated = { ...prev };
    if (nextState) {
      const dayObj = (planRef.current?.days || []).find((d) => d.dayKey === dayKey);
      const currentDishId =
        dayObj?.meals?.[mealKey] || dayObj?.mealsDetailed?.[mealKey]?.dishId;
      updated[slotId] = currentDishId && currentDishId !== '__deleted__' ? currentDishId : true;
    } else {
      delete updated[slotId];
    }

    lockedSlotsRef.current = updated;
    setLockedSlots(updated);
    try {
      localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    const compactDays = (planRef.current?.days || []).map((d, idx) => ({
      dayIndex: idx,
      dayKey: d.dayKey,
      dayLabel: d.dayLabel,
      meals: d.meals
    }));
    await runCloudMutation(() => syncLockedSlots(updated, compactDays));
  };

  // 锁定/解锁整日菜品（记录每个槽位的具体菜品 ID）
  const handleToggleDayLock = async (dayKey, dayLabel) => {
    const prev = lockedSlotsRef.current || {};
    const dayObj = weekdayDays.find((d) => d.dayKey === dayKey);
    const activeKeys = getActiveSlotsForDay(dayObj);
    const currentlyAllLocked =
      activeKeys.length > 0 &&
      activeKeys.every((slotKey) => Boolean(prev[`${dayKey}:${slotKey}`]));
    const updated = { ...prev };
    activeKeys.forEach((slotKey) => {
      const key = `${dayKey}:${slotKey}`;
      if (currentlyAllLocked) {
        delete updated[key];
      } else {
        const currentDishId =
          dayObj?.meals?.[slotKey] || dayObj?.mealsDetailed?.[slotKey]?.dishId;
        updated[key] =
          currentDishId && currentDishId !== '__deleted__' ? currentDishId : true;
      }
    });

    lockedSlotsRef.current = updated;
    setLockedSlots(updated);
    try {
      localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    showToast(
      currentlyAllLocked ? `已解锁${dayLabel}整日菜单` : `已锁定${dayLabel}整日菜单`
    );

    const compactDays = (planRef.current?.days || []).map((d, idx) => ({
      dayIndex: idx,
      dayKey: d.dayKey,
      dayLabel: d.dayLabel,
      meals: d.meals
    }));
    await runCloudMutation(() => syncLockedSlots(updated, compactDays));
  };

  const handleClearAllLocks = async () => {
    lockedSlotsRef.current = {};
    setLockedSlots({});
    try {
      localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify({}));
    } catch {
      // ignore
    }
    showToast('已解锁全部菜品槽位');
    await runCloudMutation(() => syncLockedSlots({}));
  };

  // 单侧左滑删除某日某槽位菜品（即使已锁定也允许直接左滑删除并自动解除该槽位锁）
  const handleDeleteDishSlot = async ({ dayIndex, dayKey, dayLabel, mealKey, dishName }) => {
    const slotId = `${dayKey}:${mealKey}`;
    if (lockedSlotsRef.current[slotId]) {
      const nextLocks = { ...lockedSlotsRef.current };
      delete nextLocks[slotId];
      lockedSlotsRef.current = nextLocks;
      setLockedSlots(nextLocks);
      try {
        localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(nextLocks));
      } catch {
        // ignore
      }
      runCloudMutation(() => syncLockedSlots(nextLocks));
    }

    const currentDays = plan.days.map((d) => ({
      dayIndex: d.dayIndex,
      dayKey: d.dayKey,
      dayLabel: d.dayLabel,
      meals: { ...d.meals }
    }));
    const idx =
      typeof dayIndex === 'number' && dayIndex >= 0
        ? dayIndex
        : currentDays.findIndex((d) => d.dayKey === dayKey);
    if (idx >= 0) {
      if (String(mealKey).startsWith('extra_')) {
        delete currentDays[idx].meals[mealKey];
      } else {
        currentDays[idx].meals[mealKey] = '__deleted__';
      }
      const nextPlan = buildHydratedPlanFromConfig(currentDays, allDishesWithEdits);
      persistLocalPlan(nextPlan);
    }

    await runCloudMutation(() =>
      swapDishSlot({
        dayIndex,
        dayKey,
        mealKey,
        deleteSlot: true
      })
    );

    showToast(`已从${dayLabel}删除「${dishName || '该菜品'}」（可随时点击底部“+ 增加新菜品”补菜）`);
  };

  // 点击单日卡片底部的「+ 增加新菜品」按钮（若当日有被删空的标准槽位则优先补齐，否则新增 extra_* 槽位）
  const handleOpenAddDishForDay = (day) => {
    const deletedStandardSlot = SLOT_KEYS.find((k) => day.meals?.[k] === '__deleted__');
    const targetMealKey = deletedStandardSlot || `extra_${Date.now()}`;
    setPickerContext({
      dayIndex: day.dayIndex,
      dayKey: day.dayKey,
      dayLabel: day.dayLabel,
      mealKey: targetMealKey,
      currentDishId: null,
      isAddingNewSlot: true
    });
  };

  // 勾选 / 取消勾选采购清单项
  const handleToggleShoppingItem = async (itemId, nextChecked) => {
    setCheckedItemsMap((prev) => {
      const updated = { ...prev };
      if (nextChecked) {
        updated[itemId] = true;
      } else {
        delete updated[itemId];
      }
      return updated;
    });

    await runCloudMutation(() => toggleShoppingItem({ itemId, checked: nextChecked }));
  };

  const handleClearAllCheckedShopping = async () => {
    setCheckedItemsMap({});
    await runCloudMutation(() => toggleShoppingItem({ clearAll: true }));
    showToast('已重置全部采购勾选状态');
  };

  // 本地 + 后端双同步：指定替换或随机同类别换一换（始终读取最新 planRef，避免异步闭包丢失刚加的新菜）
  const applyLocalSwap = useCallback(
    ({ dayIndex, dayKey, mealKey, targetDishId, dishesPool = activeAvailableDishes }) => {
      const baseDays = planRef.current?.days || plan.days || [];
      const currentDays = baseDays.map((d) => ({
        dayIndex: d.dayIndex,
        dayKey: d.dayKey,
        dayLabel: d.dayLabel,
        meals: { ...d.meals }
      }));

      const idx =
        typeof dayIndex === 'number' && dayIndex >= 0
          ? dayIndex
          : currentDays.findIndex((d) => d.dayKey === dayKey);
      if (idx < 0) return null;

      const currentId = currentDays[idx].meals[mealKey];
      const latestAllDishes = allDishesWithEditsRef.current || allDishesWithEdits;
      let chosenDish = null;

      if (targetDishId) {
        chosenDish =
          dishesPool.find((d) => d.id === targetDishId) ||
          latestAllDishes.find((d) => d.id === targetDishId);
      } else {
        const slotBaseType = SLOT_KEYS.includes(mealKey) ? mealKey : 'meat';
        const sameSlotPool = dishesPool.filter(
          (d) =>
            d.slotType === slotBaseType &&
            d.id !== currentId &&
            !blacklistMap[d.id] &&
            getDishMatchedBlacklistedIngredients(d, ingredientBlacklistMap).length === 0
        );
        chosenDish =
          sameSlotPool[Math.floor(Math.random() * sameSlotPool.length)] || dishesPool[0];
      }

      if (!chosenDish) return null;
      currentDays[idx].meals[mealKey] = chosenDish.id;
      const nextPlan = buildHydratedPlanFromConfig(
        currentDays,
        [...latestAllDishes, chosenDish],
        lockedSlotsRef.current
      );
      persistLocalPlan(nextPlan);
      return chosenDish;
    },
    [
      activeAvailableDishes,
      allDishesWithEdits,
      blacklistMap,
      ingredientBlacklistMap,
      persistLocalPlan,
      plan
    ]
  );

  // 单菜“换一换”或从弹窗自选替换
  const handleSwapDish = async ({
    dayIndex,
    dayKey,
    dayLabel,
    mealKey,
    targetDishId,
    targetDish
  }) => {
    const slotId = `${dayKey}:${mealKey}`;
    if (lockedSlotsRef.current[slotId]) {
      showToast('该菜品已锁定，请先解锁后再更换', 'error');
      return;
    }

    setSwappingSlotKey(slotId);
    try {
      const chosen = applyLocalSwap({ dayIndex, dayKey, mealKey, targetDishId });

      await runCloudMutation(() =>
        swapDishSlot({
          dayIndex,
          dayKey,
          mealKey,
          targetDishId: chosen?.id || targetDishId,
          targetDish: chosen || targetDish
        })
      );

      if (chosen) {
        showToast(`已将${dayLabel}更换为「${chosen.name}」，营养与采购清单已同步更新`);
      }
    } finally {
      setSwappingSlotKey(null);
    }
  };

  // 将菜品移入黑名单（支持同时传入 rejectedIngredients 拒绝该菜品中的食材），并自动替换受影响餐次
  const handleBlacklistDish = async (
    dishId,
    reason = '老婆/丈母娘筛选不喜欢',
    rejectedIngredients = []
  ) => {
    const dishObj = allDishesWithEdits.find((d) => d.id === dishId);
    const nextBlacklist = {
      ...blacklistMap,
      [dishId]: {
        dishId,
        dishName: dishObj?.name || dishId,
        reason,
        rejectedIngredients,
        blacklistedAt: new Date().toISOString()
      }
    };
    setBlacklistMap(nextBlacklist);

    const nextIngBlacklist = { ...ingredientBlacklistMap };
    if (Array.isArray(rejectedIngredients) && rejectedIngredients.length > 0) {
      rejectedIngredients.forEach((ingName) => {
        const clean = String(ingName || '').trim();
        if (clean) {
          nextIngBlacklist[clean] = {
            name: clean,
            reason: `${reason}（来自拒绝菜品：${dishObj?.name || dishId}）`,
            sourceDishId: dishId,
            sourceDishName: dishObj?.name || '',
            blacklistedAt: new Date().toISOString()
          };
        }
      });
      setIngredientBlacklistMap(nextIngBlacklist);
    }

    // 检查当前周一至周五是否有被拉黑的菜或包含被拒食材的菜（严格保护已锁定的其他菜品不被误替）
    const nextAvail = allDishesWithEdits.filter(
      (d) =>
        !nextBlacklist[d.id] &&
        getDishMatchedBlacklistedIngredients(d, nextIngBlacklist).length === 0
    );
    const dishById = new Map(allDishesWithEdits.map((d) => [d.id, d]));

    const currentDays = plan.days.map((d) => {
      const updatedMeals = { ...d.meals };
      SLOT_KEYS.forEach((slotKey) => {
        const lockKey = `${d.dayKey}:${slotKey}`;
        const curId = updatedMeals[slotKey];
        if (lockedSlotsRef.current[lockKey] && curId !== dishId) {
          return;
        }
        const curDish = dishById.get(curId);
        const isBlocked =
          curId === dishId ||
          Boolean(nextBlacklist[curId]) ||
          getDishMatchedBlacklistedIngredients(curDish, nextIngBlacklist).length > 0;

        if (isBlocked) {
          const candidates = nextAvail.filter(
            (cand) => cand.slotType === slotKey && cand.id !== curId
          );
          const rep =
            candidates[Math.floor(Math.random() * candidates.length)] || nextAvail[0];
          if (rep) {
            updatedMeals[slotKey] = rep.id;
          }
        }
      });
      return {
        dayIndex: d.dayIndex,
        dayKey: d.dayKey,
        dayLabel: d.dayLabel,
        meals: updatedMeals
      };
    });

    const nextPlan = buildHydratedPlanFromConfig(currentDays, allDishesWithEdits);
    persistLocalPlan(nextPlan);

    await runCloudMutation(() =>
      setDishBlacklist({
        dishId,
        reason,
        blacklisted: true,
        rejectedIngredients
      })
    );

    if (rejectedIngredients.length > 0) {
      showToast(
        `已拉黑「${dishObj?.name || ''}」并永久拒吃食材【${rejectedIngredients.join('、')}】，全家手机已同步更新`
      );
    } else {
      showToast(`已将「${dishObj?.name || ''}」移入黑名单（${reason}），全家手机已同步更新`);
    }
  };

  // 从黑名单恢复菜品
  const handleRestoreDishFromBlacklist = async (dishId) => {
    const dishObj = allDishesWithEdits.find((d) => d.id === dishId);
    setBlacklistMap((prev) => {
      const updated = { ...prev };
      delete updated[dishId];
      return updated;
    });
    await runCloudMutation(() => setDishBlacklist({ dishId, blacklisted: false }));
    showToast(`已将「${dishObj?.name || ''}」从黑名单恢复至可用美食库`);
  };

  // 手动新增忌口食材黑名单
  const handleAddIngredientBlacklist = async ({ ingredientName, reason }) => {
    const clean = String(ingredientName || '').trim();
    if (!clean) return;
    const nextIngBlacklist = {
      ...ingredientBlacklistMap,
      [clean]: {
        name: clean,
        reason: reason || '孕期闻不惯/家人忌口',
        blacklistedAt: new Date().toISOString()
      }
    };
    setIngredientBlacklistMap(nextIngBlacklist);

    // 自动替换当前周食谱中含有该忌口食材的未锁定菜品
    const nextAvail = allDishesWithEdits.filter(
      (d) =>
        !blacklistMap[d.id] &&
        getDishMatchedBlacklistedIngredients(d, nextIngBlacklist).length === 0
    );
    const dishById = new Map(allDishesWithEdits.map((d) => [d.id, d]));

    const currentDays = plan.days.map((d) => {
      const updatedMeals = { ...d.meals };
      SLOT_KEYS.forEach((slotKey) => {
        const lockKey = `${d.dayKey}:${slotKey}`;
        if (lockedSlotsRef.current[lockKey]) return;
        const curId = updatedMeals[slotKey];
        const curDish = dishById.get(curId);
        if (getDishMatchedBlacklistedIngredients(curDish, nextIngBlacklist).length > 0) {
          const candidates = nextAvail.filter((cand) => cand.slotType === slotKey);
          const rep =
            candidates[Math.floor(Math.random() * candidates.length)] || nextAvail[0];
          if (rep) {
            updatedMeals[slotKey] = rep.id;
          }
        }
      });
      return {
        dayIndex: d.dayIndex,
        dayKey: d.dayKey,
        dayLabel: d.dayLabel,
        meals: updatedMeals
      };
    });

    persistLocalPlan(buildHydratedPlanFromConfig(currentDays, allDishesWithEdits));

    await runCloudMutation(() =>
      setIngredientBlacklist({
        ingredientName: clean,
        reason,
        blacklisted: true
      })
    );
    showToast(`已将食材「${clean}」加入忌口黑名单，全家设备已同步屏蔽`);
  };

  // 从忌口食材黑名单中恢复某食材
  const handleRestoreIngredientBlacklist = async (ingredientName) => {
    setIngredientBlacklistMap((prev) => {
      const updated = { ...prev };
      delete updated[ingredientName];
      return updated;
    });
    await runCloudMutation(() =>
      setIngredientBlacklist({
        ingredientName,
        blacklisted: false
      })
    );
    showToast(`已将食材「${ingredientName}」从黑名单移除`);
  };

  // 更新冰箱库存并同步云端
  const handleUpdateFridgeInventory = async (nextList) => {
    setFridgeInventory(nextList);
    await runCloudMutation(() => syncFridgeInventory(nextList));
  };

  // 重新编辑保存任意菜品（同时更新 editedDishesMap 与 customDishes，保证已添加的新菜修改后永久生效）
  const handleUpdateDishInLibrary = async (dishId, updates) => {
    setEditedDishesMap((prev) => {
      const next = {
        ...prev,
        [dishId]: {
          ...(prev[dishId] || {}),
          ...updates,
          id: dishId
        }
      };
      try {
        localStorage.setItem(EDITED_DISHES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });

    if (String(dishId).startsWith('dish-custom-')) {
      setCustomDishes((prev) => {
        const idx = prev.findIndex((d) => d.id === dishId);
        let nextCustom;
        if (idx >= 0) {
          nextCustom = prev.map((d, i) => (i === idx ? { ...d, ...updates, id: dishId } : d));
        } else {
          nextCustom = [...prev, { ...updates, id: dishId }];
        }
        try {
          localStorage.setItem(CUSTOM_DISHES_STORAGE_KEY, JSON.stringify(nextCustom));
        } catch {
          // ignore
        }
        return nextCustom;
      });
    }

    await runCloudMutation(() => updateDish(dishId, updates));
    showToast(`已保存对「${updates.name}」的重新编辑，食谱与采购单已同步更新`);
  };

  // 在大厨美食库中直接新增私房菜（固定生成统一 ID 保证前后端与多手机端完全一致）
  const handleCreateDishInLibrary = async (dishPayload) => {
    const fixedId = dishPayload.id || `dish-custom-${Date.now()}`;
    const validSlotType = SLOT_KEYS.includes(dishPayload.slotType)
      ? dishPayload.slotType
      : 'meat';
    const newDish = {
      id: fixedId,
      name: dishPayload.name,
      slotType: validSlotType,
      mealType: [validSlotType, 'lunch', 'dinner'],
      category: dishPayload.category || '补铁核心主荤',
      groupBadge: `✨ ${dishPayload.category || '私房定制'}`,
      nutritionBadges: dishPayload.nutritionBadges || ['🩸 高能补铁', '🦴 高钙好吸收'],
      tags: ['家庭私房', '2人中晚两顿'],
      ironMg: dishPayload.ironMg || 5.0,
      calciumMg: dishPayload.calciumMg || 220,
      calories: 340,
      prepTimeMinutes: dishPayload.prepTimeMinutes || 25,
      chefUrl: dishPayload.chefUrl || '',
      twoMealGuide: dishPayload.twoMealGuide || '按孕妇+妈妈2人中晚两顿份量备菜烹制。',
      ingredients: dishPayload.ingredients,
      steps: dishPayload.steps || '按家常低盐少油100%全熟做法烹制。',
      nannyNote: dishPayload.nannyNote || '孕妇食用请确保食材新鲜、彻底熟透、控糖少盐。'
    };

    const currentCustomList = latestClientStateRef.current?.customDishes || customDishes || [];
    const updatedCustom = [
      ...currentCustomList.filter((d) => d.id !== fixedId),
      newDish
    ];
    allDishesWithEditsRef.current = [...allDishesWithEditsRef.current, newDish];
    setCustomDishes(updatedCustom);
    try {
      localStorage.setItem(CUSTOM_DISHES_STORAGE_KEY, JSON.stringify(updatedCustom));
    } catch {
      // ignore
    }

    const serverCreated = await runCloudMutation(() =>
      createCustomDish({ ...dishPayload, slotType: validSlotType, id: fixedId })
    );
    const finalDish = serverCreated?.dish || newDish;

    showToast(`已成功新增「${finalDish.name}」并同步至全家云端美食库`);
    return finalDish;
  };

  // 用户在食谱弹窗或冰箱库存模式中输入新菜品并直接填入指定餐次
  const handleCreateAndAssignCustomDish = async ({
    dayIndex,
    dayKey,
    dayLabel,
    mealKey,
    dishPayload
  }) => {
    const slotId = `${dayKey}:${mealKey}`;
    if (lockedSlotsRef.current[slotId]) {
      showToast('该餐次已锁定，请先解锁后再替换新菜', 'error');
      return;
    }

    const validSlotType = SLOT_KEYS.includes(mealKey)
      ? mealKey
      : dishPayload.slotType || 'meat';

    const finalDish = await handleCreateDishInLibrary({
      ...dishPayload,
      slotType: validSlotType
    });

    const updatedAll = [...(allDishesWithEditsRef.current || allDishesWithEdits), finalDish];
    applyLocalSwap({
      dayIndex,
      dayKey,
      mealKey,
      targetDishId: finalDish.id,
      dishesPool: updatedAll
    });

    await runCloudMutation(() =>
      swapDishSlot({
        dayIndex,
        dayKey,
        mealKey,
        targetDishId: finalDish.id,
        targetDish: finalDish
      })
    );

    showToast(`已添加新菜「${finalDish.name}」并排入${dayLabel}`);
  };

  // 一键智能重排双周（自动剔除黑名单菜品 + 保留锁定菜品与已加新菜）
  const handleSmartRegenerate = async () => {
    setRegenerating(true);
    try {
      const currentLocks = lockedSlotsRef.current || {};
      const lockedDishIdMap = {};
      weekdayDays.forEach((day) => {
        Object.keys(day.mealsDetailed || {}).forEach((mealKey) => {
          const slotId = `${day.dayKey}:${mealKey}`;
          if (currentLocks[slotId]) {
            const dishId = day.meals?.[mealKey] || day.mealsDetailed?.[mealKey]?.dishId;
            if (dishId && dishId !== '__deleted__') {
              lockedDishIdMap[slotId] = dishId;
            }
          }
        });
      });

      const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
      const pools = {
        meat: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'meat')),
        semi: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'semi')),
        veg: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'veg')),
        soup: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'soup'))
      };

      const usedCounts = new Map();
      let liverCount = Object.values(lockedDishIdMap).filter((id) => id === 'dish-04').length;

      const existingDaysMap = new Map(weekdayDays.map((d) => [d.dayKey, d]));

      const newDayConfigs = DEFAULT_WEEKDAY_CONFIG.map((dayInfo, idx) => {
        const prevDay = existingDaysMap.get(dayInfo.dayKey);
        const meals = {};
        SLOT_KEYS.forEach((slotKey) => {
          const lockKey = `${dayInfo.dayKey}:${slotKey}`;
          if (lockedDishIdMap[lockKey]) {
            meals[slotKey] = lockedDishIdMap[lockKey];
            usedCounts.set(meals[slotKey], (usedCounts.get(meals[slotKey]) || 0) + 1);
            return;
          }
          // 若用户左滑删除了该槽位，重排时保持删除态（除非点击“一键重置计划”）
          if (prevDay?.meals?.[slotKey] === '__deleted__') {
            meals[slotKey] = '__deleted__';
            return;
          }
          let candidates = pools[slotKey].filter(
            (d) => !(d.id === 'dish-04' && liverCount >= 2)
          );
          candidates.sort(
            (a, b) => (usedCounts.get(a.id) || 0) - (usedCounts.get(b.id) || 0)
          );
          const chosen = candidates[0] || pools[slotKey][0] || activeAvailableDishes[0];
          meals[slotKey] = chosen.id;
          usedCounts.set(chosen.id, (usedCounts.get(chosen.id) || 0) + 1);
          if (chosen.id === 'dish-04') liverCount += 1;
        });

        // 保留用户在该日手动增加的 extra_* 新菜品
        Object.keys(prevDay?.meals || {}).forEach((k) => {
          if (k.startsWith('extra_') && prevDay.meals[k] && prevDay.meals[k] !== '__deleted__') {
            meals[k] = prevDay.meals[k];
          }
        });

        return {
          dayIndex: idx,
          dayKey: dayInfo.dayKey,
          dayLabel: dayInfo.dayLabel,
          meals
        };
      });

      const nextPlan = buildHydratedPlanFromConfig(newDayConfigs, allDishesWithEdits);
      persistLocalPlan(nextPlan);

      await runCloudMutation(() =>
        regenerateWeeklyPlan({
          weekTitle: plan.weekTitle,
          lockedSlots: lockedDishIdMap,
          lockedSlotsMap: currentLocks,
          days: newDayConfigs
        })
      );

      const keepCount = Object.keys(lockedDishIdMap).length;
      if (keepCount > 0) {
        showToast(
          `两周循环智能重排完成（已保留 ${keepCount} 道锁菜，自动避开 ${blacklistCount} 道黑名单菜品）`
        );
      } else {
        showToast('已为您智能重排两周10日循环食谱（已自动避开黑名单菜品）');
      }
    } finally {
      setRegenerating(false);
    }
  };

  // 一键重置计划（清空所有锁菜、清空已购勾选、恢复被删槽位、将双周起点推进到最新周一并生成全新两周10天食谱）
  const handleResetPlan = async () => {
    setRegenerating(true);
    try {
      const freshMonday = getActiveOrUpcomingMonday(new Date()).getTime();
      setCycleAnchorTime(freshMonday);
      try {
        localStorage.setItem(CYCLE_ANCHOR_STORAGE_KEY, String(freshMonday));
        localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify({}));
        localStorage.setItem(CHECKED_ITEMS_STORAGE_KEY, JSON.stringify({}));
      } catch {
        // ignore
      }

      lockedSlotsRef.current = {};
      setLockedSlots({});
      setCheckedItemsMap({});

      const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
      const pools = {
        meat: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'meat')),
        semi: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'semi')),
        veg: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'veg')),
        soup: shuffle(activeAvailableDishes.filter((d) => d.slotType === 'soup'))
      };

      const usedCounts = new Map();
      let liverCount = 0;

      const freshDayConfigs = DEFAULT_WEEKDAY_CONFIG.map((dayInfo, idx) => {
        const meals = {};
        SLOT_KEYS.forEach((slotKey) => {
          let candidates = pools[slotKey].filter(
            (d) => !(d.id === 'dish-04' && liverCount >= 2)
          );
          candidates.sort(
            (a, b) => (usedCounts.get(a.id) || 0) - (usedCounts.get(b.id) || 0)
          );
          const chosen = candidates[0] || pools[slotKey][0] || activeAvailableDishes[0];
          meals[slotKey] = chosen.id;
          usedCounts.set(chosen.id, (usedCounts.get(chosen.id) || 0) + 1);
          if (chosen.id === 'dish-04') liverCount += 1;
        });

        return {
          dayIndex: idx,
          dayKey: dayInfo.dayKey,
          dayLabel: dayInfo.dayLabel,
          meals
        };
      });

      const nextPlan = buildHydratedPlanFromConfig(freshDayConfigs, allDishesWithEdits);
      persistLocalPlan(nextPlan);

      await runCloudMutation(() =>
        regenerateWeeklyPlan({
          weekTitle: '江浙沪孕期 · 两周10日循环「一荤一半荤一素一汤」黄金食谱',
          resetChecked: true,
          resetAll: true,
          lockedSlots: {},
          lockedSlotsMap: {},
          days: freshDayConfigs
        })
      );

      showToast('已一键重置双周计划：锁菜与旧采购记录已清空，全新两周10日循环菜单已生成！');
    } finally {
      setRegenerating(false);
    }
  };

  // Apple 2024 "Let Loose" 十日（两周循环）专属水彩渐变主题
  const BASE_DAY_ART_THEMES = {
    mon: {
      badgeBg: 'bg-gradient-to-br from-[#2ECC71] to-[#16A34A] text-white shadow-[0_3px_10px_rgba(34,197,94,0.3)]',
      topBorder: 'from-[#2ECC71] via-[#84CC16] to-[#FBBF24]',
      statBg: 'bg-gradient-to-r from-[#EDFAF2] to-[#F7FEE7] border-[#C6F0D5]'
    },
    tue: {
      badgeBg: 'bg-gradient-to-br from-[#F59E0B] to-[#EA580C] text-white shadow-[0_3px_10px_rgba(245,158,11,0.3)]',
      topBorder: 'from-[#FBBF24] via-[#F97316] to-[#EF4444]',
      statBg: 'bg-gradient-to-r from-[#FFFBEB] to-[#FFF1E6] border-[#FDE68A]'
    },
    wed: {
      badgeBg: 'bg-gradient-to-br from-[#F43F5E] to-[#EC4899] text-white shadow-[0_3px_10px_rgba(244,63,94,0.3)]',
      topBorder: 'from-[#F97316] via-[#F43F5E] to-[#EC4899]',
      statBg: 'bg-gradient-to-r from-[#FFF1F2] to-[#FDF2F8] border-[#FECDD3]'
    },
    thu: {
      badgeBg: 'bg-gradient-to-br from-[#3B82F6] to-[#06B6D4] text-white shadow-[0_3px_10px_rgba(59,130,246,0.3)]',
      topBorder: 'from-[#EC4899] via-[#3B82F6] to-[#06B6D4]',
      statBg: 'bg-gradient-to-r from-[#EFF6FF] to-[#ECFEFF] border-[#BFDBFE]'
    },
    fri: {
      badgeBg: 'bg-gradient-to-br from-[#8B5CF6] to-[#6366F1] text-white shadow-[0_3px_10px_rgba(139,92,246,0.3)]',
      topBorder: 'from-[#3B82F6] via-[#8B5CF6] to-[#EC4899]',
      statBg: 'bg-gradient-to-r from-[#F5F3FF] to-[#FDF4FF] border-[#DDD6FE]'
    }
  };
  const DAY_ART_THEMES = {
    ...BASE_DAY_ART_THEMES,
    w2_mon: BASE_DAY_ART_THEMES.mon,
    w2_tue: BASE_DAY_ART_THEMES.tue,
    w2_wed: BASE_DAY_ART_THEMES.wed,
    w2_thu: BASE_DAY_ART_THEMES.thu,
    w2_fri: BASE_DAY_ART_THEMES.fri
  };

  // 渲染单日 Bento 卡片函数（支持第一周与第二周复用）
  const renderDayCard = (day) => {
    const dayFullyLocked = isFullDayLocked(day.dayKey);
    const tipOpen = Boolean(expandedDayTips[day.dayKey] || expandAllCards);
    const artTheme = DAY_ART_THEMES[day.dayKey] || DAY_ART_THEMES.mon;
    const isToday = day.dayKey === timePointer.todayWeekdayKey;
    const isTomorrow = day.dayKey === timePointer.tomorrowWeekdayKey;
    const activeSlotKeys = getActiveSlotsForDay(day);

    return (
      <div
        key={day.dayKey}
        className={`relative overflow-hidden rounded-[26px] border transition-all p-3.5 flex flex-col justify-between ${
          isToday
            ? 'bg-gradient-to-b from-[#F0FDF4]/95 to-white border-[#34D399] ring-2 ring-[#34D399]/30 shadow-[0_8px_26px_rgba(16,185,129,0.14)]'
            : isTomorrow
            ? 'bg-gradient-to-b from-[#F0F9FF]/95 to-white border-[#38BDF8] ring-2 ring-[#38BDF8]/30 shadow-[0_8px_26px_rgba(14,165,233,0.12)]'
            : dayFullyLocked
            ? 'bg-gradient-to-b from-[#FFFDF7] to-white border-[#F5B041] shadow-[0_6px_24px_rgba(245,158,11,0.12)]'
            : 'bg-white/90 backdrop-blur-sm border-[#EAE6DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_10px_28px_rgba(244,63,94,0.08)]'
        }`}
      >
        {/* 卡片顶部 Apple Let Loose 艺术彩带 */}
        <div
          className={`absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r ${artTheme.topBorder}`}
        />

        <div className="pt-1">
          {/* 单日头部 */}
          <div className="pb-3 mb-3 border-b border-[#F2EFE9] space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`w-7 h-7 rounded-full font-extrabold text-xs flex items-center justify-center shrink-0 ${artTheme.badgeBg}`}
                >
                  {day.shortLabel.replace('周', '')}
                </span>
                <div>
                  <div className="flex items-center gap-1">
                    <h3 className="text-[14px] font-extrabold text-[#1D1D1F] tracking-tight whitespace-nowrap">
                      {day.dayLabel}
                    </h3>
                    {day.calendarDate && (
                      <span className="text-[11px] font-bold text-[#6E6A63]">
                        ({day.calendarDate})
                      </span>
                    )}
                  </div>
                </div>
                {isToday && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#10B981] text-white shadow-2xs">
                    📍今天
                  </span>
                )}
                {isTomorrow && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#0284C7] text-white shadow-2xs">
                    ⏭️明天
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleToggleDayLock(day.dayKey, day.dayLabel)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  dayFullyLocked
                    ? 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white shadow-2xs'
                    : 'bg-[#F4F3EF] hover:bg-[#FFF3DA] text-[#6E6A63] hover:text-[#D97706]'
                }`}
                title={dayFullyLocked ? '解锁整日菜单' : '一键锁定整日菜单'}
              >
                {dayFullyLocked ? (
                  <Lock className="w-3 h-3" />
                ) : (
                  <Unlock className="w-3 h-3" />
                )}
                <span>{dayFullyLocked ? '已锁整日' : '锁单日'}</span>
              </button>
            </div>

            {/* 第二行：柔和艺术渐变铁/钙汇总条 */}
            <div
              className={`flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-xl border ${artTheme.statBg}`}
            >
              <div className="flex items-center gap-2 font-bold whitespace-nowrap">
                <span className="text-[#C84332] inline-flex items-center gap-0.5">
                  🩸铁 {day.nutrition?.ironMg}mg
                </span>
                <span className="text-[#D8D4CA]">·</span>
                <span className="text-[#1E7E52] inline-flex items-center gap-0.5">
                  🦴钙 {day.nutrition?.calciumMg}mg
                </span>
              </div>
              <span className="text-[10px] text-[#1D8348] font-bold whitespace-nowrap">
                {activeSlotKeys.length}道菜
              </span>
            </div>
          </div>

          {/* 每日菜品列表（支持单侧左滑删除菜品，即使在锁定状态下也可左滑删除） */}
          <div className="space-y-2.5">
            {activeSlotKeys.map((mealKey) => (
              <DishSlotCard
                key={`${day.dayKey}:${mealKey}`}
                dayIndex={day.dayIndex}
                dayKey={day.dayKey}
                dayLabel={day.dayLabel}
                mealKey={mealKey}
                mealData={day.mealsDetailed?.[mealKey]}
                isLocked={Boolean(lockedSlots[`${day.dayKey}:${mealKey}`])}
                isSwapping={swappingSlotKey === `${day.dayKey}:${mealKey}`}
                forceExpanded={expandAllCards}
                onToggleLock={handleToggleLock}
                onSwapDish={handleSwapDish}
                onDeleteDishSlot={handleDeleteDishSlot}
                onOpenPicker={(ctx) => setPickerContext(ctx)}
                onOpenDetail={(dish, slotTitle) =>
                  setDetailModal({ dish, slotTitle })
                }
                onEditDish={(dishObj) => setGlobalEditingDish(dishObj)}
                onQuickBlacklist={(dishObj) =>
                  setBlacklistModalState({
                    dish: dishObj,
                    initialReason: '老婆孕期闻不惯/不爱吃'
                  })
                }
              />
            ))}

            {/* 每日卡片底部：「+ 增加新菜品」按钮（支持补齐被左滑删除的菜，或额外加新菜） */}
            <button
              type="button"
              onClick={() => handleOpenAddDishForDay(day)}
              className="w-full py-2 px-3 rounded-2xl border border-dashed border-[#CBD5E1] hover:border-[#F43F5E] bg-[#FAF9F6] hover:bg-[#FFF1F2]/60 text-[#5A5853] hover:text-[#D94840] text-xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>增加新菜品</span>
            </button>
          </div>
        </div>

        {/* 底部：可折叠的“一次做饭管中晚两顿”统筹指南 */}
        <div className="mt-3 pt-2.5 border-t border-[#F2EFE9]">
          <button
            type="button"
            onClick={() =>
              setExpandedDayTips((prev) => ({
                ...prev,
                [day.dayKey]: !tipOpen
              }))
            }
            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FFF8EB] to-[#FFF0F5] hover:opacity-90 text-[11px] font-bold text-[#B95835] border border-[#F9DFC8] transition-all cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <Utensils className="w-3 h-3 text-[#F59E0B]" />
              阿姨两顿统筹提示
            </span>
            {tipOpen ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
          {tipOpen && (
            <p className="mt-1.5 px-2.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#F5E8D8] text-[11px] text-[#5A5853] leading-relaxed animate-in fade-in duration-150">
              {day.nannyDaySummary}
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen text-[#1D1D1F] pb-20">
      {/* 顶部悬浮提示 Toast (Apple 炫彩微光胶囊) */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm animate-in fade-in slide-in-from-top-3 duration-200">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-lg backdrop-blur-md border text-xs sm:text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-gradient-to-r from-[#E11D48] to-[#EA580C] border-white/20 text-white'
                : 'bg-gradient-to-r from-[#1D1D1F]/95 via-[#2D2A3E]/95 to-[#1D1D1F]/95 border-white/15 text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-amber-200 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* 顶部 Apple 2024 "Let Loose" 艺术彩带毛玻璃导航 Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-[#ECE9E2]">
        {/* 顶部 2px 发布会五彩流光细线 */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#22C55E] via-[#F59E0B] via-[#F43F5E] via-[#3B82F6] to-[#8B5CF6]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              {/* Apple 2024 Let Loose 风格多层彩色卷纸艺术图标 */}
              <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#22C55E] via-[#F59E0B] to-[#F43F5E] p-[2px] shadow-[0_4px_14px_rgba(244,63,94,0.25)] shrink-0">
                <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center relative overflow-hidden">
                  <div className="absolute -left-2 -bottom-2 w-6 h-6 rounded-full bg-[#22C55E]/35 blur-[4px]" />
                  <div className="absolute -right-1 -top-1 w-6 h-6 rounded-full bg-[#F59E0B]/45 blur-[4px]" />
                  <div className="absolute right-0 bottom-0 w-5 h-5 rounded-full bg-[#3B82F6]/35 blur-[4px]" />
                  <Heart className="w-5 h-5 text-[#F43F5E] fill-[#F43F5E]/85 relative z-10" />
                </div>
              </div>
              <div>
                <div className="flex items-center flex-wrap gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-apple-art">
                    好孕食光
                  </h1>
                  <span className="text-xs font-semibold text-[#5A5853] hidden sm:inline">
                    · 两周循环孕期营养统筹
                  </span>
                  {/* 实时星期几与当前所处周次时间指针胶囊 */}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-[#ECFDF5] via-[#F0F9FF] to-[#FFFBEB] text-[#0F766E] border border-[#99F6E4] shadow-2xs">
                    <Clock className="w-3 h-3 text-[#0D9488]" />
                    <span>
                      今天：{timePointer.todayFullLabel} ({timePointer.dateText}) · 明天：
                      {timePointer.tomorrowFullLabel} · 当前处于【第
                      {timePointer.activeCycleWeekNum === 2 ? '二' : '一'}周】
                    </span>
                  </span>
                </div>
                <p className="text-[11px] text-[#78756E] mt-0.5">
                  两周10日循环不重样 · 单侧左滑删除菜品 · 每日自由加菜 · 全家多端实时同步
                </p>
              </div>
            </div>
          </div>

          {/* 右侧：彩色灵动分段 Tab + 一键重置计划 + 智能重排按钮 */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2">
            <div className="inline-flex flex-wrap items-center bg-[#F2EFE9] p-1 rounded-2xl border border-[#E5E0D8] gap-1">
              <button
                type="button"
                onClick={() => setActiveMainTab('plan')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMainTab === 'plan'
                    ? 'bg-white text-[#D94840] shadow-[0_2px_8px_rgba(232,93,74,0.14)]'
                    : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#F43F5E]" />
                <span>双周食谱</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMainTab('fridge')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMainTab === 'fridge'
                    ? 'bg-white text-[#0E7490] shadow-[0_2px_8px_rgba(6,182,212,0.16)]'
                    : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                }`}
              >
                <Refrigerator className="w-3.5 h-3.5 text-[#06B6D4]" />
                <span>冰箱库存消耗</span>
                {fridgeInventory.length > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#ECFEFF] text-[#0E7490] font-bold">
                    {fridgeInventory.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveMainTab('shopping')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMainTab === 'shopping'
                    ? 'bg-white text-[#1D63B8] shadow-[0_2px_8px_rgba(59,130,246,0.14)]'
                    : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                }`}
              >
                <ShoppingCart className="w-3.5 h-3.5 text-[#3B82F6]" />
                <span>反推采购单</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#EEF5FF] text-[#1D63B8] font-bold">
                  {shoppingData.checkedCount}/{shoppingData.totalCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMainTab('library')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMainTab === 'library'
                    ? 'bg-white text-[#7C3AED] shadow-[0_2px_8px_rgba(124,58,237,0.14)]'
                    : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                }`}
              >
                <ChefHat className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>大厨美食库</span>
                {(blacklistCount > 0 || Object.keys(ingredientBlacklistMap).length > 0) && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F3E8FF] text-[#7C3AED] font-bold">
                    屏蔽 {blacklistCount + Object.keys(ingredientBlacklistMap).length}
                  </span>
                )}
              </button>
            </div>

            {/* 锁菜状态、多端同步、一键重置计划与智能重排按钮 */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={syncingCloud}
                onClick={async () => {
                  setSyncingCloud(true);
                  try {
                    const compactDays = (planRef.current?.days || []).map((d, idx) => ({
                      dayIndex: idx,
                      dayKey: d.dayKey,
                      dayLabel: d.dayLabel,
                      meals: d.meals
                    }));
                    const merged = await syncClientStateToServer({
                      customDishes: customDishes || [],
                      editedDishesMap: editedDishesMap || {},
                      blacklistMap: blacklistMap || {},
                      ingredientBlacklist: ingredientBlacklistMap || {},
                      fridgeInventory: fridgeInventory || [],
                      lockedSlots: lockedSlotsRef.current || {},
                      checkedItems: checkedItemsMap || {},
                      planDays: compactDays,
                      forceRestorePlan: true
                    }).catch(() => null);
                    if (merged) {
                      hasInitialMergedRef.current = true;
                      await pullCloudState(true);
                      showToast('已与全家云端完成双向同步（新增菜品/锁菜/黑名单已共享）');
                    } else {
                      await pullCloudState(true);
                      showToast('已刷新最新同步状态');
                    }
                  } finally {
                    setSyncingCloud(false);
                  }
                }}
                title="将当前设备的锁菜、新增菜品与黑名单立即同步到云端并拉取家人最新修改"
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#EEF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] border border-[#BFDBFE] transition-colors cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingCloud ? 'animate-spin' : ''}`} />
                <span>多端同步</span>
              </button>

              {lockedCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllLocks}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#FFF8E7] hover:bg-[#FDE68A] text-[#B76E14] border border-[#F7DFA8] transition-colors cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>已锁 {lockedCount}</span>
                </button>
              )}

              {/* 一键重置计划按钮 */}
              <button
                type="button"
                disabled={regenerating}
                onClick={handleResetPlan}
                title="清空所有锁菜与采购勾选，开启全新一轮两周10日食谱计划"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold bg-[#FFF1F2] hover:bg-[#FFE4E6] text-[#E11D48] border border-[#FECDD3] transition-all disabled:opacity-50 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>一键重置计划</span>
              </button>

              <button
                type="button"
                disabled={regenerating}
                onClick={handleSmartRegenerate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#F97316] via-[#F43F5E] to-[#8B5CF6] hover:opacity-95 text-white shadow-[0_4px_14px_rgba(244,63,94,0.3)] transition-all disabled:opacity-50 cursor-pointer shrink-0"
              >
                <Sparkles className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                <span>{regenerating ? '正在生成...' : '智能重排(保留锁菜)'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 主体内容容器 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        {activeMainTab === 'fridge' ? (
          <FridgeInventoryMode
            fridgeInventory={fridgeInventory}
            onUpdateFridgeInventory={handleUpdateFridgeInventory}
            activeAvailableDishes={activeAvailableDishes}
            weekdayDays={weekdayDays}
            shoppingData={shoppingData}
            checkedItemsMap={checkedItemsMap}
            timePointer={timePointer}
            onSwapDishToDay={handleSwapDish}
            onCreateAndAssignDishToDay={handleCreateAndAssignCustomDish}
            onOpenDetail={(dish, slotTitle) => setDetailModal({ dish, slotTitle })}
            onToast={showToast}
          />
        ) : activeMainTab === 'shopping' ? (
          <ShoppingChecklist
            shoppingData={shoppingData}
            onToggleItem={handleToggleShoppingItem}
            onClearAllChecked={handleClearAllCheckedShopping}
            onCopySuccess={showToast}
          />
        ) : activeMainTab === 'library' ? (
          <DishLibraryManager
            allDishes={allDishesWithEdits}
            blacklistMap={blacklistMap}
            ingredientBlacklistMap={ingredientBlacklistMap}
            onUpdateDish={handleUpdateDishInLibrary}
            onCreateDish={handleCreateDishInLibrary}
            onBlacklistDish={handleBlacklistDish}
            onRestoreDish={handleRestoreDishFromBlacklist}
            onAddIngredientBlacklist={handleAddIngredientBlacklist}
            onRestoreIngredientBlacklist={handleRestoreIngredientBlacklist}
            onOpenDetail={(dish, slotTitle) => setDetailModal({ dish, slotTitle })}
            externalEditingDish={globalEditingDish}
            onCloseExternalEditingDish={() => setGlobalEditingDish(null)}
          />
        ) : (
          <>
            {/* Apple 2024 Let Loose 艺术标题区 + 两周为一循环切换器 */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#EAFAF1] via-[#FFF8E7] to-[#FFF0F5] border border-[#F3D8CE] text-[11px] font-bold text-[#C84332]">
                    <CalendarRange className="w-3 h-3 text-[#F59E0B]" />
                    <span>两周为一循环（10个工作日）· 跨周自动更新</span>
                  </span>

                  {/* 实时星期指针醒目提示条 */}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0F172A] text-white text-[11px] font-bold shadow-2xs">
                    <span>📍 今天是{timePointer.todayFullLabel}</span>
                    <span className="text-[#94A3B8]">|</span>
                    <span className="text-[#38BDF8]">⏭️ 明天是{timePointer.tomorrowFullLabel}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => setActiveMainTab('fridge')}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#ECFEFF] hover:bg-[#CFFAFE] text-[#0E7490] border border-[#A5F3FC] text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Refrigerator className="w-3 h-3" />
                    <span>按冰箱库存推荐并替换【{timePointer.targetNextWeekdayLabel}】菜品 &gt;</span>
                  </button>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1D1D1F]">
                  双周循环食谱一览（第一周 + 第二周）
                </h2>
                <p className="text-xs text-[#6E6A63] mt-1">
                  💡 <strong>单侧左滑任意菜品卡片</strong>（或点击卡片垃圾桶图标）即使在锁定状态下也可删除该菜；点击每日底部 <strong>「+ 增加新菜品」</strong> 可自由补菜或加菜。
                </p>
              </div>

              {/* 右侧：展开/收起全部详情按钮 + 两周循环筛选器 */}
              <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
                <button
                  type="button"
                  onClick={() => setExpandAllCards((v) => !v)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 border transition-all cursor-pointer ${
                    expandAllCards
                      ? 'bg-gradient-to-r from-[#3B82F6] to-[#6366F1] text-white border-transparent shadow-xs'
                      : 'bg-white text-[#5A5853] hover:bg-[#FFF8EB] border-[#E5E0D8]'
                  }`}
                >
                  {expandAllCards ? (
                    <ChevronsDownUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronsUpDown className="w-3.5 h-3.5" />
                  )}
                  <span>{expandAllCards ? '收起详情' : '展开详情'}</span>
                </button>

                <div className="inline-flex items-center bg-[#F2EFE9] p-1 rounded-full border border-[#E5E0D8] gap-0.5">
                  {[
                    { key: 'all', label: '📅 两周全览(10天)' },
                    {
                      key: 'week1',
                      label: `第一周${timePointer.activeCycleWeekNum === 1 ? '(当前周)' : ''}`
                    },
                    {
                      key: 'week2',
                      label: `第二周${timePointer.activeCycleWeekNum === 2 ? '(当前周)' : ''}`
                    }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveDayFilter(tab.key)}
                      className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                        activeDayFilter === tab.key
                          ? 'bg-gradient-to-r from-[#F97316] to-[#F43F5E] text-white shadow-xs'
                          : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 当选择「两周全览(all)」时，清晰分上下两排展示【第一周】与【第二周】可视化循环 */}
            {activeDayFilter === 'all' ? (
              <div className="space-y-7 mb-8">
                {[1, 2].map((weekNum) => {
                  const weekDaysList = weekdayDays.filter((d) => d.weekNum === weekNum);
                  const isCurrentActiveWeek = timePointer.activeCycleWeekNum === weekNum;
                  const startCal = weekDaysList[0]?.calendarDate || '';
                  const endCal = weekDaysList[weekDaysList.length - 1]?.calendarDate || '';

                  return (
                    <div key={`cycle-week-${weekNum}`} className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                              weekNum === 1
                                ? 'bg-gradient-to-r from-[#F97316] to-[#F43F5E] text-white'
                                : 'bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] text-white'
                            }`}
                          >
                            第{weekNum === 1 ? '一' : '二'}周循环（{startCal} ~ {endCal}）
                          </span>
                          {isCurrentActiveWeek && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#10B981] text-white">
                              📍 当前所在周
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-[#6E6A63]">
                          {weekNum === 1
                            ? '第一周过完后自动无缝切入下方第二周菜单'
                            : '第二周与第一周菜品智能错峰，两周10天循环不重样'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
                        {weekDaysList.map((day) => renderDayCard(day))}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 gap-4 mb-8 ${
                  visibleDays.length > 1
                    ? 'md:grid-cols-2 xl:grid-cols-5'
                    : 'max-w-2xl mx-auto'
                }`}
              >
                {visibleDays.map((day) => renderDayCard(day))}
              </div>
            )}

            {/* 两周循环营养统计可视化总览 */}
            <NutritionOverview weekdayDays={weekdayDays} targets={targets} />
          </>
        )}
      </main>

      {/* 从可用菜库自选搭配 / 自己输入新菜品 弹窗（支持直接点击「编辑」重新修改已添加的菜） */}
      <DishPickerModal
        isOpen={Boolean(pickerContext)}
        slotContext={pickerContext}
        allDishes={activeAvailableDishes}
        onClose={() => setPickerContext(null)}
        onSelectDish={handleSwapDish}
        onEditDish={(dishObj) => setGlobalEditingDish(dishObj)}
        onCreateCustomDish={handleCreateAndAssignCustomDish}
      />

      {/* 菜品详情与保姆叮嘱弹窗（支持点击右上角「重新编辑」修改菜谱） */}
      <DishDetailModal
        dish={detailModal?.dish}
        slotTitle={detailModal?.slotTitle}
        onClose={() => setDetailModal(null)}
        onEditDish={(dishObj) => setGlobalEditingDish(dishObj)}
        onBlacklistDish={(dishObj, initialReason) =>
          setBlacklistModalState({ dish: dishObj, initialReason })
        }
      />

      {/* 在非大厨美食库页面点击「编辑」时，全局挂载菜谱重新编辑弹窗 */}
      {activeMainTab !== 'library' && globalEditingDish && (
        <DishLibraryManager
          modalOnly
          allDishes={allDishesWithEdits}
          blacklistMap={blacklistMap}
          ingredientBlacklistMap={ingredientBlacklistMap}
          onUpdateDish={handleUpdateDishInLibrary}
          onCreateDish={handleCreateDishInLibrary}
          onBlacklistDish={handleBlacklistDish}
          onRestoreDish={handleRestoreDishFromBlacklist}
          onAddIngredientBlacklist={handleAddIngredientBlacklist}
          onRestoreIngredientBlacklist={handleRestoreIngredientBlacklist}
          externalEditingDish={globalEditingDish}
          onCloseExternalEditingDish={() => setGlobalEditingDish(null)}
        />
      )}

      {/* 全局拉黑菜品 + 可选同时拒绝食材弹窗 */}
      <BlacklistConfirmModal
        dish={blacklistModalState?.dish}
        initialReason={blacklistModalState?.initialReason}
        onClose={() => setBlacklistModalState(null)}
        onConfirm={({ dishId, reason, rejectedIngredients }) =>
          handleBlacklistDish(dishId, reason, rejectedIngredients)
        }
      />
    </div>
  );
}
