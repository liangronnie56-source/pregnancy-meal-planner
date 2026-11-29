import React, { useState, useMemo } from 'react';
import { X, Search, PlusCircle, Check, Flame, Droplets, Sparkles } from 'lucide-react';

const CATEGORY_TABS = [
  { key: 'current', label: '推荐当前同类别' },
  { key: 'all', label: '全部 28+ 道菜库' },
  { key: '补铁核心主荤', label: '🥩 补铁主荤 (8)' },
  { key: '补钙高蛋白水产/豆蛋', label: '🦐 补钙水产豆蛋 (8)' },
  { key: '适度重口开胃下饭菜', label: '🌶️ 开胃下饭 (4)' },
  { key: '江浙时令绿叶/高钙素菜', label: '🥬 时令高钙素菜 (4)' },
  { key: '滋补靓汤', label: '🍲 滋补靓汤 (4)' }
];

const SLOT_NAME_MAP = {
  meat: '🥩 一荤（补铁核心主荤）',
  semi: '🦐/🌶️ 一半荤（补钙水产豆蛋 / 开胃下饭）',
  veg: '🥬 一素（江浙时令绿叶 / 高钙素菜）',
  soup: '🍲 一汤（滋补靓汤）'
};

const BADGE_OPTIONS = [
  { label: '🩸 高能补铁', defaultIron: 6.0, defaultCalcium: 90 },
  { label: '🦴 高钙好吸收', defaultIron: 3.0, defaultCalcium: 280 },
  { label: '🌶️ 开胃解馋', defaultIron: 4.8, defaultCalcium: 160 }
];

export default function DishPickerModal({
  isOpen,
  slotContext, // { dayIndex, dayKey, dayLabel, mealKey, currentDishId }
  allDishes = [],
  onClose,
  onSelectDish,
  onCreateCustomDish
}) {
  const [activeTab, setActiveTab] = useState('current');
  const [searchKeyword, setSearchKeyword] = useState('');

  // 自定义新菜输入状态
  const [customName, setCustomName] = useState('');
  const [customBadges, setCustomBadges] = useState(['🩸 高能补铁', '🦴 高钙好吸收']);
  const [customIngredientsText, setCustomIngredientsText] = useState('');
  const [customStore, setCustomStore] = useState('盒马');
  const [submittingCustom, setSubmittingCustom] = useState(false);

  const mealKey = slotContext?.mealKey || 'meat';

  // 过滤菜品列表
  const filteredDishes = useMemo(() => {
    let list = allDishes;
    if (activeTab === 'current') {
      list = list.filter((d) => d.slotType === mealKey || (d.mealType || []).includes(mealKey));
    } else if (activeTab !== 'all') {
      list = list.filter((d) => d.category === activeTab);
    }

    if (searchKeyword.trim()) {
      const kw = searchKeyword.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(kw) ||
          (d.category || '').toLowerCase().includes(kw) ||
          (d.ingredients || []).some((i) => i.name.toLowerCase().includes(kw))
      );
    }
    return list;
  }, [allDishes, activeTab, mealKey, searchKeyword]);

  if (!isOpen || !slotContext) return null;

  const toggleCustomBadge = (badge) => {
    setCustomBadges((prev) =>
      prev.includes(badge) ? prev.filter((b) => b !== badge) : [...prev, badge]
    );
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!customName.trim()) return;
    setSubmittingCustom(true);
    try {
      // 解析食材，如果用户没填食材则默认把菜名作为主食材（300g）
      const rawIngs = customIngredientsText
        .split(/[,，、\s]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      const ingredients =
        rawIngs.length > 0
          ? rawIngs.map((ingName) => ({
              name: ingName,
              amount: 250,
              unit: 'g',
              category: mealKey === 'meat' ? '肉禽硬货' : '鲜蔬豆品',
              store: customStore
            }))
          : [
              {
                name: customName.trim(),
                amount: 300,
                unit: 'g',
                category: mealKey === 'meat' ? '肉禽硬货' : '鲜蔬豆品',
                store: customStore
              }
            ];

      const hasIron = customBadges.some((b) => b.includes('补铁'));
      const hasCalcium = customBadges.some((b) => b.includes('高钙'));

      await onCreateCustomDish({
        dayIndex: slotContext.dayIndex,
        dayKey: slotContext.dayKey,
        dayLabel: slotContext.dayLabel,
        mealKey: slotContext.mealKey,
        dishPayload: {
          name: customName.trim(),
          slotType: slotContext.mealKey,
          nutritionBadges:
            customBadges.length > 0 ? customBadges : ['🩸 高能补铁', '🦴 高钙好吸收'],
          ironMg: hasIron ? 6.2 : 3.2,
          calciumMg: hasCalcium ? 280 : 120,
          calories: 340,
          prepTimeMinutes: 25,
          ingredients
        }
      });
      setCustomName('');
      setCustomIngredientsText('');
      onClose();
    } finally {
      setSubmittingCustom(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/45 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-2xl w-full border border-rosewarm-100 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部标题 */}
        <div className="bg-gradient-to-r from-rosewarm-50 via-amber-50/50 to-rosewarm-50 px-5 py-4 border-b border-rosewarm-100 flex items-center justify-between">
          <div>
            <span className="inline-block text-xs font-bold text-rosewarm-600 bg-white px-2.5 py-0.5 rounded-full border border-rosewarm-200 mb-1">
              {slotContext.dayLabel} · {SLOT_NAME_MAP[mealKey] || mealKey}
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-stone-800">
              从 28 道精选菜库自选搭配，或自己输入新菜品
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 text-stone-500 flex items-center justify-center border border-stone-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 上半区：自定义输入新菜品快捷栏 */}
        <form
          onSubmit={handleCreateSubmit}
          className="p-4 bg-amber-50/45 border-b border-amber-200/60 space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-stone-700 flex items-center gap-1.5">
              <PlusCircle className="w-4 h-4 text-rosewarm-500" />
              自己输入想吃的新菜品（直接替换当前餐次并加入私房菜库）
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="输入新菜名，例如：清炒芦笋虾仁 / 萝卜炖牛腩..."
              className="sm:col-span-5 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-rosewarm-500"
            />
            <input
              type="text"
              value={customIngredientsText}
              onChange={(e) => setCustomIngredientsText(e.target.value)}
              placeholder="可选填主要食材（逗号分隔，如：鲜虾仁, 芦笋）"
              className="sm:col-span-4 px-3 py-2 rounded-xl border border-stone-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-rosewarm-500"
            />
            <select
              value={customStore}
              onChange={(e) => setCustomStore(e.target.value)}
              className="sm:col-span-1 px-2 py-2 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700"
            >
              <option value="盒马">盒马</option>
              <option value="山姆">山姆</option>
            </select>
            <button
              type="submit"
              disabled={!customName.trim() || submittingCustom}
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-rosewarm-500 hover:bg-rosewarm-600 disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              {submittingCustom ? '添加中...' : '确认填入'}
            </button>
          </div>

          {/* 新菜营养标签勾选 */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] text-stone-500">标注营养标签：</span>
            {BADGE_OPTIONS.map((opt) => {
              const active = customBadges.includes(opt.label);
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => toggleCustomBadge(opt.label)}
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-rosewarm-500 text-white border-rosewarm-500'
                      : 'bg-white text-stone-600 border-stone-200 hover:border-rosewarm-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </form>

        {/* 下半区：从 28 道精选菜库中点选 */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          {/* 搜索与分类切换 */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    activeTab === tab.key
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative shrink-0">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜菜名或食材..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs w-full sm:w-44 focus:outline-none focus:border-rosewarm-400"
              />
            </div>
          </div>

          {/* 菜品网格列表 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredDishes.map((dish) => {
              const isCurrent = dish.id === slotContext.currentDishId;
              return (
                <div
                  key={dish.id}
                  onClick={() => {
                    onSelectDish({
                      dayIndex: slotContext.dayIndex,
                      dayKey: slotContext.dayKey,
                      dayLabel: slotContext.dayLabel,
                      mealKey: slotContext.mealKey,
                      targetDishId: dish.id,
                      targetDish: dish
                    });
                    onClose();
                  }}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-rosewarm-50/70 border-rosewarm-500 ring-1 ring-rosewarm-300'
                      : 'bg-white hover:bg-rosewarm-50/30 border-stone-200/80 hover:border-rosewarm-300'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs sm:text-sm font-extrabold text-stone-800">
                        {dish.name}
                      </h4>
                      {isCurrent ? (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rosewarm-500 text-white shrink-0">
                          <Check className="w-3 h-3" /> 当前已选
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-rosewarm-600 bg-rosewarm-50 px-2 py-0.5 rounded-full shrink-0">
                          点选替换
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(dish.nutritionBadges || []).map((b) => (
                        <span
                          key={b}
                          className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-700"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-stone-100 flex items-center justify-between text-[11px]">
                    <span className="text-stone-400 truncate max-w-[160px]">
                      {(dish.ingredients || []).map((i) => i.name).join('、')}
                    </span>
                    <div className="flex items-center gap-2 font-bold shrink-0">
                      <span className="text-rosewarm-600">🩸{dish.ironMg}mg</span>
                      <span className="text-teal-700">🦴{dish.calciumMg}mg</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
