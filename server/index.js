const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { seedDishes } = require('./seedDishes');
const { searchAndBuildAuthenticRecipe } = require('./onlineRecipeSearch');

const app = express();
const PORT = process.env.PORT || 3003;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'plannerState.json');

app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ limit: '15mb', extended: true }));

// 严禁浏览器与代理缓存任何 /api 接口响应，防止切换界面或轮询时读到旧缓存导致锁菜/新增菜品回滚
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// ================= GITHUB GIST CLOUD SYNC ENGINE =================
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GIST_FILENAME = 'plannerState.json';
let gistSyncChain = Promise.resolve();


// 双周10个工作日循环（第一周 mon~fri + 第二周 w2_mon~w2_fri）
const DAYS_OF_WEEK = [
  { key: 'mon', weekNum: 1, label: '第一周·周一', short: '周一', hemaOrderNight: '第一周·周日晚上（买周一）' },
  { key: 'tue', weekNum: 1, label: '第一周·周二', short: '周二', hemaOrderNight: '第一周·周一晚上（买周二）' },
  { key: 'wed', weekNum: 1, label: '第一周·周三', short: '周三', hemaOrderNight: '第一周·周二晚上（买周三）' },
  { key: 'thu', weekNum: 1, label: '第一周·周四', short: '周四', hemaOrderNight: '第一周·周三晚上（买周四）' },
  { key: 'fri', weekNum: 1, label: '第一周·周五', short: '周五', hemaOrderNight: '第一周·周四晚上（买周五）' },
  { key: 'w2_mon', weekNum: 2, label: '第二周·周一', short: '周一', hemaOrderNight: '第二周·周日晚上（买下周一）' },
  { key: 'w2_tue', weekNum: 2, label: '第二周·周二', short: '周二', hemaOrderNight: '第二周·周一晚上（买下周二）' },
  { key: 'w2_wed', weekNum: 2, label: '第二周·周三', short: '周三', hemaOrderNight: '第二周·周二晚上（买下周三）' },
  { key: 'w2_thu', weekNum: 2, label: '第二周·周四', short: '周四', hemaOrderNight: '第二周·周三晚上（买下周四）' },
  { key: 'w2_fri', weekNum: 2, label: '第二周·周五', short: '周五', hemaOrderNight: '第二周·周四晚上（买下周五）' }
];

// 每日固定「一荤 + 一半荤 + 一素 + 一汤」4 道菜（管孕妇+妈妈 2人中晚两顿）
const MEAL_TYPES = [
  {
    key: 'meat',
    shortLabel: '一荤',
    label: '🥩 补铁核心主荤',
    desc: '红肉/猪肝/禽肉 · 强效预防孕期贫血',
    scheduleHint: '中晚两顿主菜'
  },
  {
    key: 'semi',
    shortLabel: '一半荤',
    label: '🦐 补钙水产豆蛋 / 🌶️ 开胃下饭',
    desc: '河虾鲜鱼/百叶香干/微酸辣开胃 · 高钙高蛋白',
    scheduleHint: '中晚两顿副荤'
  },
  {
    key: 'veg',
    shortLabel: '一素',
    label: '🥬 江浙时令绿叶 / 高钙素菜',
    desc: '鸡毛菜/冬瓜虾皮/枸杞叶豆腐 · 现炒保叶酸',
    scheduleHint: '中午现炒一半 · 晚饭现炒一半'
  },
  {
    key: 'soup',
    shortLabel: '一汤',
    label: '🍲 滋补靓汤',
    desc: '山药排骨/番茄鱼头/乌鸡汤 · 撇油清润不腻',
    scheduleHint: '中午一锅煲好 · 晚饭直接复热'
  }
];

// 孕中晚期每日膳食参考目标（四菜一汤正餐合计目标）
const NUTRITION_TARGETS = {
  dailyIronMg: 20,      // 四菜一汤目标提供 ~15-24mg 铁
  dailyCalciumMg: 800   // 四菜一汤目标提供 ~700-1000mg 钙（配合日常鲜奶轻松破1000mg）
};

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

/**
 * 判断菜品归属的槽位类型 (meat / semi / veg / soup)
 */
function resolveDishSlotType(dish) {
  if (dish.slotType && ['meat', 'semi', 'veg', 'soup'].includes(dish.slotType)) {
    return dish.slotType;
  }
  if ((dish.mealType || []).includes('meat') || (dish.category || '').includes('主荤')) return 'meat';
  if ((dish.mealType || []).includes('veg') || (dish.category || '').includes('素菜')) return 'veg';
  if ((dish.mealType || []).includes('soup') || (dish.category || '').includes('汤')) return 'soup';
  return 'semi';
}

/**
 * 智能生成周一至周五「一荤 + 一半荤 + 一素 + 一汤」排菜计划
 * 规则：
 * 1. 苏式酱爆猪肝（dish-04）全周最多排 1 次（防维A过量）
 * 2. 每天严格配齐：1道补铁主荤 (meat) + 1道补钙水产豆蛋或开胃菜 (semi) + 1道高钙时令素菜 (veg) + 1道滋补靓汤 (soup)
 * 3. 支持传入 lockedSlots ({ "mon:meat": "dish-01" })，锁定的单日/单菜绝不被替换
 */
function generateSmartWeeklyPlan(dishes = seedDishes, options = {}) {
  const dishMap = new Map(dishes.map(d => [d.id, d]));
  const lockedSlots = options.lockedSlots || {};

  const shuffle = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const meatPool = shuffle(dishes.filter(d => resolveDishSlotType(d) === 'meat'));
  const semiPool = shuffle(dishes.filter(d => resolveDishSlotType(d) === 'semi'));
  const vegPool = shuffle(dishes.filter(d => resolveDishSlotType(d) === 'veg'));
  const soupPool = shuffle(dishes.filter(d => resolveDishSlotType(d) === 'soup'));

  const usedGlobalCounts = new Map();
  let liverScheduled = false;

  // 先预登记已锁定菜品的使用次数（防止与锁定菜重复，或猪肝排2次）
  Object.values(lockedSlots).forEach((lockedDishId) => {
    if (lockedDishId && dishMap.has(lockedDishId)) {
      usedGlobalCounts.set(lockedDishId, (usedGlobalCounts.get(lockedDishId) || 0) + 1);
      if (lockedDishId === 'dish-04') {
        liverScheduled = true;
      }
    }
  });

  const pickDish = (pool, dayUsedIds, preferHighCalcium = false) => {
    let candidates = pool.filter(d => {
      if (dayUsedIds.has(d.id)) return false;
      if (d.id === 'dish-04' && liverScheduled) return false;
      return true;
    });

    if (candidates.length === 0) {
      candidates = pool.filter(d => !(d.id === 'dish-04' && liverScheduled));
    }

    candidates.sort((a, b) => {
      const countA = usedGlobalCounts.get(a.id) || 0;
      const countB = usedGlobalCounts.get(b.id) || 0;
      if (countA !== countB) return countA - countB;
      if (preferHighCalcium) return b.calciumMg - a.calciumMg;
      return 0;
    });

    const chosen = candidates[0] || pool[0] || dishes[0];
    usedGlobalCounts.set(chosen.id, (usedGlobalCounts.get(chosen.id) || 0) + 1);
    dayUsedIds.add(chosen.id);
    if (chosen.id === 'dish-04') {
      liverScheduled = true;
    }
    return chosen;
  };

  const days = DAYS_OF_WEEK.map((dayInfo, idx) => {
    const dayUsedIds = new Set();
    const resolveSlot = (slotKey, pool, preferHighCalcium = false) => {
      const lockKey = `${dayInfo.key}:${slotKey}`;
      const lockedDishId = lockedSlots[lockKey];
      if (lockedDishId && dishMap.has(lockedDishId)) {
        dayUsedIds.add(lockedDishId);
        return dishMap.get(lockedDishId);
      }
      return pickDish(pool, dayUsedIds, preferHighCalcium);
    };

    const meat = resolveSlot('meat', meatPool, false);
    // 若主荤含钙偏低，半荤优先选高钙水产/豆制品平衡
    const semi = resolveSlot('semi', semiPool, meat.calciumMg < 120);
    const veg = resolveSlot('veg', vegPool, true);
    const soup = resolveSlot('soup', soupPool, false);

    const meals = {
      meat: meat.id,
      semi: semi.id,
      veg: veg.id,
      soup: soup.id
    };

    return enrichDayPlan(dayInfo, idx, meals, dishMap);
  });

  return {
    generatedAt: new Date().toISOString(),
    weekTitle: options.weekTitle || '江浙沪孕期 · 周一至周五「一荤一半荤一素一汤」黄金食谱',
    days
  };
}

/**
 * 兼容旧版存档并支持单槽位删除 ('__deleted__') 与动态新增菜品 ('extra_*')
 */
function normalizeRawDayMeals(rawMeals = {}, dishes = seedDishes, dayIndex = 0) {
  const hasAnyModernKey =
    rawMeals.meat !== undefined ||
    rawMeals.semi !== undefined ||
    rawMeals.veg !== undefined ||
    rawMeals.soup !== undefined ||
    Object.keys(rawMeals).some(k => k.startsWith('extra_'));

  if (hasAnyModernKey) {
    return { ...rawMeals };
  }

  const meatList = dishes.filter(d => resolveDishSlotType(d) === 'meat');
  const semiList = dishes.filter(d => resolveDishSlotType(d) === 'semi');
  const vegList = dishes.filter(d => resolveDishSlotType(d) === 'veg');
  const soupList = dishes.filter(d => resolveDishSlotType(d) === 'soup');

  return {
    meat: meatList[dayIndex % Math.max(1, meatList.length)]?.id || 'dish-01',
    semi: semiList[dayIndex % Math.max(1, semiList.length)]?.id || 'dish-09',
    veg: vegList[dayIndex % Math.max(1, vegList.length)]?.id || 'dish-21',
    soup: soupList[dayIndex % Math.max(1, soupList.length)]?.id || 'dish-25'
  };
}

function enrichDayPlan(dayInfo, dayIndex, mealIds, dishMap, lockedSlots = {}) {
  const mealsDetailed = {};
  const finalMeals = {};
  const activeSlotKeys = [];
  let totalIronMg = 0;
  let totalCalciumMg = 0;
  let totalCalories = 0;
  const locks = lockedSlots && typeof lockedSlots === 'object' ? lockedSlots : {};

  MEAL_TYPES.forEach(({ key, shortLabel, label, desc, scheduleHint }) => {
    const lockKey = `${dayInfo.key}:${key}`;
    const lockedVal = locks[lockKey];
    const dishId =
      typeof lockedVal === 'string' && dishMap.has(lockedVal)
        ? lockedVal
        : mealIds[key];

    if (dishId === '__deleted__' && !(typeof lockedVal === 'string' && dishMap.has(lockedVal))) {
      finalMeals[key] = '__deleted__';
      return;
    }
    const fallbackPool = seedDishes.filter(d => resolveDishSlotType(d) === key);
    const dish =
      dishMap.get(dishId) ||
      fallbackPool[dayIndex % Math.max(1, fallbackPool.length)] ||
      seedDishes[0];

    finalMeals[key] = dish.id;
    activeSlotKeys.push(key);
    mealsDetailed[key] = {
      mealKey: key,
      shortLabel,
      mealLabel: label,
      mealDesc: desc,
      scheduleHint,
      dishId: dish.id,
      dish
    };
    totalIronMg += Number(dish.ironMg || 0);
    totalCalciumMg += Number(dish.calciumMg || 0);
    totalCalories += Number(dish.calories || 0);
  });

  // 处理用户通过「+ 增加新菜品」额外添加的 extra_* 槽位（含锁菜记录中的 extra_*）
  const extraKeysSet = new Set([
    ...Object.keys(mealIds || {}).filter(k => k.startsWith('extra_')),
    ...Object.keys(locks)
      .filter(lk => lk.startsWith(`${dayInfo.key}:extra_`))
      .map(lk => lk.split(':')[1])
  ]);

  extraKeysSet.forEach(k => {
    const lockKey = `${dayInfo.key}:${k}`;
    const lockedVal = locks[lockKey];
    const rawVal = mealIds?.[k];
    if (rawVal === '__deleted__') return;
    const targetId =
      typeof lockedVal === 'string' && dishMap.has(lockedVal) ? lockedVal : rawVal;
    const dish = dishMap.get(targetId);
    if (dish) {
      finalMeals[k] = dish.id;
      activeSlotKeys.push(k);
      mealsDetailed[k] = {
        mealKey: k,
        shortLabel: '✨ 加菜',
        mealLabel: '✨ 营养加菜 / 特色菜',
        mealDesc: '家庭加菜调剂 · 丰富营养',
        scheduleHint: '随正餐同享',
        dishId: dish.id,
        dish
      };
      totalIronMg += Number(dish.ironMg || 0);
      totalCalciumMg += Number(dish.calciumMg || 0);
      totalCalories += Number(dish.calories || 0);
    }
  });

  const vegName = mealsDetailed.veg?.dish?.name || '时令鲜蔬';
  const soupName = mealsDetailed.soup?.dish?.name || '滋补靓汤';

  return {
    dayIndex,
    weekNum: dayInfo.weekNum || (dayIndex < 5 ? 1 : 2),
    dayKey: dayInfo.key,
    shortLabel: dayInfo.short,
    dayLabel: dayInfo.label,
    hemaOrderNight: dayInfo.hemaOrderNight,
    meals: finalMeals,
    activeSlotKeys,
    mealsDetailed,
    nannyDaySummary: `中午现炒「${vegName}」与快手菜，一锅慢炖「${soupName}」留晚饭复热，轻松管好孕妇+妈妈2人中晚两顿。`,
    nutrition: {
      ironMg: Number(totalIronMg.toFixed(1)),
      calciumMg: Math.round(totalCalciumMg),
      calories: Math.round(totalCalories),
      ironStatus: totalIronMg >= 15 ? '🩸 补铁充沛' : '建议加红枣/红肉',
      calciumStatus: totalCalciumMg >= 700 ? '🦴 高钙达标' : '配早晚鲜奶满格'
    }
  };
}

function hydrateWeeklyPlan(rawPlan, dishes = seedDishes, lockedSlots = {}) {
  const dishMap = new Map(dishes.map(d => [d.id, d]));

  const isLegacy =
    !rawPlan ||
    !Array.isArray(rawPlan.days) ||
    rawPlan.days.length === 0 ||
    !rawPlan.days[0].meals ||
    (rawPlan.days[0].meals.meat === undefined &&
      rawPlan.days[0].meals.semi === undefined);

  const basePlan = isLegacy ? generateSmartWeeklyPlan(dishes) : rawPlan;

  const days = DAYS_OF_WEEK.map((dayInfo, idx) => {
    const existingDay =
      (basePlan.days || []).find(d => d.dayKey === dayInfo.key) ||
      basePlan.days[idx] ||
      {};
    const normalizedMeals = normalizeRawDayMeals(existingDay.meals, dishes, idx);
    return enrichDayPlan(dayInfo, idx, normalizedMeals, dishMap, lockedSlots);
  });

  const totalWeekIron = days.reduce((acc, d) => acc + d.nutrition.ironMg, 0);
  const totalWeekCalcium = days.reduce((acc, d) => acc + d.nutrition.calciumMg, 0);
  const totalWeekCalories = days.reduce((acc, d) => acc + d.nutrition.calories, 0);

  return {
    generatedAt: basePlan.generatedAt || new Date().toISOString(),
    weekTitle: basePlan.weekTitle || '江浙沪孕期 · 两周10日循环「一荤一半荤一素一汤」黄金食谱',
    targets: NUTRITION_TARGETS,
    summary: {
      avgDailyIronMg: Number((totalWeekIron / (days.length || 1)).toFixed(1)),
      avgDailyCalciumMg: Math.round(totalWeekCalcium / (days.length || 1)),
      avgDailyCalories: Math.round(totalWeekCalories / (days.length || 1)),
      totalDishesScheduled: days.reduce(
        (acc, d) => acc + Object.keys(d.mealsDetailed || {}).length,
        0
      )
    },
    days
  };
}

/**
 * 根据当前周食谱反推山姆（提前囤肉禽硬货）+ 盒马（T-1晚间按日鲜配）采购清单
 */
function buildShoppingList(hydratedPlan, checkedItems = {}) {
  const itemMap = new Map();

  hydratedPlan.days.forEach((day) => {
    Object.keys(day.mealsDetailed || {}).forEach((key) => {
      const slot = day.mealsDetailed[key];
      if (!slot || !slot.dish) return;
      const dish = slot.dish;
      const shortLabel = slot.shortLabel || '✨ 加菜';

      (dish.ingredients || []).forEach((ing) => {
        const store = ing.store || '盒马';
        const normKey = `${store}::${ing.name.trim()}::${ing.unit}`;
        if (!itemMap.has(normKey)) {
          itemMap.set(normKey, {
            id: normKey,
            name: ing.name.trim(),
            totalAmount: 0,
            unit: ing.unit,
            category: ing.category || '其他食材',
            store,
            checked: Boolean(checkedItems[normKey]),
            usedIn: []
          });
        }
        const entry = itemMap.get(normKey);
        entry.totalAmount = Number((entry.totalAmount + Number(ing.amount || 0)).toFixed(1));
        entry.usedIn.push({
          dayKey: day.dayKey,
          dayLabel: day.dayLabel,
          hemaOrderNight: day.hemaOrderNight,
          mealKey: key,
          mealLabel: shortLabel,
          dishId: dish.id,
          dishName: dish.name,
          amount: ing.amount,
          unit: ing.unit
        });
      });
    });
  });

  const allItems = Array.from(itemMap.values()).sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category, 'zh-CN');
    return b.totalAmount - a.totalAmount;
  });

  const samItems = allItems.filter(i => i.store === '山姆');
  const hemaItems = allItems.filter(i => i.store === '盒马');
  const homeItems = allItems.filter(i => i.store !== '山姆' && i.store !== '盒马');

  const buildSamBatch = (batchKey, batchTitle, batchAdvice, targetDayKeys) => {
    const batchMap = new Map();
    hydratedPlan.days
      .filter(d => targetDayKeys.includes(d.dayKey))
      .forEach(day => {
        Object.keys(day.mealsDetailed || {}).forEach((key) => {
          const slot = day.mealsDetailed[key];
          const dish = slot?.dish;
          if (!dish) return;
          const shortLabel = slot.shortLabel || '✨ 加菜';
          (dish.ingredients || [])
            .filter(ing => (ing.store || '盒马') === '山姆')
            .forEach(ing => {
              const itemId = `山姆::${batchKey}::${ing.name.trim()}::${ing.unit}`;
              const globalId = `山姆::${ing.name.trim()}::${ing.unit}`;
              if (!batchMap.has(itemId)) {
                batchMap.set(itemId, {
                  id: itemId,
                  globalId,
                  batchKey,
                  name: ing.name.trim(),
                  totalAmount: 0,
                  unit: ing.unit,
                  category: ing.category || '肉禽硬货',
                  store: '山姆',
                  checked: Boolean(checkedItems[itemId] || checkedItems[globalId]),
                  usedIn: []
                });
              }
              const entry = batchMap.get(itemId);
              entry.totalAmount = Number((entry.totalAmount + Number(ing.amount || 0)).toFixed(1));
              entry.usedIn.push({
                dayKey: day.dayKey,
                dayLabel: day.dayLabel,
                mealKey: key,
                mealLabel: shortLabel,
                dishName: dish.name,
                amount: ing.amount,
                unit: ing.unit
              });
            });
        });
      });

    const items = Array.from(batchMap.values());
    return {
      batchKey,
      batchTitle,
      batchAdvice,
      targetDayKeys,
      totalCount: items.length,
      checkedCount: items.filter(i => i.checked).length,
      items
    };
  };

  const samBatches = [
    buildSamBatch(
      'batch1',
      '第一周·第1批：周日下单备肉（管本周一至周三 · 3天正餐）',
      '周末山姆极速达一次买齐第一周前半周牛腩、黑猪肉、排骨、乌鸡与有机鸡蛋，冷鲜分装',
      ['mon', 'tue', 'wed']
    ),
    buildSamBatch(
      'batch2',
      '第一周·第2批：周三晚加单备肉（管本周四至周五 · 2天正餐）',
      '周三晚山姆极速达二次补货第一周后半周牛柳、牛尾、肥牛卷等鲜肉',
      ['thu', 'fri']
    ),
    buildSamBatch(
      'batch3',
      '第二周·第1批：周日下单备肉（管下周一至周三 · 3天正餐）',
      '开启第二周循环备肉，买齐下周前半周主荤与炖汤肉禽硬货',
      ['w2_mon', 'w2_tue', 'w2_wed']
    ),
    buildSamBatch(
      'batch4',
      '第二周·第2批：周三晚加单备肉（管下周四至周五 · 2天正餐）',
      '补齐第二周后半周山姆冷鲜肉禽硬货',
      ['w2_thu', 'w2_fri']
    )
  ];

  // 盒马“T-1 每日买鲜菜”反推下单日历（覆盖双周10天）
  const hemaDailyCalendar = hydratedPlan.days.map((day) => {
    const dayMap = new Map();
    Object.keys(day.mealsDetailed || {}).forEach((key) => {
      const slot = day.mealsDetailed[key];
      const dish = slot?.dish;
      if (!dish) return;
      const shortLabel = slot.shortLabel || '✨ 加菜';
      (dish.ingredients || [])
        .filter(ing => (ing.store || '盒马') === '盒马')
        .forEach(ing => {
          const itemId = `盒马::${day.dayKey}::${ing.name.trim()}::${ing.unit}`;
          const globalId = `盒马::${ing.name.trim()}::${ing.unit}`;
          if (!dayMap.has(itemId)) {
            dayMap.set(itemId, {
              id: itemId,
              globalId,
              dayKey: day.dayKey,
              dayLabel: day.dayLabel,
              orderNightLabel: day.hemaOrderNight || `前一天晚上（买${day.dayLabel}）`,
              name: ing.name.trim(),
              totalAmount: 0,
              unit: ing.unit,
              category: ing.category || '鲜蔬豆品',
              store: '盒马',
              checked: Boolean(checkedItems[itemId] || checkedItems[globalId]),
              usedIn: []
            });
          }
          const entry = dayMap.get(itemId);
          entry.totalAmount = Number((entry.totalAmount + Number(ing.amount || 0)).toFixed(1));
          entry.usedIn.push({
            dayKey: day.dayKey,
            dayLabel: day.dayLabel,
            mealKey: key,
            mealLabel: shortLabel,
            dishName: dish.name,
            amount: ing.amount,
            unit: ing.unit
          });
        });
    });

    const items = Array.from(dayMap.values());
    return {
      dayKey: day.dayKey,
      dayLabel: day.dayLabel,
      orderNightLabel: day.hemaOrderNight || `前一天晚间（买${day.dayLabel}鲜菜）`,
      dishesSummary: Object.keys(day.mealsDetailed || {})
        .map(k => day.mealsDetailed[k]?.dish?.name)
        .filter(Boolean),
      totalCount: items.length,
      checkedCount: items.filter(i => i.checked).length,
      items
    };
  });

  const groupByCategory = (items) => {
    const groups = {};
    items.forEach(item => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  };

  return {
    totalItemsCount: allItems.length,
    samCount: samItems.length,
    hemaCount: hemaItems.length,
    homeCount: homeItems.length,
    checkedCount: allItems.filter(i => i.checked).length,
    samBatches,
    hemaDailyCalendar,
    stores: {
      sam: {
        storeName: '山姆会员商店 (周2次分批备肉 · 提前囤硬货)',
        advice: '按「周日备周一至周三、周三晚备周四至周五」周2次分批备肉，确保牛肉、黑猪肉、排骨、乌鸡新鲜不冻柴',
        totalCount: samItems.length,
        items: samItems,
        batches: samBatches,
        byCategory: groupByCategory(samItems)
      },
      hema: {
        storeName: '盒马鲜生 (T-1 每日晚间买次日鲜菜/水产/豆制品)',
        advice: '按周日晚上（买周一）至周四晚上（买周五）反推生成每日晚间必买清单，确保绿叶菜和河虾/鲜鱼绝对新鲜',
        totalCount: hemaItems.length,
        items: hemaItems,
        dailyCalendar: hemaDailyCalendar,
        byCategory: groupByCategory(hemaItems)
      },
      home: {
        storeName: '家中常备调味辅料',
        advice: '厨房基础常备低钠生抽、老抽、葱姜蒜等',
        totalCount: homeItems.length,
        items: homeItems,
        byCategory: groupByCategory(homeItems)
      }
    },
    allItems
  };
}

function normalizeIngredientKeyword(name = '') {
  return String(name)
    .replace(/（.*?）|\(.*?\)/g, '')
    .replace(/^(山姆|盒马)(Member's Mark|散养|精选|澳洲谷饲|澳洲|有机|手工|日日鲜|鲜活|冰鲜)?/g, '')
    .trim();
}

function getMatchingBlacklistedIngredients(dish, ingredientBlacklist = {}) {
  const blockedKeys = Object.keys(ingredientBlacklist || {}).filter(Boolean);
  if (blockedKeys.length === 0 || !dish) return [];

  const dishIngTextList = [
    dish.name || '',
    ...((dish.ingredients || []).map(i => i.name || ''))
  ].map(s => s.toLowerCase());

  return blockedKeys.filter(blockedKey => {
    const cleanKey = blockedKey.trim().toLowerCase();
    const shortKey = normalizeIngredientKeyword(blockedKey).toLowerCase();
    if (!cleanKey) return false;
    return dishIngTextList.some(text =>
      text.includes(cleanKey) || (shortKey.length >= 2 && text.includes(shortKey))
    );
  });
}

function parseRawStateObject(raw = {}) {
  const customDishes = Array.isArray(raw.customDishes) ? raw.customDishes : [];
  const editedDishesMap = raw.editedDishesMap || {};
  const blacklist = raw.blacklist || {};
  const ingredientBlacklist = raw.ingredientBlacklist || {};
  const fridgeInventory = Array.isArray(raw.fridgeInventory) ? raw.fridgeInventory : [];
  const lockedSlots = raw.lockedSlots || {};
  const mergedDishes = [...seedDishes, ...customDishes].map(d =>
    editedDishesMap[d.id] ? { ...d, ...editedDishesMap[d.id], id: d.id } : d
  );
  const plan = hydrateWeeklyPlan(raw.plan, mergedDishes, lockedSlots);
  return {
    customDishes,
    editedDishesMap,
    blacklist,
    ingredientBlacklist,
    fridgeInventory,
    lockedSlots,
    plan,
    checkedItems: raw.checkedItems || {},
    isDefaultUninitialized: Boolean(raw.isDefaultUninitialized),
    updatedAt: raw.updatedAt || new Date().toISOString()
  };
}

function serializeState(state) {
  const compactPlan = {
    generatedAt: state.plan.generatedAt,
    weekTitle: state.plan.weekTitle,
    days: (state.plan.days || []).map(d => ({
      dayIndex: d.dayIndex,
      dayKey: d.dayKey,
      dayLabel: d.dayLabel,
      meals: d.meals
    }))
  };
  return JSON.stringify(
    {
      customDishes: state.customDishes || [],
      editedDishesMap: state.editedDishesMap || {},
      blacklist: state.blacklist || {},
      ingredientBlacklist: state.ingredientBlacklist || {},
      fridgeInventory: state.fridgeInventory || [],
      lockedSlots: state.lockedSlots || {},
      plan: compactPlan,
      checkedItems: state.checkedItems || {},
      isDefaultUninitialized: Boolean(state.isDefaultUninitialized),
      updatedAt: state.updatedAt || new Date().toISOString()
    },
    null,
    2
  );
}

/**
 * 如果环境变量未手动填写 GIST_ID，自动通过 GITHUB_TOKEN 查找账号下已有的 plannerState.json Gist
 */
async function autoDiscoverExistingGistId() {
  if (!GITHUB_TOKEN || process.env.GIST_ID) return process.env.GIST_ID || null;
  try {
    const res = await fetch('https://api.github.com/gists?per_page=100', {
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'User-Agent': 'pregnancy-meal-planner'
      }
    });
    if (!res.ok) return null;
    const list = await res.json();
    if (!Array.isArray(list)) return null;
    const matched = list.find(
      g =>
        (g.files && g.files[GIST_FILENAME]) ||
        (g.description && g.description.includes('好孕食光'))
    );
    if (matched?.id) {
      process.env.GIST_ID = matched.id;
      console.log(`🔍 [Gist Sync] 自动发现并绑定已有云端 Gist ID: ${matched.id}`);
      return matched.id;
    }
  } catch (err) {
    console.error('⚠️ [Gist Sync] Auto-discover Gist failed:', err.message);
  }
  return null;
}

function syncStateToGist(serializedContent) {
  if (!GITHUB_TOKEN) return;

  gistSyncChain = gistSyncChain
    .then(async () => {
      const files = {
        [GIST_FILENAME]: { content: serializedContent }
      };

      if (!process.env.GIST_ID) {
        await autoDiscoverExistingGistId();
      }

      if (process.env.GIST_ID) {
        const res = await fetch(`https://api.github.com/gists/${process.env.GIST_ID}`, {
          method: 'PATCH',
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'User-Agent': 'pregnancy-meal-planner',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ files })
        });
        if (res.ok) {
          console.log('☁️ [Gist Sync] 孕期周食谱与采购数据已实时同步至 GitHub Cloud!');
        } else {
          console.error(`☁️ [Gist Sync] Failed to sync. Status: ${res.status}`);
        }
      } else {
        console.log('☁️ [Gist Sync] Creating a new secret Gist for your pregnancy meal planner database...');
        const res = await fetch('https://api.github.com/gists', {
          method: 'POST',
          headers: {
            'Authorization': `token ${GITHUB_TOKEN}`,
            'User-Agent': 'pregnancy-meal-planner',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            description: '好孕食光 · 孕期营养周食谱与采购统筹 APP 数据仓库 (请勿删除)',
            public: false,
            files
          })
        });

        if (res.ok) {
          const newGist = await res.json();
          process.env.GIST_ID = newGist.id;
          console.log(`\n======================================================`);
          console.log(`🌟 [Gist Sync] New Secret Gist successfully created!`);
          console.log(`👉 GIST_ID = ${newGist.id}`);
          console.log(`======================================================\n`);
        } else {
          console.error('☁️ [Gist Sync] Failed to create Gist:', res.status);
        }
      }
    })
    .catch(err => {
      console.error('☁️ [Gist Sync] Async synchronization failed:', err.message);
    });
}

function loadState() {
  ensureDataDir();
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
      const state = parseRawStateObject(raw);
      saveState(state, { skipGistSync: true, preserveTimestamp: true });
      return state;
    }
  } catch (err) {
    console.error('Failed to read plannerState.json, initializing fresh state:', err.message);
  }

  const initialPlan = hydrateWeeklyPlan(generateSmartWeeklyPlan(seedDishes), seedDishes, {});
  const initialState = {
    customDishes: [],
    editedDishesMap: {},
    blacklist: {},
    ingredientBlacklist: {},
    fridgeInventory: [],
    lockedSlots: {},
    plan: initialPlan,
    checkedItems: {},
    // 冷启动空状态标记：updatedAt 设为 1970，绝不覆盖客户端浏览器已有的锁菜或新增菜品，反而由客户端自动恢复
    isDefaultUninitialized: true,
    updatedAt: '1970-01-01T00:00:00.000Z'
  };
  saveState(initialState, { skipGistSync: true, preserveTimestamp: true });
  return initialState;
}

function saveState(state, options = {}) {
  ensureDataDir();
  if (!options.preserveTimestamp) {
    state.updatedAt = new Date().toISOString();
    state.isDefaultUninitialized = false;
  }
  const serialized = serializeState(state);
  try {
    fs.writeFileSync(STATE_FILE, serialized, 'utf-8');
  } catch (err) {
    console.error('Error writing local STATE_FILE:', err.message);
  }
  if (!options.skipGistSync) {
    syncStateToGist(serialized);
  }
}

let appState = loadState();

async function loadDatabaseFromGist() {
  if (!GITHUB_TOKEN) {
    console.log('⚠️ [Gist Sync] GITHUB_TOKEN not set. Running in local disk mode.');
    return;
  }

  if (!process.env.GIST_ID) {
    await autoDiscoverExistingGistId();
  }

  if (!process.env.GIST_ID) {
    console.log('⚠️ [Gist Sync] GIST_ID not set yet. A new secret Gist will be automatically created on first database write.');
    return;
  }

  console.log(`🌐 [Gist Sync] Synchronizing database with GitHub Gist ID: ${process.env.GIST_ID}...`);
  try {
    const res = await fetch(`https://api.github.com/gists/${process.env.GIST_ID}`, {
      headers: {
        'Authorization': `token ${GITHUB_TOKEN}`,
        'User-Agent': 'pregnancy-meal-planner'
      }
    });

    if (!res.ok) {
      throw new Error(`GitHub API returned status: ${res.status}`);
    }

    const gistData = await res.json();
    const files = gistData.files || {};

    if (files[GIST_FILENAME] && files[GIST_FILENAME].content) {
      const raw = JSON.parse(files[GIST_FILENAME].content);
      appState = parseRawStateObject(raw);
      saveState(appState, { skipGistSync: true, preserveTimestamp: true });
      console.log('✅ [Gist Sync] Successfully loaded and synced plannerState.json from GitHub Gist!');
    }
  } catch (err) {
    console.error('❌ [Gist Sync] Error fetching from Gist. Running with local cache:', err.message);
  }
}

function getAllDishes(includeBlacklisted = false) {
  const editedMap = appState.editedDishesMap || {};
  const blacklist = appState.blacklist || {};
  const ingredientBlacklist = appState.ingredientBlacklist || {};
  const merged = [...seedDishes, ...(appState.customDishes || [])].map(d => {
    const edited = editedMap[d.id] ? { ...d, ...editedMap[d.id], id: d.id } : d;
    const matchedBlacklistedIngredients = getMatchingBlacklistedIngredients(edited, ingredientBlacklist);
    const isDirectBlacklisted = Boolean(blacklist[d.id]);
    const isIngredientBlacklisted = matchedBlacklistedIngredients.length > 0;
    return {
      ...edited,
      blacklisted: isDirectBlacklisted || isIngredientBlacklisted,
      directBlacklisted: isDirectBlacklisted,
      blacklistedByIngredient: isIngredientBlacklisted,
      matchedBlacklistedIngredients,
      blacklistInfo: blacklist[d.id] || null
    };
  });
  return includeBlacklisted ? merged : merged.filter(d => !d.blacklisted);
}

function replaceAnyBlacklistedDishesInPlan(explicitBlockedDishId = null) {
  const activePool = getAllDishes(false);
  const allMap = new Map(getAllDishes(true).map(d => [d.id, d]));
  const locks = appState.lockedSlots || {};
  (appState.plan.days || []).forEach(day => {
    ['meat', 'semi', 'veg', 'soup'].forEach(slotKey => {
      const lockKey = `${day.dayKey}:${slotKey}`;
      const currentId = day.meals?.[slotKey];
      // 若该槽位已被用户锁定，且并非用户刚刚主动拉黑的这道菜本身，则严格保护锁定菜品不被替换
      if (locks[lockKey] && currentId !== explicitBlockedDishId) {
        return;
      }
      const currentDish = allMap.get(currentId);
      if (currentDish?.blacklisted) {
        const replacement =
          activePool.find(d => resolveDishSlotType(d) === slotKey && !d.blacklisted) ||
          activePool[0];
        if (replacement) {
          day.meals[slotKey] = replacement.id;
        }
      }
    });
  });
}

function buildFullStatePayload() {
  const allDishesForHydration = getAllDishes(true);
  const hydratedPlan = hydrateWeeklyPlan(
    appState.plan,
    allDishesForHydration,
    appState.lockedSlots
  );
  appState.plan = hydratedPlan;
  const shoppingList = buildShoppingList(hydratedPlan, appState.checkedItems);

  return {
    updatedAt: appState.updatedAt,
    isDefaultUninitialized: Boolean(appState.isDefaultUninitialized),
    plan: hydratedPlan,
    shoppingList,
    customDishes: appState.customDishes || [],
    editedDishesMap: appState.editedDishesMap || {},
    blacklistMap: appState.blacklist || {},
    ingredientBlacklist: appState.ingredientBlacklist || {},
    fridgeInventory: appState.fridgeInventory || [],
    lockedSlots: appState.lockedSlots || {},
    checkedItems: appState.checkedItems || {},
    meta: {
      daysOfWeek: DAYS_OF_WEEK,
      mealTypes: MEAL_TYPES,
      targets: NUTRITION_TARGETS
    }
  };
}

// ==========================================
// API Routes
// ==========================================

// 1. 健康检查
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'pregnancy-meal-planner-backend',
    totalDishes: getAllDishes().length,
    gistSyncEnabled: Boolean(GITHUB_TOKEN),
    gistConfigured: Boolean(process.env.GIST_ID),
    updatedAt: appState.updatedAt,
    port: PORT
  });
});

// 1.5 全量云端状态同步接口（供家庭多部手机/电脑实时拉取完整一致的菜单、采购勾选、锁菜、私房菜、冰箱库存与黑名单）
app.get('/api/state', (req, res) => {
  res.json(buildFullStatePayload());
});

// 1.6 多端双向合并与强制推送同步接口（将某台电脑/手机本地已有的自定义菜品、编辑覆写、黑名单、锁菜与排菜计划完整同步到云端服务器）
app.post('/api/state/sync', (req, res) => {
  const {
    customDishes,
    editedDishesMap,
    blacklistMap,
    ingredientBlacklist,
    fridgeInventory,
    lockedSlots,
    checkedItems,
    planDays,
    forceRestorePlan
  } = req.body || {};

  const wasUninitialized = Boolean(appState.isDefaultUninitialized);
  let changed = false;

  // 1. 合并自定义私房菜（按 id 去重并支持更新已修改的自定义菜）
  if (Array.isArray(customDishes) && customDishes.length > 0) {
    const mapById = new Map((appState.customDishes || []).map(d => [d.id, d]));
    customDishes.forEach(d => {
      if (d && d.id && d.name) {
        mapById.set(d.id, { ...(mapById.get(d.id) || {}), ...d });
        changed = true;
      }
    });
    appState.customDishes = Array.from(mapById.values());
  }

  // 2. 合并编辑过的菜品覆写
  if (editedDishesMap && typeof editedDishesMap === 'object' && Object.keys(editedDishesMap).length > 0) {
    appState.editedDishesMap = {
      ...(appState.editedDishesMap || {}),
      ...editedDishesMap
    };
    changed = true;
  }

  // 3. 合并菜品黑名单
  if (blacklistMap && typeof blacklistMap === 'object' && Object.keys(blacklistMap).length > 0) {
    appState.blacklist = {
      ...(appState.blacklist || {}),
      ...blacklistMap
    };
    changed = true;
  }

  // 4. 合并食材黑名单
  if (ingredientBlacklist && typeof ingredientBlacklist === 'object' && Object.keys(ingredientBlacklist).length > 0) {
    appState.ingredientBlacklist = {
      ...(appState.ingredientBlacklist || {}),
      ...ingredientBlacklist
    };
    changed = true;
  }

  // 5. 合并冰箱库存
  if (Array.isArray(fridgeInventory) && fridgeInventory.length > 0 && (!appState.fridgeInventory || appState.fridgeInventory.length === 0)) {
    appState.fridgeInventory = fridgeInventory;
    changed = true;
  }

  // 6. 合并锁菜状态（保留所有已锁槽位及其绑定的 dishId）
  if (lockedSlots && typeof lockedSlots === 'object' && Object.keys(lockedSlots).length > 0) {
    appState.lockedSlots = {
      ...(appState.lockedSlots || {}),
      ...lockedSlots
    };
    changed = true;
  }

  // 7. 合并采购勾选
  if (checkedItems && typeof checkedItems === 'object' && Object.keys(checkedItems).length > 0) {
    appState.checkedItems = {
      ...(appState.checkedItems || {}),
      ...checkedItems
    };
    changed = true;
  }

  // 8. 合并排菜计划：若服务端刚冷启动 (wasUninitialized) 或客户端显式要求恢复 (forceRestorePlan)，完整采用客户端排菜；否则将客户端锁定的菜与 extra_* 加菜合并进服务端计划
  if (Array.isArray(planDays) && planDays.length > 0) {
    if (wasUninitialized || forceRestorePlan) {
      appState.plan = hydrateWeeklyPlan(
        { days: planDays },
        getAllDishes(true),
        appState.lockedSlots
      );
      changed = true;
    } else if (appState.plan && Array.isArray(appState.plan.days)) {
      planDays.forEach((clientDay, idx) => {
        const srvDay =
          appState.plan.days.find(d => d.dayKey === clientDay.dayKey) ||
          appState.plan.days[idx];
        if (!srvDay || !clientDay?.meals) return;
        Object.keys(clientDay.meals).forEach(slotKey => {
          const lockKey = `${srvDay.dayKey}:${slotKey}`;
          const isExtra = slotKey.startsWith('extra_');
          const isLocked = Boolean(appState.lockedSlots?.[lockKey]);
          if ((isLocked || isExtra) && clientDay.meals[slotKey]) {
            srvDay.meals[slotKey] = clientDay.meals[slotKey];
            changed = true;
          }
        });
      });
    }
  }

  if (changed) {
    replaceAnyBlacklistedDishesInPlan();
    appState.plan = hydrateWeeklyPlan(
      appState.plan,
      getAllDishes(true),
      appState.lockedSlots
    );
    saveState(appState);
  }

  res.json(buildFullStatePayload());
});

// 2. 获取全部 28+ 道私房菜谱库（支持按槽位类型 slotType/mealType、分类 category、关键词、山姆/盒马筛选，以及返回黑名单列表）
app.get('/api/dishes', (req, res) => {
  const { mealType, slotType, category, keyword, tag, store, includeBlacklisted } = req.query;
  let list = getAllDishes(includeBlacklisted === 'true');

  const filterSlot = slotType || mealType;
  if (filterSlot && filterSlot !== 'all') {
    list = list.filter(d => resolveDishSlotType(d) === filterSlot || (d.mealType || []).includes(filterSlot));
  }
  if (category && category !== 'all') {
    list = list.filter(d => d.category === category || (d.groupBadge || '').includes(category));
  }
  if (tag) {
    list = list.filter(d =>
      (d.tags || []).includes(tag) ||
      (d.nutritionBadges || []).some(b => b.includes(tag)) ||
      (d.category || '').includes(tag)
    );
  }
  if (store) {
    list = list.filter(d => (d.ingredients || []).some(i => i.store === store));
  }
  if (keyword) {
    const kw = keyword.trim().toLowerCase();
    list = list.filter(d =>
      d.name.toLowerCase().includes(kw) ||
      (d.category || '').toLowerCase().includes(kw) ||
      (d.tags || []).some(t => t.toLowerCase().includes(kw)) ||
      (d.nutritionBadges || []).some(b => b.toLowerCase().includes(kw)) ||
      (d.ingredients || []).some(i => i.name.toLowerCase().includes(kw))
    );
  }

  const allWithBlacklist = getAllDishes(true);
  const blacklistedDishes = allWithBlacklist.filter(d => d.blacklisted);

  res.json({
    total: list.length,
    dishes: list,
    customDishes: appState.customDishes || [],
    editedDishesMap: appState.editedDishesMap || {},
    blacklistedDishes,
    blacklistMap: appState.blacklist || {},
    ingredientBlacklist: appState.ingredientBlacklist || {}
  });
});

// 编辑更新任意菜品（支持修改原有28道菜或任意已添加的新私房菜，若服务端尚未收录该自定义菜则自动收录更新）
app.put('/api/dishes/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body || {};

  if (!appState.editedDishesMap) appState.editedDishesMap = {};
  appState.editedDishesMap[id] = {
    ...(appState.editedDishesMap[id] || {}),
    ...updates,
    id
  };

  // 如果也是自定义菜品（或以 dish-custom- 开头），同步更新或自动收录进 customDishes
  const customIdx = (appState.customDishes || []).findIndex(d => d.id === id);
  if (customIdx >= 0) {
    appState.customDishes[customIdx] = {
      ...appState.customDishes[customIdx],
      ...updates,
      id
    };
  } else if (String(id).startsWith('dish-custom-') && updates.name) {
    appState.customDishes.push({
      id,
      slotType: updates.slotType || 'meat',
      mealType: [updates.slotType || 'meat', 'lunch', 'dinner'],
      category: updates.category || '补铁核心主荤',
      groupBadge: `✨ ${updates.category || '私房定制'}`,
      nutritionBadges: updates.nutritionBadges || ['🩸 高能补铁', '🦴 高钙好吸收'],
      tags: ['家庭私房', '2人中晚两顿'],
      ironMg: Number(updates.ironMg) || 5.0,
      calciumMg: Number(updates.calciumMg) || 200,
      calories: 340,
      prepTimeMinutes: Number(updates.prepTimeMinutes) || 25,
      ...updates
    });
  }

  appState.plan = hydrateWeeklyPlan(
    appState.plan,
    getAllDishes(true),
    appState.lockedSlots
  );
  saveState(appState);

  const updatedDish = getAllDishes(true).find(d => d.id === id) || {
    ...updates,
    id
  };
  res.json({
    message: `已保存对「${updatedDish.name}」的修改`,
    updatedAt: appState.updatedAt,
    dish: updatedDish,
    editedDishesMap: appState.editedDishesMap,
    customDishes: appState.customDishes,
    plan: appState.plan
  });
});

// 将菜品移入黑名单（如：老婆/丈母娘不喜欢、阿姨做得不好吃，并支持同时拒绝指定食材）或从黑名单恢复
app.post('/api/dishes/blacklist', (req, res) => {
  const {
    dishId,
    reason = '老婆/丈母娘筛选不喜欢',
    blacklisted = true,
    rejectedIngredients = []
  } = req.body || {};
  if (!dishId) {
    return res.status(400).json({ error: '请提供 dishId' });
  }

  if (!appState.blacklist) appState.blacklist = {};
  if (!appState.ingredientBlacklist) appState.ingredientBlacklist = {};
  const allWithBlacklist = getAllDishes(true);
  const dishObj = allWithBlacklist.find(d => d.id === dishId);

  if (blacklisted) {
    appState.blacklist[dishId] = {
      dishId,
      dishName: dishObj?.name || dishId,
      reason,
      rejectedIngredients: Array.isArray(rejectedIngredients) ? rejectedIngredients : [],
      blacklistedAt: new Date().toISOString()
    };

    if (Array.isArray(rejectedIngredients)) {
      rejectedIngredients.forEach(ingName => {
        const cleanIng = String(ingName || '').trim();
        if (cleanIng) {
          appState.ingredientBlacklist[cleanIng] = {
            name: cleanIng,
            reason: `${reason}（来自拒绝菜品：${dishObj?.name || dishId}）`,
            sourceDishId: dishId,
            sourceDishName: dishObj?.name || '',
            blacklistedAt: new Date().toISOString()
          };
        }
      });
    }

    replaceAnyBlacklistedDishesInPlan(dishId);
  } else {
    delete appState.blacklist[dishId];
  }

  appState.plan = hydrateWeeklyPlan(appState.plan, getAllDishes(true));
  saveState(appState);

  res.json({
    message: blacklisted
      ? `已将「${dishObj?.name || dishId}」加入黑名单（原因：${reason}），后续排菜将不再出现`
      : `已将「${dishObj?.name || dishId}」从黑名单恢复至可用菜库`,
    updatedAt: appState.updatedAt,
    blacklistMap: appState.blacklist,
    ingredientBlacklist: appState.ingredientBlacklist,
    blacklistedDishes: getAllDishes(true).filter(d => d.blacklisted),
    plan: appState.plan
  });
});

// 新增/恢复「食材级黑名单」（拒绝某种食材后，所有含该食材的菜品均不再推荐）
app.post('/api/ingredients/blacklist', (req, res) => {
  const {
    ingredientName,
    ingredientNames,
    reason = '孕期忌口/家人不爱吃该食材',
    sourceDishName = '',
    blacklisted = true
  } = req.body || {};

  if (!appState.ingredientBlacklist) appState.ingredientBlacklist = {};

  const namesList = Array.isArray(ingredientNames)
    ? ingredientNames
    : ingredientName
    ? [ingredientName]
    : [];

  if (namesList.length === 0) {
    return res.status(400).json({ error: '请提供要拉黑或恢复的食材名称' });
  }

  namesList.forEach(rawName => {
    const cleanName = String(rawName || '').trim();
    if (!cleanName) return;
    if (blacklisted) {
      appState.ingredientBlacklist[cleanName] = {
        name: cleanName,
        reason,
        sourceDishName,
        blacklistedAt: new Date().toISOString()
      };
    } else {
      delete appState.ingredientBlacklist[cleanName];
    }
  });

  if (blacklisted) {
    replaceAnyBlacklistedDishesInPlan();
  }

  appState.plan = hydrateWeeklyPlan(appState.plan, getAllDishes(true));
  saveState(appState);

  res.json({
    message: blacklisted
      ? `已将食材「${namesList.join('、')}」加入黑名单，含该食材的菜品已不再推荐`
      : `已将食材「${namesList.join('、')}」从黑名单移除`,
    updatedAt: appState.updatedAt,
    ingredientBlacklist: appState.ingredientBlacklist,
    blacklistMap: appState.blacklist,
    blacklistedDishes: getAllDishes(true).filter(d => d.blacklisted),
    plan: appState.plan
  });
});

// 冰箱库存同步接口（支持读取与全量更新冰箱库存列表）
app.get('/api/fridge', (req, res) => {
  res.json({
    updatedAt: appState.updatedAt,
    fridgeInventory: appState.fridgeInventory || []
  });
});

app.post('/api/fridge', (req, res) => {
  const { fridgeInventory } = req.body || {};
  if (Array.isArray(fridgeInventory)) {
    appState.fridgeInventory = fridgeInventory;
    saveState(appState);
  }
  res.json({
    updatedAt: appState.updatedAt,
    fridgeInventory: appState.fridgeInventory || []
  });
});

// 新增自定义私房菜
app.post('/api/dishes', (req, res) => {
  const {
    name,
    slotType = 'meat',
    category,
    nutritionBadges,
    tags,
    ironMg,
    calciumMg,
    calories,
    prepTimeMinutes,
    twoMealGuide,
    ingredients,
    steps,
    nannyNote
  } = req.body || {};

  if (!name || !Array.isArray(ingredients) || ingredients.length === 0) {
    return res.status(400).json({ error: '请提供菜名和至少一项食材明细' });
  }

  const badgeMap = {
    meat: '🥩 补铁核心主荤',
    semi: '🦐 补钙水产/豆蛋',
    veg: '🥬 时令高钙素菜',
    soup: '🍲 滋补靓汤'
  };

  const newDish = {
    id: req.body?.id || `dish-custom-${Date.now()}`,
    name: name.trim(),
    slotType: ['meat', 'semi', 'veg', 'soup'].includes(slotType) ? slotType : 'meat',
    mealType: [slotType, 'lunch', 'dinner'],
    category: category || '补铁核心主荤',
    groupBadge: badgeMap[slotType] || '🥩 私房定制',
    nutritionBadges: Array.isArray(nutritionBadges) && nutritionBadges.length > 0
      ? nutritionBadges
      : ['🩸 高能补铁', '🦴 高钙好吸收'],
    tags: Array.isArray(tags) && tags.length > 0 ? tags : ['家庭私房', '2人两顿'],
    ironMg: Number(ironMg) || 4.5,
    calciumMg: Number(calciumMg) || 180,
    calories: Number(calories) || 320,
    prepTimeMinutes: Number(prepTimeMinutes) || 25,
    chefUrl: req.body?.chefUrl || '',
    twoMealGuide: twoMealGuide || '按孕妇+妈妈2人中晚两顿份量备菜烹制。',
    ingredients: ingredients.map(ing => ({
      name: ing.name,
      amount: Number(ing.amount) || 200,
      unit: ing.unit || 'g',
      category: ing.category || '鲜蔬豆品',
      store: ing.store || '盒马'
    })),
    steps: steps || '按家常低盐少油100%全熟做法烹制。',
    nannyNote: nannyNote || '孕妇食用请确保食材新鲜、彻底熟透、控糖少盐。'
  };

  const existingIdx = (appState.customDishes || []).findIndex(d => d.id === newDish.id);
  if (existingIdx >= 0) {
    appState.customDishes[existingIdx] = newDish;
  } else {
    appState.customDishes.push(newDish);
  }
  saveState(appState);

  res.status(201).json({
    message: '新增私房菜成功',
    updatedAt: appState.updatedAt,
    dish: newDish,
    customDishes: appState.customDishes,
    totalDishes: getAllDishes().length
  });
});

// 2.8 实时联网搜索菜谱与精准食材配料拆解接口（并发检索下厨房/全网菜谱 + 百道名菜标准原料库，映射山姆与盒马）
app.post('/api/dishes/search-recipe', async (req, res) => {
  const { dishName, slotType } = req.body || {};
  if (!dishName || !String(dishName).trim()) {
    return res.status(400).json({ error: '请提供菜品名称' });
  }
  try {
    const recipeData = await searchAndBuildAuthenticRecipe(String(dishName).trim(), slotType);
    if (!recipeData) {
      return res.status(404).json({ error: '未能解析该菜品信息' });
    }
    res.json(recipeData);
  } catch (err) {
    res.status(500).json({ error: err.message || '联网检索菜谱失败' });
  }
});

// 3. 获取当前周食谱 + 反推采购清单
const handleGetPlan = (req, res) => {
  res.json(buildFullStatePayload());
};

app.get('/api/plan', handleGetPlan);
app.get('/api/weekly-plan', handleGetPlan);

// 4. 一键智能重新排菜 / 一键重置双周计划
const handleGeneratePlan = (req, res) => {
  const {
    weekTitle,
    resetChecked = false,
    resetAll = false,
    lockedSlots = {},
    lockedSlotsMap,
    days
  } = req.body || {};
  const allDishes = getAllDishes(false);

  if (resetAll) {
    appState.lockedSlots = {};
    appState.checkedItems = {};
  } else if (lockedSlotsMap && typeof lockedSlotsMap === 'object') {
    appState.lockedSlots = lockedSlotsMap;
  }

  let newRawPlan;
  if (Array.isArray(days) && days.length > 0) {
    newRawPlan = {
      generatedAt: new Date().toISOString(),
      weekTitle:
        weekTitle ||
        appState.plan?.weekTitle ||
        '江浙沪孕期 · 两周10日循环「一荤一半荤一素一汤」黄金食谱',
      days
    };
  } else {
    newRawPlan = generateSmartWeeklyPlan(allDishes, {
      weekTitle,
      lockedSlots: resetAll ? {} : lockedSlots
    });
  }

  const hydratedPlan = hydrateWeeklyPlan(newRawPlan, getAllDishes(true));

  appState.plan = hydratedPlan;
  if (resetChecked || resetAll) {
    appState.checkedItems = {};
  }
  saveState(appState);

  const shoppingList = buildShoppingList(hydratedPlan, appState.checkedItems);
  res.json({
    message: resetAll
      ? '已为您一键重置并开启全新两周循环食谱计划'
      : '已为您智能重排两周「一荤·一半荤·一素·一汤」黄金食谱',
    updatedAt: appState.updatedAt,
    plan: hydratedPlan,
    lockedSlots: appState.lockedSlots || {},
    checkedItems: appState.checkedItems || {},
    shoppingList
  });
};

app.post('/api/plan/generate', handleGeneratePlan);
app.post('/api/weekly-plan/generate', handleGeneratePlan);

// 4.5 同步锁菜槽位状态（支持家人多端同步查看哪些菜已被锁定，同时把锁定的具体菜品写入对应日期槽位）
app.post('/api/plan/locks', (req, res) => {
  const { lockedSlots, planDays } = req.body || {};
  if (lockedSlots && typeof lockedSlots === 'object') {
    appState.lockedSlots = lockedSlots;
    if (Array.isArray(planDays) && planDays.length > 0) {
      appState.plan = hydrateWeeklyPlan(
        { days: planDays },
        getAllDishes(true),
        appState.lockedSlots
      );
    } else {
      appState.plan = hydrateWeeklyPlan(
        appState.plan,
        getAllDishes(true),
        appState.lockedSlots
      );
    }
    saveState(appState);
  }
  res.json({
    updatedAt: appState.updatedAt,
    lockedSlots: appState.lockedSlots || {},
    plan: appState.plan
  });
});

// 5. 单菜“换一换”、单侧左滑删除菜品 (deleteSlot: true)、或当日「+ 增加新菜品」 (extra_*)
const handleSwapDish = (req, res) => {
  const { dayIndex, dayKey, mealKey, targetDishId, targetDish, deleteSlot } = req.body || {};
  if (targetDish && targetDish.id && targetDish.name) {
    const exists = getAllDishes(true).some(d => d.id === targetDish.id);
    if (!exists) {
      appState.customDishes.push(targetDish);
    }
  }

  const allDishes = getAllDishes(false);
  const allDishesForLookup = getAllDishes(true);

  let resolvedDayIndex = typeof dayIndex === 'number' ? dayIndex : -1;
  if (resolvedDayIndex < 0 && dayKey) {
    resolvedDayIndex = DAYS_OF_WEEK.findIndex(
      d => d.key === dayKey || d.label === dayKey || d.short === dayKey
    );
  }

  if (resolvedDayIndex < 0 || resolvedDayIndex >= DAYS_OF_WEEK.length) {
    return res.status(400).json({ error: '无效的日期索引' });
  }
  const isValidSlot =
    ['meat', 'semi', 'veg', 'soup'].includes(mealKey) ||
    String(mealKey || '').startsWith('extra_');
  if (!isValidSlot) {
    return res.status(400).json({ error: '无效的菜品槽位类型' });
  }

  const targetDay = appState.plan.days[resolvedDayIndex];
  if (!targetDay.meals) targetDay.meals = {};
  const currentDishId = targetDay.meals[mealKey];

  // 处理左滑删除该槽位菜品
  if (deleteSlot) {
    if (String(mealKey).startsWith('extra_')) {
      delete targetDay.meals[mealKey];
    } else {
      targetDay.meals[mealKey] = '__deleted__';
    }
    const lockKey = `${targetDay.dayKey}:${mealKey}`;
    if (appState.lockedSlots && appState.lockedSlots[lockKey]) {
      delete appState.lockedSlots[lockKey];
    }
    appState.plan = hydrateWeeklyPlan(appState.plan, getAllDishes(true));
    saveState(appState);
    const shoppingList = buildShoppingList(appState.plan, appState.checkedItems);
    return res.json({
      message: `已从${targetDay.dayLabel}删除该道菜品`,
      updatedAt: appState.updatedAt,
      lockedSlots: appState.lockedSlots || {},
      plan: appState.plan,
      shoppingList
    });
  }

  let chosenDish = null;

  if (targetDishId) {
    chosenDish = allDishesForLookup.find(d => d.id === targetDishId);
    if (!chosenDish) {
      return res.status(404).json({ error: `未找到指定的菜品 ID: ${targetDishId}` });
    }
  } else {
    const slotBaseType = ['meat', 'semi', 'veg', 'soup'].includes(mealKey) ? mealKey : 'meat';
    const dayCurrentIds = new Set(Object.values(targetDay.meals));
    const weekUsageCount = new Map();
    appState.plan.days.forEach(d => {
      Object.values(d.meals || {}).forEach(id => {
        if (id && id !== '__deleted__') {
          weekUsageCount.set(id, (weekUsageCount.get(id) || 0) + 1);
        }
      });
    });

    const liverAlreadyInWeek =
      Array.from(weekUsageCount.keys()).includes('dish-04') && currentDishId !== 'dish-04';

    let candidates = allDishes.filter(d =>
      resolveDishSlotType(d) === slotBaseType &&
      d.id !== currentDishId &&
      !dayCurrentIds.has(d.id) &&
      !(d.id === 'dish-04' && liverAlreadyInWeek)
    );

    if (candidates.length === 0) {
      candidates = allDishes.filter(d => resolveDishSlotType(d) === slotBaseType && d.id !== currentDishId);
    }

    const minCount = Math.min(...candidates.map(c => weekUsageCount.get(c.id) || 0));
    const leastUsedCandidates = candidates.filter(c => (weekUsageCount.get(c.id) || 0) <= minCount);
    chosenDish =
      leastUsedCandidates[Math.floor(Math.random() * leastUsedCandidates.length)] ||
      candidates[0] ||
      allDishes[0];
  }

  targetDay.meals[mealKey] = chosenDish.id;
  appState.plan = hydrateWeeklyPlan(appState.plan, getAllDishes(true));
  saveState(appState);

  const shoppingList = buildShoppingList(appState.plan, appState.checkedItems);
  const slotInfo = MEAL_TYPES.find(m => m.key === mealKey);

  res.json({
    message: `已将${targetDay.dayLabel}【${slotInfo?.shortLabel || '加菜'}】更新为「${chosenDish.name}」`,
    updatedAt: appState.updatedAt,
    swapped: {
      dayIndex: resolvedDayIndex,
      dayLabel: targetDay.dayLabel,
      mealKey,
      previousDishId: currentDishId,
      newDish: chosenDish
    },
    plan: appState.plan,
    shoppingList
  });
};

app.post('/api/plan/swap', handleSwapDish);
app.post('/api/weekly-plan/swap', handleSwapDish);
app.put('/api/plan/slot', handleSwapDish);

// 6. 获取反推采购清单（山姆 + 盒马）
app.get('/api/shopping-list', (req, res) => {
  const allDishes = getAllDishes(true);
  const hydratedPlan = hydrateWeeklyPlan(appState.plan, allDishes);
  const shoppingList = buildShoppingList(hydratedPlan, appState.checkedItems);
  res.json(shoppingList);
});

// 勾选/取消勾选采购项
app.post('/api/shopping-list/toggle', (req, res) => {
  const { itemId, checked, clearAll } = req.body || {};

  if (clearAll) {
    appState.checkedItems = {};
  } else if (itemId) {
    const nextVal = typeof checked === 'boolean' ? checked : !appState.checkedItems[itemId];
    if (nextVal) {
      appState.checkedItems[itemId] = true;
    } else {
      delete appState.checkedItems[itemId];
    }
  } else {
    return res.status(400).json({ error: '请提供 itemId 或 clearAll 参数' });
  }

  saveState(appState);
  const hydratedPlan = hydrateWeeklyPlan(appState.plan, getAllDishes(true));
  const shoppingList = buildShoppingList(hydratedPlan, appState.checkedItems);
  res.json({
    ...shoppingList,
    updatedAt: appState.updatedAt,
    checkedItems: appState.checkedItems
  });
});

// ==========================================
// 生产环境静态资源托管 (Frontend Dist)
// ==========================================
const frontendDistPath = path.join(__dirname, '../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

loadDatabaseFromGist().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`🤰 江浙沪孕期营养周食谱与采购统筹服务已启动`);
    console.log(`📍 监听地址: http://0.0.0.0:${PORT}`);
    console.log(`🍲 私房菜库: 已加载 ${getAllDishes().length} 道精选菜谱（每日一荤·一半荤·一素·一汤）`);
    console.log(`💾 本地缓存: ${STATE_FILE}`);
    console.log(`☁️ 云端同步: ${GITHUB_TOKEN ? (process.env.GIST_ID ? `已连接 GitHub Gist (${process.env.GIST_ID})` : '已开启 GitHub Token (首次写入自动创建 Gist)') : '本地模式 (未配置 GITHUB_TOKEN)'}`);
    console.log(`====================================================`);
  });
});
