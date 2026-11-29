import React, { useState, useMemo } from 'react';
import {
  Refrigerator,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Flame,
  Droplets,
  Clock,
  ShoppingBag,
  ChefHat,
  Search,
  PackageCheck,
  CalendarClock,
  Wand2
} from 'lucide-react';

const PRESET_CATEGORY_INGREDIENTS = [
  {
    category: '🥩 肉禽硬货',
    store: '山姆',
    defaultUnit: 'g',
    defaultAmount: 350,
    items: [
      '澳洲谷饲牛腩块',
      '澳洲牛里脊（牛柳）',
      '黑猪五花/前腿肉',
      '黑猪精修肋排',
      '精选去脂牛尾段',
      '谷饲肥牛卷',
      '散养乌鸡半只',
      '有机鲜鸡蛋'
    ]
  },
  {
    category: '🦐 水产河鲜',
    store: '盒马',
    defaultUnit: 'g',
    defaultAmount: 250,
    items: [
      '手剥太湖河虾仁',
      '冰鲜大黄鱼',
      '鲜活基围虾',
      '鲜活小鲍鱼',
      '千岛湖胖头鱼头',
      '冰鲜挪威三文鱼',
      '鲜活鲈鱼'
    ]
  },
  {
    category: '🥬 鲜蔬豆品',
    store: '盒马',
    defaultUnit: 'g',
    defaultAmount: 300,
    items: [
      '沙瓤粉番茄',
      '黄心土豆',
      '温县铁棍山药',
      '鸡毛菜/上海青',
      '手工鲜百叶结',
      '有机嫩豆腐',
      '五香素鸡/香干',
      '鲜嫩春笋',
      '水果胡萝卜',
      '冬瓜',
      '枸杞叶',
      '杭椒/彩椒'
    ]
  },
  {
    category: '🍄 菌菇干货与常备',
    store: '山姆',
    defaultUnit: 'g',
    defaultAmount: 120,
    items: [
      '迁西去壳板栗仁',
      '东北黑木耳',
      '白口蘑',
      '姬松茸/虫草花',
      '鲜牛奶',
      '有机黄豆'
    ]
  }
];

const SLOT_META = {
  meat: {
    shortLabel: '🥩 一荤',
    fullLabel: '🥩 一荤（补铁主荤）',
    badgeClass: 'bg-[#FFF0EC] text-[#C84332] border-[#F8C8C0]',
    btnClass: 'from-[#F26444] to-[#EC4899]'
  },
  semi: {
    shortLabel: '🦐 一半荤',
    fullLabel: '🦐 一半荤（水产豆蛋/开胃）',
    badgeClass: 'bg-[#ECF6FF] text-[#1E6FB8] border-[#BCE0FD]',
    btnClass: 'from-[#2F88FF] to-[#14B8A6]'
  },
  veg: {
    shortLabel: '🥬 一素',
    fullLabel: '🥬 一素（时令高钙素菜）',
    badgeClass: 'bg-[#EAFAF1] text-[#1D8348] border-[#B7EBC6]',
    btnClass: 'from-[#2ECC71] to-[#84CC16]'
  },
  soup: {
    shortLabel: '🍲 一汤',
    fullLabel: '🍲 一汤（滋补靓汤）',
    badgeClass: 'bg-[#FFF8E7] text-[#B96810] border-[#F9DCA6]',
    btnClass: 'from-[#F5B041] to-[#F97316]'
  }
};

/**
 * 提取食材核心关键词用于智能匹配（如 "山姆澳洲谷饲牛腩块" -> "牛腩"，"沙瓤粉番茄（去皮）" -> "番茄"）
 */
function extractCoreKeywords(rawName = '') {
  const cleaned = String(rawName)
    .replace(/（.*?）|\(.*?\)/g, '')
    .replace(/^(山姆|盒马)(Member's Mark|散养|精选|澳洲谷饲|澳洲|有机|手工|日日鲜|鲜活|冰鲜|手剥|温县|迁西去壳|去皮|去脂)?/g, '')
    .trim();

  const keywords = new Set([cleaned]);
  const commonTokens = [
    '牛腩', '牛柳', '牛里脊', '牛尾', '肥牛', '牛肉',
    '黑猪肉', '五花肉', '前腿肉', '猪肉', '排骨', '肋排', '猪肝',
    '乌鸡', '鸡肉', '鸡蛋', '虾仁', '河虾', '基围虾', '虾',
    '大黄鱼', '黄鱼', '鱼头', '三文鱼', '鲈鱼', '鲍鱼',
    '百叶', '豆腐', '香干', '素鸡', '黄豆',
    '番茄', '土豆', '山药', '板栗', '甘栗', '胡萝卜', '春笋', '冬瓜',
    '鸡毛菜', '上海青', '枸杞叶', '杭椒', '彩椒', '口蘑', '木耳', '虫草花', '牛奶'
  ];
  commonTokens.forEach((tk) => {
    if (cleaned.includes(tk) || rawName.includes(tk)) {
      keywords.add(tk);
    }
  });
  return Array.from(keywords).filter((k) => k && k.length >= 1);
}

export default function FridgeInventoryMode({
  fridgeInventory = [],
  onUpdateFridgeInventory,
  activeAvailableDishes = [],
  weekdayDays = [],
  shoppingData,
  checkedItemsMap = {},
  timePointer, // { todayLabel, tomorrowLabel, targetNextWeekdayKey, targetNextWeekdayLabel }
  onSwapDishToDay, // ({ dayIndex, dayKey, dayLabel, mealKey, targetDishId })
  onCreateAndAssignDishToDay, // ({ dayIndex, dayKey, dayLabel, mealKey, dishPayload })
  onOpenDetail,
  onToast
}) {
  // 目标替换日（默认自动指向实时指针的「下一日/明天」对应工作日）
  const [selectedTargetDayKey, setSelectedTargetDayKey] = useState(
    timePointer?.targetNextWeekdayKey || 'tue'
  );
  const [activeCategoryTab, setActiveCategoryTab] = useState(PRESET_CATEGORY_INGREDIENTS[0].category);
  const [slotFilter, setSlotFilter] = useState('all');

  // 手动输入库存表单状态
  const [customIngName, setCustomIngName] = useState('');
  const [customIngCategory, setCustomIngCategory] = useState('🥩 肉禽硬货');
  const [customIngAmount, setCustomIngAmount] = useState('300');
  const [customIngUnit, setCustomIngUnit] = useState('g');
  const [customIngStore, setCustomIngStore] = useState('山姆');

  // 使用冰箱库存一键定制新菜状态
  const [customDishSlot, setCustomDishSlot] = useState('meat');
  const [customDishName, setCustomDishName] = useState('');
  const [consumeAfterReplace, setConsumeAfterReplace] = useState(false);

  const targetDayObj = useMemo(() => {
    return (
      weekdayDays.find((d) => d.dayKey === selectedTargetDayKey) ||
      weekdayDays[0] || {
        dayIndex: 0,
        dayKey: 'mon',
        dayLabel: '周一',
        mealsDetailed: {}
      }
    );
  }, [weekdayDays, selectedTargetDayKey]);

  // 添加食材到冰箱库存（如果已存在同名食材则累加克重）
  const handleAddIngredient = ({ name, category, amount = 300, unit = 'g', store = '盒马' }) => {
    const cleanName = String(name || '').trim();
    if (!cleanName) return;

    const existingIdx = fridgeInventory.findIndex(
      (item) => item.name.toLowerCase() === cleanName.toLowerCase()
    );

    let nextList;
    if (existingIdx >= 0) {
      nextList = fridgeInventory.map((item, idx) =>
        idx === existingIdx
          ? { ...item, amount: Number(item.amount || 0) + Number(amount || 200) }
          : item
      );
      onToast && onToast(`已累加冰箱库存「${cleanName}」(+${amount}${unit})`);
    } else {
      const newItem = {
        id: `fridge-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: cleanName,
        category: category || '🥬 鲜蔬豆品',
        amount: Number(amount) || 250,
        unit: unit || 'g',
        store: store || '盒马',
        addedAt: new Date().toISOString()
      };
      nextList = [newItem, ...fridgeInventory];
      onToast && onToast(`已将「${cleanName} (${amount}${unit})」放入冰箱库存`);
    }

    onUpdateFridgeInventory(nextList);
  };

  // 手动提交表单新增库存
  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!customIngName.trim()) return;
    handleAddIngredient({
      name: customIngName.trim(),
      category: customIngCategory,
      amount: Number(customIngAmount) || 250,
      unit: customIngUnit || 'g',
      store: customIngStore
    });
    setCustomIngName('');
  };

  // 从采购清单已勾选（已买）项一键同步到冰箱库存
  const handleImportFromCheckedShopping = () => {
    const allShopItems = [
      ...(shoppingData?.sam?.items || []),
      ...(shoppingData?.hema?.items || [])
    ];
    const checkedList = allShopItems.filter((it) => checkedItemsMap[it.id]);

    if (checkedList.length === 0) {
      onToast &&
        onToast('当前采购单还没有勾选「已买」食材，您可以先在下方按品类点选或直接输入', 'error');
      return;
    }

    const existingMap = new Map(fridgeInventory.map((i) => [i.name, { ...i }]));
    let addedCount = 0;

    checkedList.forEach((shopItem) => {
      const cleanName = shopItem.name.trim();
      if (!existingMap.has(cleanName)) {
        existingMap.set(cleanName, {
          id: `fridge-sync-${Date.now()}-${addedCount}`,
          name: cleanName,
          category:
            shopItem.store === '山姆' ? '🥩 肉禽硬货' : '🥬 鲜蔬豆品',
          amount: Number(shopItem.totalAmount) || 300,
          unit: shopItem.unit || 'g',
          store: shopItem.store || '盒马',
          addedAt: new Date().toISOString()
        });
        addedCount += 1;
      }
    });

    onUpdateFridgeInventory(Array.from(existingMap.values()));
    onToast && onToast(`已将采购单中 ${checkedList.length} 项已购食材同步至冰箱库存！`);
  };

  const handleRemoveFridgeItem = (id, name) => {
    const nextList = fridgeInventory.filter((item) => item.id !== id);
    onUpdateFridgeInventory(nextList);
    onToast && onToast(`已从冰箱移除「${name}」`);
  };

  const handleAdjustAmount = (id, delta) => {
    const nextList = fridgeInventory
      .map((item) => {
        if (item.id !== id) return item;
        const nextAmt = Math.max(0, Number(item.amount || 0) + delta);
        return nextAmt === 0 ? null : { ...item, amount: nextAmt };
      })
      .filter(Boolean);
    onUpdateFridgeInventory(nextList);
  };

  // 核心算法：根据当前冰箱库存匹配推荐可用菜品（已排除菜品黑名单与忌口食材黑名单）
  const recommendedDishes = useMemo(() => {
    if (fridgeInventory.length === 0) {
      // 库存为空时，展示按营养评分排序的精选菜作为参考
      return activeAvailableDishes
        .filter((d) => (slotFilter === 'all' ? true : d.slotType === slotFilter))
        .slice(0, 8)
        .map((dish) => ({
          dish,
          matchedFridgeItems: [],
          missingIngredients: dish.ingredients || [],
          matchScore: 0,
          matchRatio: 0
        }));
    }

    const fridgeKeywordsMap = fridgeInventory.map((fItem) => ({
      fridgeItem: fItem,
      keywords: extractCoreKeywords(fItem.name)
    }));

    const scored = activeAvailableDishes
      .filter((d) => (slotFilter === 'all' ? true : d.slotType === slotFilter))
      .map((dish) => {
        const matchedFridgeItems = [];
        const matchedFridgeIds = new Set();
        const missingIngredients = [];

        (dish.ingredients || []).forEach((dishIng) => {
          const dishIngKeywords = extractCoreKeywords(dishIng.name);
          const hit = fridgeKeywordsMap.find(({ fridgeItem, keywords }) => {
            const fNameLower = fridgeItem.name.toLowerCase();
            const dNameLower = dishIng.name.toLowerCase();
            if (fNameLower.includes(dNameLower) || dNameLower.includes(fNameLower)) return true;
            return keywords.some((kw) =>
              dishIngKeywords.some((dkw) => kw.includes(dkw) || dkw.includes(kw))
            );
          });

          if (hit) {
            if (!matchedFridgeIds.has(hit.fridgeItem.id)) {
              matchedFridgeIds.add(hit.fridgeItem.id);
              matchedFridgeItems.push(hit.fridgeItem);
            }
          } else if (dishIng.store !== '自备') {
            missingIngredients.push(dishIng);
          }
        });

        // 额外检查菜名本身是否直接包含冰箱食材关键词
        fridgeKeywordsMap.forEach(({ fridgeItem, keywords }) => {
          if (matchedFridgeIds.has(fridgeItem.id)) return;
          if (keywords.some((kw) => kw.length >= 2 && dish.name.includes(kw))) {
            matchedFridgeIds.add(fridgeItem.id);
            matchedFridgeItems.push(fridgeItem);
          }
        });

        const totalCoreIngs = Math.max(
          1,
          (dish.ingredients || []).filter((i) => i.store !== '自备').length
        );
        const matchRatio = Math.min(100, Math.round((matchedFridgeItems.length / totalCoreIngs) * 100));
        const matchScore = matchedFridgeItems.length * 100 + matchRatio + (dish.ironMg || 0);

        return {
          dish,
          matchedFridgeItems,
          missingIngredients,
          matchScore,
          matchRatio
        };
      })
      .filter((entry) => entry.matchedFridgeItems.length > 0);

    scored.sort((a, b) => b.matchScore - a.matchScore);
    return scored;
  }, [fridgeInventory, activeAvailableDishes, slotFilter]);

  // 一键将推荐菜品替换到下一日（或选定目标日）对应餐次槽位，并同步更新菜品附带信息与采购单
  const handleReplaceIntoTargetDay = async (entry) => {
    const { dish, matchedFridgeItems } = entry;
    const mealKey = dish.slotType || 'meat';

    await onSwapDishToDay({
      dayIndex: targetDayObj.dayIndex,
      dayKey: targetDayObj.dayKey,
      dayLabel: targetDayObj.dayLabel,
      mealKey,
      targetDishId: dish.id
    });

    if (consumeAfterReplace && matchedFridgeItems.length > 0) {
      const usedIds = new Set(matchedFridgeItems.map((i) => i.id));
      const remaining = fridgeInventory.filter((i) => !usedIds.has(i.id));
      onUpdateFridgeInventory(remaining);
    }

    onToast &&
      onToast(
        `已用冰箱库存推荐菜「${dish.name}」替换【${targetDayObj.dayLabel} · ${
          SLOT_META[mealKey]?.shortLabel || mealKey
        }】，铁钙营养与采购单已同步更新！`
      );
  };

  // 根据当前冰箱库存食材一键生成专属新菜并直接替换到明日对应餐次（完整附带营养/做法/采购/阿姨叮嘱信息）
  const handleCreateDishFromFridgeAndAssign = async (e) => {
    e.preventDefault();
    if (fridgeInventory.length === 0 && !customDishName.trim()) return;

    const topIngredients = fridgeInventory.slice(0, 3);
    const autoDishName =
      customDishName.trim() ||
      `鲜配${topIngredients.map((i) => extractCoreKeywords(i.name)[0] || i.name).join('烧')}`;

    const slotMeta = {
      meat: {
        category: '补铁核心主荤',
        badges: ['🩸 高能补铁', '🦴 高钙好吸收'],
        ironMg: 6.5,
        calciumMg: 185,
        prepTimeMinutes: 35
      },
      semi: {
        category: '补钙高蛋白水产/豆蛋',
        badges: ['🦴 高钙好吸收', '🦐 冰箱鲜料现做'],
        ironMg: 3.8,
        calciumMg: 310,
        prepTimeMinutes: 20
      },
      veg: {
        category: '江浙时令绿叶/高钙素菜',
        badges: ['🥬 鲜蔬清库存', '🦴 高钙好吸收'],
        ironMg: 2.6,
        calciumMg: 210,
        prepTimeMinutes: 12
      },
      soup: {
        category: '滋补靓汤',
        badges: ['🍲 温润滋补', '🦴 高钙好吸收'],
        ironMg: 3.2,
        calciumMg: 240,
        prepTimeMinutes: 45
      }
    }[customDishSlot];

    const builtIngredients =
      topIngredients.length > 0
        ? topIngredients.map((item) => ({
            name: item.name,
            amount: Number(item.amount) || 250,
            unit: item.unit || 'g',
            category: item.category.replace(/^[^\s]+\s*/, '') || '鲜蔬豆品',
            store: item.store === '山姆' ? '山姆' : '盒马'
          }))
        : [
            {
              name: autoDishName,
              amount: 300,
              unit: 'g',
              category: customDishSlot === 'meat' ? '肉禽硬货' : '鲜蔬豆品',
              store: customDishSlot === 'meat' ? '山姆' : '盒马'
            }
          ];

    await onCreateAndAssignDishToDay({
      dayIndex: targetDayObj.dayIndex,
      dayKey: targetDayObj.dayKey,
      dayLabel: targetDayObj.dayLabel,
      mealKey: customDishSlot,
      dishPayload: {
        name: autoDishName,
        slotType: customDishSlot,
        category: slotMeta.category,
        nutritionBadges: slotMeta.badges,
        ironMg: slotMeta.ironMg,
        calciumMg: slotMeta.calciumMg,
        prepTimeMinutes: slotMeta.prepTimeMinutes,
        twoMealGuide: `使用冰箱现有库存（${builtIngredients
          .map((i) => `${i.name}${i.amount}${i.unit}`)
          .join(' + ')}）按孕妇+妈妈2人中晚两顿份量烹制，零浪费清库存。`,
        ingredients: builtIngredients,
        steps: `1. 将冰箱库存中的${builtIngredients
          .map((i) => i.name)
          .join('、')}取出洗净切配，肉类冷水下锅加姜片焯水洗净；\n2. 热锅少油下葱姜爆香，按主辅料熟制时间依次下锅翻炒/慢炖至100%全熟入味；\n3. 出锅前少盐控糖调味，盛出两顿份量。`,
        nannyNote:
          '冰箱库存食材烹制前请确认新鲜度；孕期务必做到100%彻底熟透、少油减盐，绿叶菜建议现炒现吃。'
      }
    });

    setCustomDishName('');
  };

  return (
    <div className="space-y-6">
      {/* 1. 顶部：冰箱库存消耗模式介绍 + 下一日（明日）实时目标菜单预览栏 */}
      <section className="relative overflow-hidden bg-white/95 rounded-[28px] border border-[#EAE6DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#06B6D4] via-[#3B82F6] via-[#10B981] to-[#F59E0B]" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#06B6D4] via-[#3B82F6] to-[#10B981] text-white flex items-center justify-center shadow-[0_4px_14px_rgba(6,182,212,0.28)] shrink-0">
              <Refrigerator className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1D1D1F]">
                  🧊 冰箱库存消耗模式 · 智能清库存排菜
                </h2>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#ECFEFF] text-[#0E7490] border border-[#A5F3FC]">
                  当前库存 {fridgeInventory.length} 项食材
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]">
                  已匹配 {recommendedDishes.length} 道可做菜品
                </span>
              </div>
              <p className="text-xs text-[#6E6A63] mt-1">
                根据已买菜品品类或手动输入更新冰箱存货，自动按库存推荐孕期好菜（自动避开黑名单菜品与忌口食材），并<strong>一键替换到下一日菜单</strong>同步更新全部营养与采购信息。
              </p>
            </div>
          </div>

          {/* 一键从采购单导入已买食材 */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleImportFromCheckedShopping}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#06B6D4] to-[#2563EB] hover:opacity-95 text-white shadow-[0_4px_12px_rgba(37,99,235,0.24)] transition-all cursor-pointer"
            >
              <PackageCheck className="w-4 h-4" />
              <span>一键导入采购单「已买」食材</span>
            </button>
            {fridgeInventory.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onUpdateFridgeInventory([]);
                  onToast && onToast('已清空全部冰箱库存记录');
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs font-bold bg-[#FFF0EE] hover:bg-[#FFE0DC] text-[#C84332] border border-[#FAD1C8] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>清空冰箱</span>
              </button>
            )}
          </div>
        </div>

        {/* 下一日（明日）实时菜单对照与切换条 */}
        <div className="mt-5 pt-4 border-t border-[#F2EFE9] bg-gradient-to-r from-[#F0F9FF]/90 via-[#F8FAFC] to-[#ECFDF5]/80 rounded-2xl p-3.5 border">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#0284C7] text-white">
                <CalendarClock className="w-3.5 h-3.5" />
                <span>
                  实时指针：今天{timePointer?.todayLabel || ''} · 下一日排菜目标【
                  {targetDayObj.dayLabel}】
                </span>
              </span>
              <span className="text-[11px] text-[#5A5853]">
                点击下方推荐菜品的「替换到{targetDayObj.dayLabel}」即可直接更新对应餐次：
              </span>
            </div>

            {/* 切换要替换的目标工作日 */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-[#E2E8F0] self-start sm:self-auto">
              {weekdayDays.map((d) => {
                const isNextDay = d.dayKey === timePointer?.targetNextWeekdayKey;
                const isSelected = d.dayKey === targetDayObj.dayKey;
                return (
                  <button
                    key={d.dayKey}
                    type="button"
                    onClick={() => setSelectedTargetDayKey(d.dayKey)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-[#0284C7] to-[#2563EB] text-white shadow-2xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {d.dayLabel}
                    {isNextDay ? '(明日)' : ''}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 目标日当前 4 道菜实时预览 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {['meat', 'semi', 'veg', 'soup'].map((slotKey) => {
              const slotDish = targetDayObj.mealsDetailed?.[slotKey]?.dish;
              const meta = SLOT_META[slotKey];
              return (
                <div
                  key={slotKey}
                  className="bg-white rounded-xl p-2.5 border border-[#E2E8F0] flex items-center justify-between gap-2 shadow-2xs"
                >
                  <div className="min-w-0">
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${meta.badgeClass}`}
                    >
                      {targetDayObj.dayLabel} · {meta.shortLabel}
                    </span>
                    <div className="text-xs font-extrabold text-[#1E293B] truncate mt-1">
                      {slotDish?.name || '待排菜'}
                    </div>
                  </div>
                  <div className="text-right shrink-0 text-[10px] font-bold text-[#64748B]">
                    <div className="text-[#C84332]">🩸{slotDish?.ironMg || 0}mg</div>
                    <div className="text-[#1E7E52]">🦴{slotDish?.calciumMg || 0}mg</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. 中部双栏：左侧「录入与管理冰箱库存」 + 右侧「当前冰箱存货清单」 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 左侧：按购买品类快速点选 + 用户手动输入食材 */}
        <div className="lg:col-span-7 bg-white/95 rounded-[26px] border border-[#EAE6DF] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-extrabold text-[#1D1D1F] flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#0284C7]" />
              <span>方式一：按购买菜品品类快速点选入库</span>
            </h3>
            <span className="text-[11px] text-[#78756E]">点击食材标签即可加入冰箱</span>
          </div>

          {/* 品类切换胶囊 */}
          <div className="flex flex-wrap gap-1.5">
            {PRESET_CATEGORY_INGREDIENTS.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => setActiveCategoryTab(cat.category)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeCategoryTab === cat.category
                    ? 'bg-[#0F172A] text-white shadow-2xs'
                    : 'bg-[#F4F3EF] text-[#5A5853] hover:bg-[#E8E6DF]'
                }`}
              >
                {cat.category}
              </button>
            ))}
          </div>

          {/* 当前品类下的常用购买食材按钮 */}
          {PRESET_CATEGORY_INGREDIENTS.filter((c) => c.category === activeCategoryTab).map(
            (group) => (
              <div
                key={group.category}
                className="flex flex-wrap gap-2 p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#EFECE6]"
              >
                {group.items.map((ingName) => {
                  const inFridge = fridgeInventory.some((f) => f.name.includes(ingName));
                  return (
                    <button
                      key={ingName}
                      type="button"
                      onClick={() =>
                        handleAddIngredient({
                          name: ingName,
                          category: group.category,
                          amount: group.defaultAmount,
                          unit: group.defaultUnit,
                          store: group.store
                        })
                      }
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        inFridge
                          ? 'bg-[#ECFEFF] text-[#0E7490] border-[#67E8F9] shadow-2xs'
                          : 'bg-white hover:bg-[#F0F9FF] text-[#334155] border-[#E2E8F0] hover:border-[#7DD3FC]'
                      }`}
                    >
                      <Plus className="w-3 h-3 text-[#0284C7]" />
                      <span>{ingName}</span>
                      {inFridge && (
                        <span className="text-[10px] px-1 rounded bg-[#06B6D4] text-white">
                          已在库
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )
          )}

          {/* 方式二：用户自定义输入任意冰箱食材 */}
          <form
            onSubmit={handleManualSubmit}
            className="pt-3 border-t border-[#F2EFE9] space-y-2.5"
          >
            <h3 className="text-sm font-extrabold text-[#1D1D1F] flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#10B981]" />
              <span>方式二：手动输入冰箱现有食材 / 剩菜原料</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                value={customIngName}
                onChange={(e) => setCustomIngName(e.target.value)}
                placeholder="输入食材名称（如：排骨、冬笋、大黄鱼、丝瓜...）"
                className="sm:col-span-5 px-3 py-2 rounded-xl border border-[#E2E8F0] text-xs focus:outline-none focus:border-[#0284C7]"
              />
              <select
                value={customIngCategory}
                onChange={(e) => setCustomIngCategory(e.target.value)}
                className="sm:col-span-3 px-2.5 py-2 rounded-xl border border-[#E2E8F0] text-xs font-bold text-[#334155] bg-white"
              >
                {PRESET_CATEGORY_INGREDIENTS.map((c) => (
                  <option key={c.category} value={c.category}>
                    {c.category}
                  </option>
                ))}
              </select>
              <div className="sm:col-span-2 flex items-center gap-1">
                <input
                  type="number"
                  value={customIngAmount}
                  onChange={(e) => setCustomIngAmount(e.target.value)}
                  className="w-full px-2 py-2 rounded-xl border border-[#E2E8F0] text-xs font-bold text-center"
                  placeholder="300"
                />
                <select
                  value={customIngUnit}
                  onChange={(e) => setCustomIngUnit(e.target.value)}
                  className="px-1.5 py-2 rounded-xl border border-[#E2E8F0] text-xs bg-white"
                >
                  <option value="g">g</option>
                  <option value="ml">ml</option>
                  <option value="个">个</option>
                  <option value="盒">盒</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={!customIngName.trim()}
                className="sm:col-span-2 px-3 py-2 rounded-xl bg-gradient-to-r from-[#10B981] to-[#059669] hover:opacity-95 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
              >
                + 存入冰箱
              </button>
            </div>
          </form>
        </div>

        {/* 右侧：当前冰箱库存实时看板 */}
        <div className="lg:col-span-5 bg-white/95 rounded-[26px] border border-[#EAE6DF] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1D1D1F] flex items-center gap-2">
                <Refrigerator className="w-4 h-4 text-[#06B6D4]" />
                <span>当前冰箱库存清单 ({fridgeInventory.length})</span>
              </h3>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5A5853] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consumeAfterReplace}
                  onChange={(e) => setConsumeAfterReplace(e.target.checked)}
                  className="rounded text-[#0284C7]"
                />
                <span>排菜替换后自动扣减库存</span>
              </label>
            </div>

            {fridgeInventory.length === 0 ? (
              <div className="py-10 px-4 text-center rounded-2xl bg-[#FAF9F6] border border-dashed border-[#D8D4CA]">
                <Refrigerator className="w-8 h-8 text-[#94A3B8] mx-auto mb-2" />
                <p className="text-xs font-bold text-[#475569]">冰箱库存当前为空</p>
                <p className="text-[11px] text-[#94A3B8] mt-1">
                  请在左侧点击购买品类标签、手动输入食材，或一键导入采购单已买食材
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {fridgeInventory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-[#0F172A] truncate">{item.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] font-semibold shrink-0">
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleAdjustAmount(item.id, -100)}
                        className="w-5 h-5 rounded-md bg-white border border-[#CBD5E1] text-[#475569] hover:bg-[#F1F5F9] font-bold flex items-center justify-center cursor-pointer"
                        title="减少100"
                      >
                        -
                      </button>
                      <span className="font-extrabold text-[#0E7490] min-w-[46px] text-center">
                        {item.amount}
                        {item.unit}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdjustAmount(item.id, 100)}
                        className="w-5 h-5 rounded-md bg-white border border-[#CBD5E1] text-[#475569] hover:bg-[#F1F5F9] font-bold flex items-center justify-center cursor-pointer"
                        title="增加100"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFridgeItem(item.id, item.name)}
                        className="ml-1 text-[#94A3B8] hover:text-[#E11D48] transition-colors cursor-pointer"
                        title="已用完/移除"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 底部：用冰箱现有食材一键合成定制新菜并替换到下一日 */}
          <form
            onSubmit={handleCreateDishFromFridgeAndAssign}
            className="mt-4 pt-3 border-t border-[#F2EFE9] bg-gradient-to-r from-[#FFFBEB] to-[#FEF2F2] rounded-2xl p-3 border border-[#FDE68A] space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-[#B45309] flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-[#D97706]" />
                <span>库存自由组合：生成新菜并替换到{targetDayObj.dayLabel}</span>
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1.5">
              <input
                type="text"
                value={customDishName}
                onChange={(e) => setCustomDishName(e.target.value)}
                placeholder={
                  fridgeInventory.length > 0
                    ? `不填则自动用库存合成（如：鲜配${
                        extractCoreKeywords(fridgeInventory[0]?.name)[0] || ''
                      }...）`
                    : '输入想用冰箱食材做的菜名...'
                }
                className="sm:col-span-6 px-2.5 py-1.5 rounded-xl border border-[#FCD34D] bg-white text-xs"
              />
              <select
                value={customDishSlot}
                onChange={(e) => setCustomDishSlot(e.target.value)}
                className="sm:col-span-3 px-2 py-1.5 rounded-xl border border-[#FCD34D] bg-white text-xs font-bold text-[#92400E]"
              >
                <option value="meat">替换：🥩 一荤</option>
                <option value="semi">替换：🦐 一半荤</option>
                <option value="veg">替换：🥬 一素</option>
                <option value="soup">替换：🍲 一汤</option>
              </select>
              <button
                type="submit"
                disabled={fridgeInventory.length === 0 && !customDishName.trim()}
                className="sm:col-span-3 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
              >
                生成并替入{targetDayObj.dayLabel}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* 3. 下部：按冰箱库存智能匹配推荐菜品列表（支持一键替换到下一日对应槽位） */}
      <section className="bg-white/95 rounded-[28px] border border-[#EAE6DF] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-[#1D1D1F] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#F59E0B]" />
              <span>
                {fridgeInventory.length > 0
                  ? `按当前冰箱库存为您推荐的孕期好菜（共匹配 ${recommendedDishes.length} 道）`
                  : '精选孕期营养菜推荐（添加冰箱库存后将按库存命中率精准排序）'}
              </span>
            </h3>
            <p className="text-xs text-[#6E6A63] mt-0.5">
              已自动排除黑名单菜品与含忌口黑名单食材的菜品；点击按钮直接替换到
              <strong className="text-[#0284C7]">【{targetDayObj.dayLabel}】</strong>
              对应餐次并同步更新铁钙指标、阿姨统筹与采购单。
            </p>
          </div>

          {/* 餐次槽位筛选 */}
          <div className="flex items-center gap-1 bg-[#F2EFE9] p-1 rounded-full border border-[#E5E0D8] self-start sm:self-auto">
            {[
              { key: 'all', label: '全部推荐' },
              { key: 'meat', label: '🥩 一荤' },
              { key: 'semi', label: '🦐 一半荤' },
              { key: 'veg', label: '🥬 一素' },
              { key: 'soup', label: '🍲 一汤' }
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setSlotFilter(tab.key)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  slotFilter === tab.key
                    ? 'bg-white text-[#0F172A] shadow-2xs'
                    : 'text-[#6E6A63] hover:text-[#1D1D1F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {recommendedDishes.length === 0 ? (
          <div className="py-10 text-center rounded-2xl bg-[#FAF9F6] border border-dashed border-[#E2E8F0]">
            <p className="text-sm font-bold text-[#475569]">
              当前筛选槽位下暂无直接包含该库存食材的现成菜谱
            </p>
            <p className="text-xs text-[#94A3B8] mt-1">
              您可以切换上方「全部推荐」，或直接使用右上方「库存自由组合：生成新菜并替换到
              {targetDayObj.dayLabel}」！
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {recommendedDishes.map((entry) => {
              const { dish, matchedFridgeItems, missingIngredients, matchRatio } = entry;
              const slotKey = dish.slotType || 'meat';
              const meta = SLOT_META[slotKey] || SLOT_META.meat;
              const currentDaySlotDish = targetDayObj.mealsDetailed?.[slotKey]?.dish;
              const isAlreadyInTargetDay = currentDaySlotDish?.id === dish.id;

              return (
                <div
                  key={dish.id}
                  className="rounded-3xl bg-white border border-[#E2E8F0] hover:border-[#7DD3FC] shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(2,132,199,0.10)] p-4 flex flex-col justify-between transition-all"
                >
                  <div>
                    {/* 顶部槽位标签 + 库存命中率徽章 */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}
                      >
                        {meta.fullLabel}
                      </span>

                      {matchedFridgeItems.length > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#ECFEFF] text-[#0E7490] border border-[#67E8F9]">
                          <CheckCircle2 className="w-3 h-3 text-[#06B6D4]" />
                          <span>命中库存 {matchedFridgeItems.length} 项 ({matchRatio}%)</span>
                        </span>
                      )}
                    </div>

                    {/* 菜名与营养标签 */}
                    <div
                      onClick={() => onOpenDetail && onOpenDetail(dish, `冰箱库存推荐 · ${meta.fullLabel}`)}
                      className="cursor-pointer group"
                    >
                      <h4 className="text-base font-extrabold text-[#0F172A] group-hover:text-[#0284C7] transition-colors">
                        {dish.name}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      {(dish.nutritionBadges || []).map((b) => (
                        <span
                          key={b}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F8FAFC] text-[#334155] border border-[#E2E8F0]"
                        >
                          {b}
                        </span>
                      ))}
                      <span className="text-[11px] font-bold text-[#C84332] bg-[#FFF0EE] px-2 py-0.5 rounded-md">
                        🩸铁 {dish.ironMg}mg
                      </span>
                      <span className="text-[11px] font-bold text-[#1E7E52] bg-[#EDFAF4] px-2 py-0.5 rounded-md">
                        🦴钙 {dish.calciumMg}mg
                      </span>
                      <span className="text-[10px] text-[#64748B] inline-flex items-center gap-0.5">
                        <Clock className="w-3 h-3" /> {dish.prepTimeMinutes || 25}m
                      </span>
                    </div>

                    {/* 命中的冰箱库存食材 vs 待补齐食材 */}
                    <div className="mt-3 p-2.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-xs">
                      {matchedFridgeItems.length > 0 && (
                        <div className="text-[#0E7490] font-bold leading-relaxed">
                          🧊 消耗冰箱库存：
                          {matchedFridgeItems.map((i) => `${i.name}(${i.amount}${i.unit})`).join('、')}
                        </div>
                      )}
                      <div className="text-[#475569] text-[11px] leading-relaxed">
                        <span className="font-bold text-[#1E293B]">完整配比：</span>
                        {(dish.ingredients || [])
                          .map((i) => `${i.name}${i.amount}${i.unit}[${i.store}]`)
                          .join('、')}
                      </div>
                      {missingIngredients.length > 0 && matchedFridgeItems.length > 0 && (
                        <div className="text-[11px] text-[#B45309]">
                          🛒 替换后自动同步需补齐辅料：
                          {missingIngredients.map((i) => `${i.name}${i.amount}${i.unit}`).join('、')}
                        </div>
                      )}
                    </div>

                    {/* 两顿统筹提示 */}
                    {dish.twoMealGuide && (
                      <p className="mt-2 text-[11px] text-[#64748B] line-clamp-2 leading-relaxed">
                        💡 <strong className="text-[#334155]">两顿统筹：</strong>
                        {dish.twoMealGuide}
                      </p>
                    )}
                  </div>

                  {/* 底部操作：查看做法详情 + 一键替换到下一日对应槽位 */}
                  <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDetail && onOpenDetail(dish, `冰箱库存推荐 · ${meta.fullLabel}`)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold bg-[#F8FAFC] hover:bg-[#E2E8F0] text-[#475569] transition-colors cursor-pointer"
                    >
                      <ChefHat className="w-3.5 h-3.5" />
                      <span>做法详情</span>
                    </button>

                    <button
                      type="button"
                      disabled={isAlreadyInTargetDay}
                      onClick={() => handleReplaceIntoTargetDay(entry)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        isAlreadyInTargetDay
                          ? 'bg-[#E2E8F0] text-[#64748B] cursor-default'
                          : `bg-gradient-to-r ${meta.btnClass} text-white shadow-xs hover:opacity-95`
                      }`}
                    >
                      {isAlreadyInTargetDay ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>已在{targetDayObj.dayLabel}菜单中</span>
                        </>
                      ) : (
                        <>
                          <span>
                            替换{targetDayObj.dayLabel}【{meta.shortLabel}】
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
