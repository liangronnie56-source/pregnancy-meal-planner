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
  ChevronsDownUp,
  ChevronsUpDown,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  fetchCloudState,
  fetchWeeklyPlan,
  fetchDishes,
  createCustomDish,
  updateDish,
  setDishBlacklist,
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
import DishLibraryManager from './components/DishLibraryManager';

const LOCK_STORAGE_KEY = 'pregnancy_meal_planner_locked_slots_v2';
const CUSTOM_DISHES_STORAGE_KEY = 'pregnancy_meal_planner_custom_dishes_v1';
const EDITED_DISHES_STORAGE_KEY = 'pregnancy_meal_planner_edited_dishes_v1';
const BLACKLIST_STORAGE_KEY = 'pregnancy_meal_planner_blacklist_v1';
const PLAN_CONFIG_STORAGE_KEY = 'pregnancy_meal_planner_day_config_v2';
const CHECKED_ITEMS_STORAGE_KEY = 'pregnancy_meal_planner_checked_items_v2';

const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri'];
const SLOT_KEYS = ['meat', 'semi', 'veg', 'soup'];

export default function App() {
  // 顶部三大核心模块 Tab：'plan'（每周食谱一览） | 'shopping'（反推采购 Checklist） | 'library'（大厨美食库 & 黑名单）
  const [activeMainTab, setActiveMainTab] = useState('plan');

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

  // 3. 黑名单字典 Map: { "dish-04": { dishId, dishName, reason, blacklistedAt } }
  const [blacklistMap, setBlacklistMap] = useState(() => {
    try {
      const saved = localStorage.getItem(BLACKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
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

  // 合成全量菜品库（含编辑覆写）以及排除黑名单后的可用菜品库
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
    const filtered = allDishesWithEdits.filter((d) => !blacklistMap[d.id]);
    return filtered.length >= 4 ? filtered : allDishesWithEdits;
  }, [allDishesWithEdits, blacklistMap]);

  // 4. 周一至周五「一荤·一半荤·一素·一汤」食谱计划状态
  const [plan, setPlan] = useState(() => {
    try {
      const savedConfig = localStorage.getItem(PLAN_CONFIG_STORAGE_KEY);
      if (savedConfig) {
        return buildHydratedPlanFromConfig(JSON.parse(savedConfig), activeAvailableDishes);
      }
    } catch {
      // ignore
    }
    return buildHydratedPlanFromConfig(DEFAULT_WEEKDAY_CONFIG, activeAvailableDishes);
  });

  // 当某道菜被编辑后，自动刷新当前周食谱里的菜品详情与食材克重
  useEffect(() => {
    setPlan((prev) => {
      if (!prev?.days) return prev;
      return buildHydratedPlanFromConfig(prev.days, allDishesWithEdits);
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
  const [expandAllCards, setExpandAllCards] = useState(false); // 默认极简清爽视图，点击可一键展开全部详情
  const [expandedDayTips, setExpandedDayTips] = useState({}); // 每日底部“一次做饭管两顿”折叠状态
  const [detailModal, setDetailModal] = useState(null);
  const [pickerContext, setPickerContext] = useState(null);

  // 锁定的餐次槽位 Map: { "mon:meat": true, "wed:soup": true }
  const [lockedSlots, setLockedSlots] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCK_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOCK_STORAGE_KEY, JSON.stringify(lockedSlots));
    } catch {
      // ignore
    }
  }, [lockedSlots]);

  const persistLocalPlan = useCallback((nextPlan) => {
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

  // 与云端后端接口同步食谱、菜谱库、锁菜、黑名单和采购勾选状态（支持多部手机实时协同）
  const pullCloudState = useCallback(
    async (force = false) => {
      try {
        const stateRes = await fetchCloudState().catch(() => null);
        if (!stateRes) return;

        if (!force && stateRes.updatedAt && lastCloudUpdatedAtRef.current === stateRes.updatedAt) {
          return;
        }
        if (stateRes.updatedAt) {
          lastCloudUpdatedAtRef.current = stateRes.updatedAt;
        }

        const nextCustom = Array.isArray(stateRes.customDishes) ? stateRes.customDishes : [];
        const nextEdits = stateRes.editedDishesMap && typeof stateRes.editedDishesMap === 'object' ? stateRes.editedDishesMap : {};
        const nextBlacklist = stateRes.blacklistMap && typeof stateRes.blacklistMap === 'object' ? stateRes.blacklistMap : {};
        const nextLocks = stateRes.lockedSlots && typeof stateRes.lockedSlots === 'object' ? stateRes.lockedSlots : {};
        const nextChecked = stateRes.checkedItems && typeof stateRes.checkedItems === 'object' ? stateRes.checkedItems : {};

        setCustomDishes(nextCustom);
        try {
          localStorage.setItem(CUSTOM_DISHES_STORAGE_KEY, JSON.stringify(nextCustom));
        } catch {
          // ignore
        }
        setEditedDishesMap(nextEdits);
        setBlacklistMap(nextBlacklist);
        setLockedSlots(nextLocks);
        setCheckedItemsMap(nextChecked);

        if (stateRes.plan?.days && stateRes.plan.days[0]?.meals?.meat) {
          const mergedDishes = [...SEED_DISHES_28, ...nextCustom].map((d) =>
            nextEdits[d.id] ? { ...d, ...nextEdits[d.id], id: d.id } : d
          );
          const synced = buildHydratedPlanFromConfig(stateRes.plan.days, mergedDishes);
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

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        pullCloudState(false);
      }
    }, 10000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      clearInterval(intervalId);
    };
  }, [pullCloudState]);

  // 提取周一至周五数据
  const weekdayDays = useMemo(() => {
    if (!plan?.days) return [];
    return plan.days.filter((d, idx) => WEEKDAY_KEYS.includes(d.dayKey) || idx < 5);
  }, [plan]);

  // 实时根据当前周一至周五食谱 + 勾选状态反推「山姆周2次备肉 + 盒马T-1每日买鲜菜」采购数据
  const shoppingData = useMemo(() => {
    return buildShoppingDataFromPlan({ ...plan, days: weekdayDays }, checkedItemsMap);
  }, [plan, weekdayDays, checkedItemsMap]);

  const visibleDays = useMemo(() => {
    if (activeDayFilter === 'all') return weekdayDays;
    return weekdayDays.filter((d) => d.dayKey === activeDayFilter);
  }, [weekdayDays, activeDayFilter]);

  const lockedCount = useMemo(() => {
    return Object.keys(lockedSlots).filter((k) => lockedSlots[k]).length;
  }, [lockedSlots]);

  const blacklistCount = useMemo(() => Object.keys(blacklistMap).length, [blacklistMap]);

  const isFullDayLocked = useCallback(
    (dayKey) => {
      return SLOT_KEYS.every((slotKey) => Boolean(lockedSlots[`${dayKey}:${slotKey}`]));
    },
    [lockedSlots]
  );

  const handleToggleLock = (dayKey, mealKey) => {
    const slotId = `${dayKey}:${mealKey}`;
    setLockedSlots((prev) => {
      const nextState = !prev[slotId];
      const updated = { ...prev };
      if (nextState) {
        updated[slotId] = true;
      } else {
        delete updated[slotId];
      }
      syncLockedSlots(updated)
        .then((res) => {
          if (res?.updatedAt) lastCloudUpdatedAtRef.current = res.updatedAt;
        })
        .catch(() => null);
      return updated;
    });
  };

  const handleToggleDayLock = (dayKey, dayLabel) => {
    const currentlyAllLocked = isFullDayLocked(dayKey);
    setLockedSlots((prev) => {
      const updated = { ...prev };
      SLOT_KEYS.forEach((slotKey) => {
        const key = `${dayKey}:${slotKey}`;
        if (currentlyAllLocked) {
          delete updated[key];
        } else {
          updated[key] = true;
        }
      });
      syncLockedSlots(updated)
        .then((res) => {
          if (res?.updatedAt) lastCloudUpdatedAtRef.current = res.updatedAt;
        })
        .catch(() => null);
      return updated;
    });
    showToast(
      currentlyAllLocked
        ? `已解锁${dayLabel}整日菜单`
        : `已锁定${dayLabel}整日「一荤一半荤一素一汤」`
    );
  };

  const handleClearAllLocks = () => {
    setLockedSlots({});
    syncLockedSlots({})
      .then((res) => {
        if (res?.updatedAt) lastCloudUpdatedAtRef.current = res.updatedAt;
      })
      .catch(() => null);
    showToast('已解锁全部菜品槽位');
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

    await toggleShoppingItem({ itemId, checked: nextChecked }).catch(() => null);
  };

  const handleClearAllCheckedShopping = async () => {
    setCheckedItemsMap({});
    await toggleShoppingItem({ clearAll: true }).catch(() => null);
    showToast('已重置全部采购勾选状态');
  };

  // 本地 + 后端双同步：指定替换或随机同类别换一换（自动排除黑名单菜品）
  const applyLocalSwap = useCallback(
    ({ dayIndex, dayKey, mealKey, targetDishId, dishesPool = activeAvailableDishes }) => {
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
      if (idx < 0) return null;

      const currentId = currentDays[idx].meals[mealKey];
      let chosenDish = null;

      if (targetDishId) {
        chosenDish = allDishesWithEdits.find((d) => d.id === targetDishId);
      } else {
        const sameSlotPool = dishesPool.filter(
          (d) => d.slotType === mealKey && d.id !== currentId && !blacklistMap[d.id]
        );
        chosenDish =
          sameSlotPool[Math.floor(Math.random() * sameSlotPool.length)] || dishesPool[0];
      }

      if (!chosenDish) return null;
      currentDays[idx].meals[mealKey] = chosenDish.id;
      const nextPlan = buildHydratedPlanFromConfig(currentDays, allDishesWithEdits);
      persistLocalPlan(nextPlan);
      return chosenDish;
    },
    [activeAvailableDishes, allDishesWithEdits, blacklistMap, persistLocalPlan, plan]
  );

  // 单菜“换一换”或从弹窗自选替换
  const handleSwapDish = async ({ dayIndex, dayKey, dayLabel, mealKey, targetDishId }) => {
    const slotId = `${dayKey}:${mealKey}`;
    if (lockedSlots[slotId]) {
      showToast('该菜品已锁定，请先解锁后再更换', 'error');
      return;
    }

    setSwappingSlotKey(slotId);
    try {
      const chosen = applyLocalSwap({ dayIndex, dayKey, mealKey, targetDishId });

      await swapDishSlot({
        dayIndex,
        dayKey,
        mealKey,
        targetDishId: chosen?.id || targetDishId
      }).catch(() => null);

      if (chosen) {
        showToast(`已将${dayLabel}更换为「${chosen.name}」，采购清单已同步更新`);
      }
    } finally {
      setSwappingSlotKey(null);
    }
  };

  // 将菜品移入黑名单（老婆/丈母娘不喜欢，或阿姨做得不好吃），若当前周计划正使用该菜则立即自动替换为同类别好菜
  const handleBlacklistDish = async (dishId, reason = '老婆/丈母娘筛选不喜欢') => {
    const dishObj = allDishesWithEdits.find((d) => d.id === dishId);
    const nextBlacklist = {
      ...blacklistMap,
      [dishId]: {
        dishId,
        dishName: dishObj?.name || dishId,
        reason,
        blacklistedAt: new Date().toISOString()
      }
    };
    setBlacklistMap(nextBlacklist);

    // 检查当前周一至周五是否有这道被拉黑的菜，如果有则立即替换为同类别未拉黑菜品
    const nextAvail = allDishesWithEdits.filter((d) => !nextBlacklist[d.id]);
    const currentDays = plan.days.map((d) => {
      const updatedMeals = { ...d.meals };
      SLOT_KEYS.forEach((slotKey) => {
        if (updatedMeals[slotKey] === dishId) {
          const candidates = nextAvail.filter(
            (cand) => cand.slotType === slotKey && cand.id !== dishId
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

    await setDishBlacklist({ dishId, reason, blacklisted: true }).catch(() => null);
    showToast(`已将「${dishObj?.name || ''}」移入黑名单（${reason}），并自动替换同类别新菜`);
  };

  // 从黑名单恢复菜品
  const handleRestoreDishFromBlacklist = async (dishId) => {
    const dishObj = allDishesWithEdits.find((d) => d.id === dishId);
    setBlacklistMap((prev) => {
      const updated = { ...prev };
      delete updated[dishId];
      return updated;
    });
    await setDishBlacklist({ dishId, blacklisted: false }).catch(() => null);
    showToast(`已将「${dishObj?.name || ''}」从黑名单恢复至可用美食库`);
  };

  // 在大厨美食库中在线编辑保存菜品
  const handleUpdateDishInLibrary = async (dishId, updates) => {
    setEditedDishesMap((prev) => ({
      ...prev,
      [dishId]: {
        ...(prev[dishId] || {}),
        ...updates,
        id: dishId
      }
    }));
    await updateDish(dishId, updates).catch(() => null);
    showToast(`已保存对「${updates.name}」的修改，食谱与采购单已自动同步`);
  };

  // 在大厨美食库中直接新增私房菜
  const handleCreateDishInLibrary = async (dishPayload) => {
    const newDish = {
      id: `dish-custom-${Date.now()}`,
      name: dishPayload.name,
      slotType: dishPayload.slotType || 'meat',
      mealType: [dishPayload.slotType || 'meat', 'lunch', 'dinner'],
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

    const serverCreated = await createCustomDish(dishPayload).catch(() => null);
    const finalDish = serverCreated?.dish || newDish;

    const updatedCustom = [...customDishes, finalDish];
    setCustomDishes(updatedCustom);
    try {
      localStorage.setItem(CUSTOM_DISHES_STORAGE_KEY, JSON.stringify(updatedCustom));
    } catch {
      // ignore
    }
    showToast(`已成功新增「${finalDish.name}」到大厨美食库`);
    return finalDish;
  };

  // 用户在食谱弹窗中自己输入新菜品并直接填入当前餐次
  const handleCreateAndAssignCustomDish = async ({
    dayIndex,
    dayKey,
    dayLabel,
    mealKey,
    dishPayload
  }) => {
    const finalDish = await handleCreateDishInLibrary({
      ...dishPayload,
      slotType: mealKey
    });

    const updatedAll = [...allDishesWithEdits, finalDish];
    applyLocalSwap({
      dayIndex,
      dayKey,
      mealKey,
      targetDishId: finalDish.id,
      dishesPool: updatedAll
    });

    await swapDishSlot({
      dayIndex,
      dayKey,
      mealKey,
      targetDishId: finalDish.id
    }).catch(() => null);

    showToast(`已添加新菜「${finalDish.name}」并排入${dayLabel}`);
  };

  // 一键智能重排整周（自动剔除黑名单菜品 + 保留锁定菜品）
  const handleSmartRegenerate = async () => {
    setRegenerating(true);
    try {
      const lockedDishIdMap = {};
      weekdayDays.forEach((day) => {
        SLOT_KEYS.forEach((mealKey) => {
          const slotId = `${day.dayKey}:${mealKey}`;
          if (lockedSlots[slotId]) {
            const dishId = day.meals?.[mealKey] || day.mealsDetailed?.[mealKey]?.dishId;
            if (dishId) {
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
      let liverUsed = Object.values(lockedDishIdMap).includes('dish-04');

      const newDayConfigs = DEFAULT_WEEKDAY_CONFIG.map((dayInfo, idx) => {
        const meals = {};
        SLOT_KEYS.forEach((slotKey) => {
          const lockKey = `${dayInfo.dayKey}:${slotKey}`;
          if (lockedDishIdMap[lockKey]) {
            meals[slotKey] = lockedDishIdMap[lockKey];
            usedCounts.set(meals[slotKey], (usedCounts.get(meals[slotKey]) || 0) + 1);
            return;
          }
          let candidates = pools[slotKey].filter(
            (d) => !(d.id === 'dish-04' && liverUsed)
          );
          candidates.sort(
            (a, b) => (usedCounts.get(a.id) || 0) - (usedCounts.get(b.id) || 0)
          );
          const chosen = candidates[0] || pools[slotKey][0] || activeAvailableDishes[0];
          meals[slotKey] = chosen.id;
          usedCounts.set(chosen.id, (usedCounts.get(chosen.id) || 0) + 1);
          if (chosen.id === 'dish-04') liverUsed = true;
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

      const genRes = await regenerateWeeklyPlan({
        weekTitle: plan.weekTitle,
        lockedSlots: lockedDishIdMap,
        days: newDayConfigs
      }).catch(() => null);
      if (genRes?.updatedAt) {
        lastCloudUpdatedAtRef.current = genRes.updatedAt;
      }

      const keepCount = Object.keys(lockedDishIdMap).length;
      if (keepCount > 0) {
        showToast(`智能重排完成（已保留 ${keepCount} 道锁菜，自动避开 ${blacklistCount} 道黑名单菜品）`);
      } else {
        showToast('已为您智能重排周一至周五食谱（已自动避开黑名单菜品）');
      }
    } finally {
      setRegenerating(false);
    }
  };

  // Apple 2024 "Let Loose" 五日专属水彩渐变主题（对应邀请函中的绿、黄、珊瑚红、天蓝、暮紫五层艺术卷纸）
  const DAY_ART_THEMES = {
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
                    · 江浙沪孕期营养与鲜配灵感
                  </span>
                  <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gradient-to-r from-[#FFF3E6] via-[#FFF0F5] to-[#EEF6FF] text-[#C84332] border border-[#FAD4C8]">
                    一荤 · 一半荤 · 一素 · 一汤
                  </span>
                </div>
                <p className="text-[11px] text-[#78756E] mt-0.5">
                  肉禽优先山姆 · 盒马T-1买鲜菜 · 家人审菜替换 · 大厨美食库
                </p>
              </div>
            </div>
          </div>

          {/* 右侧：彩色灵动分段 Tab + 艺术渐变重排按钮 */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
            <div className="inline-flex flex-wrap items-center bg-[#F2EFE9] p-1 rounded-2xl border border-[#E5E0D8] gap-1">
              <button
                type="button"
                onClick={() => setActiveMainTab('plan')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMainTab === 'plan'
                    ? 'bg-white text-[#D94840] shadow-[0_2px_8px_rgba(232,93,74,0.14)]'
                    : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                }`}
              >
                <CalendarDays className="w-3.5 h-3.5 text-[#F43F5E]" />
                <span>每周食谱</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMainTab('shopping')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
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
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeMainTab === 'library'
                    ? 'bg-white text-[#7C3AED] shadow-[0_2px_8px_rgba(124,58,237,0.14)]'
                    : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                }`}
              >
                <ChefHat className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>大厨美食库</span>
                {blacklistCount > 0 && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#F3E8FF] text-[#7C3AED] font-bold">
                    已筛除 {blacklistCount}
                  </span>
                )}
              </button>
            </div>

            {/* 锁菜状态与一键重排按钮 */}
            <div className="flex items-center gap-2">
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

              <button
                type="button"
                disabled={regenerating}
                onClick={handleSmartRegenerate}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#F97316] via-[#F43F5E] to-[#8B5CF6] hover:opacity-95 text-white shadow-[0_4px_14px_rgba(244,63,94,0.3)] transition-all disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className={`w-3.5 h-3.5 ${regenerating ? 'animate-spin' : ''}`} />
                <span>{regenerating ? '正在重排...' : '智能重排整周'}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 主体内容容器 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-7">
        {activeMainTab === 'shopping' ? (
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
            onUpdateDish={handleUpdateDishInLibrary}
            onCreateDish={handleCreateDishInLibrary}
            onBlacklistDish={handleBlacklistDish}
            onRestoreDish={handleRestoreDishFromBlacklist}
            onOpenDetail={(dish, slotTitle) => setDetailModal({ dish, slotTitle })}
          />
        ) : (
          <>
            {/* Apple 2024 Let Loose 艺术标题区 */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#EAFAF1] via-[#FFF8E7] to-[#FFF0F5] border border-[#F3D8CE] text-[11px] font-bold text-[#C84332] mb-1.5">
                  <Sparkles className="w-3 h-3 text-[#F59E0B]" />
                  <span>2026 孕期膳食灵感 · 周一至周五</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#1D1D1F]">
                  每周食谱一览
                </h2>
                <p className="text-xs text-[#6E6A63] mt-1">
                  点击单道菜右上角 <strong>「⌄」</strong> 展开食材克重、自选替换与拉黑操作；点击菜名直接查看大厨做法与视频。
                </p>
              </div>

              {/* 右侧：展开/收起全部详情按钮 + 周一至周五胶囊筛选器 */}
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

                <div className="inline-flex items-center bg-[#F2EFE9] p-1 rounded-full border border-[#E5E0D8]">
                  <button
                    type="button"
                    onClick={() => setActiveDayFilter('all')}
                    className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                      activeDayFilter === 'all'
                        ? 'bg-gradient-to-r from-[#F97316] to-[#F43F5E] text-white shadow-xs'
                        : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                    }`}
                  >
                    全部五天
                  </button>
                  {weekdayDays.map((day) => {
                    const hasAnyLock = SLOT_KEYS.some((k) => lockedSlots[`${day.dayKey}:${k}`]);
                    return (
                      <button
                        key={day.dayKey}
                        type="button"
                        onClick={() => setActiveDayFilter(day.dayKey)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                          activeDayFilter === day.dayKey
                            ? 'bg-gradient-to-r from-[#F97316] to-[#F43F5E] text-white shadow-xs'
                            : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                        }`}
                      >
                        <span>{day.dayLabel}</span>
                        {hasAnyLock && <Lock className="w-2.5 h-2.5 text-[#F59E0B]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 周一至周五 Bento 艺术卡片网格（5列响应式，每天自带专属柔和艺术渐变顶栏） */}
            <div
              className={`grid grid-cols-1 gap-4 mb-8 ${
                activeDayFilter === 'all'
                  ? 'md:grid-cols-2 xl:grid-cols-5'
                  : 'max-w-2xl mx-auto'
              }`}
            >
              {visibleDays.map((day) => {
                const dayFullyLocked = isFullDayLocked(day.dayKey);
                const tipOpen = Boolean(expandedDayTips[day.dayKey] || expandAllCards);
                const artTheme = DAY_ART_THEMES[day.dayKey] || DAY_ART_THEMES.mon;

                return (
                  <div
                    key={day.dayKey}
                    className={`relative overflow-hidden rounded-[26px] border transition-all p-3.5 flex flex-col justify-between ${
                      dayFullyLocked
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
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-7 h-7 rounded-full font-extrabold text-xs flex items-center justify-center shrink-0 ${artTheme.badgeBg}`}
                            >
                              {day.dayLabel.replace('周', '')}
                            </span>
                            <h3 className="text-[15px] font-extrabold text-[#1D1D1F] tracking-tight whitespace-nowrap">
                              {day.dayLabel}菜单
                            </h3>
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
                            铁钙充沛
                          </span>
                        </div>
                      </div>

                      {/* 每日具体三菜一汤列表 */}
                      <div className="space-y-2.5">
                        {SLOT_KEYS.map((mealKey) => (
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
                            onOpenPicker={(ctx) => setPickerContext(ctx)}
                            onOpenDetail={(dish, slotTitle) =>
                              setDetailModal({ dish, slotTitle })
                            }
                            onQuickBlacklist={(dishId) =>
                              handleBlacklistDish(dishId, '老婆/丈母娘筛选不喜欢')
                            }
                          />
                        ))}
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
              })}
            </div>

            {/* 营养统计总览 */}
            <NutritionOverview weekdayDays={weekdayDays} targets={targets} />
          </>
        )}
      </main>

      {/* 从可用菜库自选搭配 / 自己输入新菜品 弹窗（自动过滤掉黑名单菜品） */}
      <DishPickerModal
        isOpen={Boolean(pickerContext)}
        slotContext={pickerContext}
        allDishes={activeAvailableDishes}
        onClose={() => setPickerContext(null)}
        onSelectDish={handleSwapDish}
        onCreateCustomDish={handleCreateAndAssignCustomDish}
      />

      {/* 菜品详情与保姆叮嘱弹窗（含大厨视频外链与一键拉黑） */}
      <DishDetailModal
        dish={detailModal?.dish}
        slotTitle={detailModal?.slotTitle}
        onClose={() => setDetailModal(null)}
        onBlacklistDish={handleBlacklistDish}
      />
    </div>
  );
}
