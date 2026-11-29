import React, { useState, useMemo } from 'react';
import {
  ChefHat,
  Search,
  Edit3,
  Ban,
  RotateCcw,
  ExternalLink,
  Plus,
  Flame,
  Droplets,
  Clock,
  Check,
  X,
  Trash2,
  Sparkles,
  BookOpen,
  ShieldAlert
} from 'lucide-react';

const CATEGORY_TABS = [
  { key: 'all', label: '全部可用菜库' },
  { key: '补铁核心主荤', label: '🥩 补铁核心主荤' },
  { key: '补钙高蛋白水产/豆蛋', label: '🦐 补钙水产/豆蛋' },
  { key: '适度重口开胃下饭菜', label: '🌶️ 适度重口开胃' },
  { key: '江浙时令绿叶/高钙素菜', label: '🥬 时令绿叶/高钙素菜' },
  { key: '滋补靓汤', label: '🍲 滋补靓汤' },
  { key: 'blacklist', label: '🚫 黑名单管理区' }
];

const BLACKLIST_REASONS = [
  '老婆不喜欢吃',
  '丈母娘筛选剔除',
  '阿姨做得不好吃',
  '近期吃腻了暂停排菜'
];

const BADGE_OPTIONS = ['🩸 高能补铁', '🦴 高钙好吸收', '🌶️ 开胃解馋'];

const SLOT_OPTIONS = [
  { key: 'meat', label: '🥩 一荤（补铁核心主荤）', category: '补铁核心主荤' },
  { key: 'semi', label: '🦐 一半荤（补钙水产/豆蛋）', category: '补钙高蛋白水产/豆蛋' },
  { key: 'semi-spicy', label: '🌶️ 一半荤（适度重口开胃菜）', category: '适度重口开胃下饭菜' },
  { key: 'veg', label: '🥬 一素（江浙时令高钙素菜）', category: '江浙时令绿叶/高钙素菜' },
  { key: 'soup', label: '🍲 一汤（滋补靓汤）', category: '滋补靓汤' }
];

/**
 * 自动生成大厨做菜视频/图文菜谱直达链接（下厨房 / B站大厨教学）
 */
export function getChefLinks(dish) {
  const cleanName = dish.name.replace(/（.*?）|\(.*?\)/g, '').trim();
  const encoded = encodeURIComponent(cleanName);
  return {
    customUrl: dish.chefUrl || '',
    xiachufangUrl: `https://www.xiachufang.com/search/?keyword=${encoded}`,
    bilibiliChefUrl: `https://search.bilibili.com/all?keyword=${encodeURIComponent(cleanName + ' 大厨家常做法')}`
  };
}

export default function DishLibraryManager({
  allDishes = [],
  blacklistMap = {},
  onUpdateDish,
  onCreateDish,
  onBlacklistDish,
  onRestoreDish,
  onOpenDetail
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchKw, setSearchKw] = useState('');

  // 编辑或新增菜品弹窗状态
  const [editingDish, setEditingDish] = useState(null); // null | dish object (with isNew flag)
  // 拉黑原因选择弹窗状态
  const [blacklistingTarget, setBlacklistingTarget] = useState(null); // null | dish
  const [selectedReason, setSelectedReason] = useState(BLACKLIST_REASONS[0]);
  const [customReason, setCustomReason] = useState('');

  // 区分可用菜品与黑名单菜品
  const activeDishes = useMemo(
    () => allDishes.filter((d) => !blacklistMap[d.id]),
    [allDishes, blacklistMap]
  );

  const blacklistedDishes = useMemo(
    () =>
      allDishes
        .filter((d) => Boolean(blacklistMap[d.id]))
        .map((d) => ({
          ...d,
          blacklistInfo: blacklistMap[d.id]
        })),
    [allDishes, blacklistMap]
  );

  const displayedDishes = useMemo(() => {
    if (activeCategory === 'blacklist') {
      return blacklistedDishes;
    }
    let list = activeDishes;
    if (activeCategory !== 'all') {
      list = list.filter((d) => d.category === activeCategory);
    }
    if (searchKw.trim()) {
      const kw = searchKw.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(kw) ||
          (d.category || '').toLowerCase().includes(kw) ||
          (d.ingredients || []).some((i) => i.name.toLowerCase().includes(kw))
      );
    }
    return list;
  }, [activeCategory, activeDishes, blacklistedDishes, searchKw]);

  // 打开新增菜品弹窗
  const handleStartCreate = () => {
    setEditingDish({
      isNew: true,
      name: '',
      slotType: 'meat',
      category: '补铁核心主荤',
      nutritionBadges: ['🩸 高能补铁', '🦴 高钙好吸收'],
      ironMg: 5.5,
      calciumMg: 220,
      prepTimeMinutes: 25,
      chefUrl: '',
      twoMealGuide: '中午一次做好2人中晚两顿份量，或分两次现炒保持新鲜。',
      steps: '1. 食材洗净切配；\n2. 少油低盐100%全熟烹制。',
      nannyNote: '肉类优先山姆采购，确保100%全熟、少油控糖。',
      ingredients: [
        { name: '山姆精选主食材', amount: 350, unit: 'g', category: '肉禽硬货', store: '山姆' },
        { name: '盒马时令配菜', amount: 200, unit: 'g', category: '鲜蔬豆品', store: '盒马' }
      ]
    });
  };

  // 打开编辑现有菜品弹窗
  const handleStartEdit = (dish) => {
    setEditingDish({
      ...dish,
      isNew: false,
      chefUrl: dish.chefUrl || '',
      nutritionBadges: Array.isArray(dish.nutritionBadges)
        ? [...dish.nutritionBadges]
        : ['🩸 高能补铁'],
      ingredients: (dish.ingredients || []).map((i) => ({ ...i }))
    });
  };

  // 保存编辑或新增
  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!editingDish || !editingDish.name.trim()) return;

    const cleanIngredients = (editingDish.ingredients || []).filter((i) => i.name.trim());
    const payload = {
      name: editingDish.name.trim(),
      slotType: editingDish.slotType === 'semi-spicy' ? 'semi' : editingDish.slotType,
      category: editingDish.category,
      nutritionBadges: editingDish.nutritionBadges,
      ironMg: Number(editingDish.ironMg) || 4.0,
      calciumMg: Number(editingDish.calciumMg) || 180,
      prepTimeMinutes: Number(editingDish.prepTimeMinutes) || 25,
      chefUrl: editingDish.chefUrl?.trim() || '',
      twoMealGuide: editingDish.twoMealGuide || '',
      steps: editingDish.steps || '',
      nannyNote: editingDish.nannyNote || '',
      ingredients:
        cleanIngredients.length > 0
          ? cleanIngredients
          : [{ name: editingDish.name.trim(), amount: 300, unit: 'g', store: '山姆' }]
    };

    if (editingDish.isNew) {
      await onCreateDish(payload);
    } else {
      await onUpdateDish(editingDish.id, payload);
    }
    setEditingDish(null);
  };

  // 确认移入黑名单
  const handleConfirmBlacklist = async () => {
    if (!blacklistingTarget) return;
    const finalReason = customReason.trim() || selectedReason;
    await onBlacklistDish(blacklistingTarget.id, finalReason);
    setBlacklistingTarget(null);
    setCustomReason('');
  };

  return (
    <div className="space-y-6">
      {/* 顶部大厨美食库介绍与全局操作 (Apple 2024 Let Loose 艺术渐变风格) */}
      <section className="relative overflow-hidden bg-white/95 rounded-[28px] border border-[#EAE6DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#8B5CF6] via-[#F43F5E] via-[#F59E0B] to-[#22C55E]" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8B5CF6] via-[#EC4899] to-[#F59E0B] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(139,92,246,0.28)] shrink-0">
              <ChefHat className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1D1D1F]">
                  👨‍🍳 大厨做菜美食库 & 家人审菜黑名单
                </h2>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#EDFAF4] text-[#18794E] border border-[#B7EBC6]">
                  可用 {activeDishes.length} 道
                </span>
                {blacklistedDishes.length > 0 && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0EE] text-[#C84332] border border-[#FAD1C8]">
                    🚫 已拉黑 {blacklistedDishes.length} 道
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6E6A63] mt-1">
                支持<strong>在线编辑任意菜品</strong>（菜名、食材克重、山姆/盒马归属、大厨视频链接）；老婆或丈母娘不喜欢的菜、或阿姨做不好吃的菜可一键<strong>拉入黑名单</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setActiveCategory((prev) => (prev === 'blacklist' ? 'all' : 'blacklist'))
              }
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                activeCategory === 'blacklist'
                  ? 'bg-gradient-to-r from-[#E11D48] to-[#EA580C] text-white border-transparent'
                  : 'bg-[#FFF0EE] hover:bg-[#FFE0DC] text-[#C84332] border-[#FAD1C8]'
              }`}
            >
              <Ban className="w-3.5 h-3.5" />
              <span>
                {activeCategory === 'blacklist'
                  ? '返回可用美食库'
                  : `黑名单 (${blacklistedDishes.length})`}
              </span>
            </button>

            <button
              type="button"
              onClick={handleStartCreate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#F97316] hover:opacity-95 text-white shadow-[0_4px_12px_rgba(236,72,153,0.28)] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>新增私房菜谱</span>
            </button>
          </div>
        </div>

        {/* 分类筛选栏 + 搜索框 */}
        <div className="mt-5 pt-4 border-t border-[#F2EFE9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            {CATEGORY_TABS.map((tab) => {
              const isBlacklistTab = tab.key === 'blacklist';
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveCategory(tab.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    activeCategory === tab.key
                      ? 'bg-gradient-to-r from-[#F97316] to-[#F43F5E] text-white shadow-xs'
                      : 'bg-[#FAF8F5] text-[#6E6A63] hover:text-[#1D1D1F] border border-[#ECE9E2]'
                  }`}
                >
                  {tab.label}
                  {isBlacklistTab && blacklistedDishes.length > 0
                    ? ` (${blacklistedDishes.length})`
                    : ''}
                </button>
              );
            })}
          </div>

          {activeCategory !== 'blacklist' && (
            <div className="relative shrink-0">
              <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchKw}
                onChange={(e) => setSearchKw(e.target.value)}
                placeholder="搜索菜名、山姆牛肉、盒马鲜菜..."
                className="pl-8 pr-3 py-1.5 rounded-full bg-[#F5F5F7] border border-[#E5E5EA] text-xs w-full sm:w-56 focus:outline-none focus:bg-white focus:border-[#86868B]"
              />
            </div>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 黑名单管理视图 vs 可用大厨美食库视图                                */}
      {/* ================================================================= */}
      {activeCategory === 'blacklist' ? (
        <section className="bg-white rounded-[28px] border border-[#E5E5EA] shadow-[0_2px_16px_rgba(0,0,0,0.03)] p-5 sm:p-6">
          <div className="flex items-center justify-between pb-4 border-b border-[#F0F0F5]">
            <div className="flex items-center gap-2.5">
              <ShieldAlert className="w-5 h-5 text-[#8E5B52]" />
              <div>
                <h3 className="text-base font-semibold text-[#1D1D1F]">
                  菜品黑名单（已从每周智能排菜 & 随机换菜中剔除）
                </h3>
                <p className="text-xs text-[#6E6E73]">
                  老婆/丈母娘审菜筛掉的菜，或阿姨试做后觉得不好吃的菜均保存在此；随时可点击「恢复上架」重新启用
                </p>
              </div>
            </div>
          </div>

          {blacklistedDishes.length === 0 ? (
            <div className="py-12 text-center text-[#86868B] text-xs sm:text-sm">
              当前黑名单为空。您可以在美食库或每周食谱卡片上点击「拉黑」将不喜欢的菜移入此处。
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
              {blacklistedDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#F6F1F0] text-[#7D534B] border border-[#E8DCD9]">
                          已拉黑 · {dish.blacklistInfo?.reason || '家人不喜欢/不好吃'}
                        </span>
                        <h4 className="text-sm font-semibold text-[#6E6E73] line-through mt-2">
                          {dish.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRestoreDish(dish.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-[#1D1D1F] hover:bg-[#333336] text-white transition-colors cursor-pointer shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>恢复上架</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#86868B] mt-2">
                      分类：{dish.category} · 铁{dish.ironMg}mg / 钙{dish.calciumMg}mg
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        /* 可用大厨美食库卡片网格 */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedDishes.map((dish) => {
            const links = getChefLinks(dish);
            return (
              <div
                key={dish.id}
                className="bg-white rounded-[24px] border border-[#E5E5EA] shadow-[0_2px_12px_rgba(0,0,0,0.02)] hover:shadow-[0_6px_24px_rgba(0,0,0,0.05)] transition-all p-4 flex flex-col justify-between"
              >
                <div>
                  {/* 顶部：所属分类 + 编辑 / 拉黑按钮 */}
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[#515154]">
                      {dish.groupBadge || dish.category}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(dish)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F5F5F7] hover:bg-[#1D1D1F] text-[#515154] hover:text-white transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>编辑</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setBlacklistingTarget(dish);
                          setSelectedReason(BLACKLIST_REASONS[0]);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F6F1F0] hover:bg-[#7D534B] text-[#7D534B] hover:text-white transition-colors cursor-pointer"
                        title="移入黑名单（老婆/丈母娘不喜欢或阿姨做得不好吃）"
                      >
                        <Ban className="w-3 h-3" />
                        <span>拉黑</span>
                      </button>
                    </div>
                  </div>

                  {/* 菜名与营养标签 */}
                  <h3
                    onClick={() => onOpenDetail && onOpenDetail(dish, dish.category)}
                    className="text-base font-semibold text-[#1D1D1F] hover:text-[#8E5B52] cursor-pointer leading-snug tracking-tight"
                  >
                    {dish.name}
                  </h3>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {(dish.nutritionBadges || []).map((badge) => (
                      <span
                        key={badge}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-[#F6F1F0] text-[#7D534B] border border-[#E8DCD9]"
                      >
                        {badge}
                      </span>
                    ))}
                    <span className="text-[11px] font-semibold text-[#7D534B] ml-1">
                      铁 {dish.ironMg}mg
                    </span>
                    <span className="text-[11px] font-semibold text-[#4B685E]">
                      钙 {dish.calciumMg}mg
                    </span>
                  </div>

                  {/* 食材与采购渠道（肉类优先山姆展示） */}
                  <div className="mt-3 p-2.5 rounded-2xl bg-[#F5F5F7]">
                    <div className="text-[10px] font-medium text-[#86868B] mb-1.5">
                      2人中晚两顿食材配比（肉禽优先山姆）：
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(dish.ingredients || []).map((ing, idx) => (
                        <span
                          key={`${ing.name}-${idx}`}
                          className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-lg border font-medium ${
                            ing.store === '山姆'
                              ? 'bg-[#F0F3F6] text-[#4A5D73] border-[#DCE3EB]'
                              : ing.store === '盒马'
                              ? 'bg-[#EFF3F1] text-[#4B685E] border-[#DCE5E1]'
                              : 'bg-white text-[#6E6E73] border-[#E5E5EA]'
                          }`}
                        >
                          <strong className="text-[10px] font-semibold">[{ing.store}]</strong>
                          {ing.name} {ing.amount}
                          {ing.unit}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 简短做法与保姆叮嘱预览 */}
                  <p className="mt-2.5 text-xs text-[#6E6E73] line-clamp-2 leading-relaxed">
                    <strong className="text-[#1D1D1F] font-semibold">做法：</strong>
                    {dish.steps}
                  </p>
                </div>

                {/* 底部：链接大厨做菜教学（下厨房图文 / B站大厨视频 / 自定义链接） */}
                <div className="mt-3.5 pt-3 border-t border-[#F0F0F5] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {links.customUrl && (
                      <a
                        href={links.customUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#1D1D1F] text-white hover:bg-[#333336] transition-colors"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>专属链接</span>
                      </a>
                    )}
                    <a
                      href={links.xiachufangUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F5F2EC] hover:bg-[#EBE5D8] text-[#7C6952] border border-[#E6DFD3] transition-colors"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>下厨房图文</span>
                    </a>
                    <a
                      href={links.bilibiliChefUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#F0F3F6] hover:bg-[#E2E8EE] text-[#4A5D73] border border-[#DCE3EB] transition-colors"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>B站大厨视频</span>
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDetail && onOpenDetail(dish, dish.category)}
                    className="text-[11px] font-medium text-[#6E6E73] hover:text-[#1D1D1F] cursor-pointer"
                  >
                    详情 &gt;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================================================================= */}
      {/* 弹窗 1：拉黑菜品原因确认框（老婆/丈母娘不喜欢 vs 阿姨做得不好吃） */}
      {/* ================================================================= */}
      {blacklistingTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/45 backdrop-blur-xs p-4"
          onClick={() => setBlacklistingTarget(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-md w-full border border-red-100 shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                  <Ban className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-stone-800">
                    将「{blacklistingTarget.name}」移入黑名单
                  </h3>
                  <p className="text-xs text-stone-500">
                    拉黑后该菜品将从当前食谱自动替换，且不再参与后续排菜
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBlacklistingTarget(null)}
                className="text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-700 block">
                请选择拉黑原因（方便日后复盘）：
              </label>
              <div className="grid grid-cols-2 gap-2">
                {BLACKLIST_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedReason(r)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border text-left transition-all cursor-pointer ${
                      selectedReason === r
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-red-50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="或输入其他备注原因（如：阿姨烧得太老、老婆闻不惯味道）..."
                className="w-full mt-2 px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-red-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBlacklistingTarget(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-stone-100 text-stone-600 hover:bg-stone-200 cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={handleConfirmBlacklist}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm cursor-pointer"
              >
                确认拉黑并剔除
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* 弹窗 2：在线编辑 / 新增菜品全功能表单弹窗                           */}
      {/* ================================================================= */}
      {editingDish && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/45 backdrop-blur-xs p-3 sm:p-4"
          onClick={() => setEditingDish(null)}
        >
          <form
            onSubmit={handleSaveModal}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full border border-rosewarm-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="bg-gradient-to-r from-rosewarm-50 via-amber-50/50 to-rosewarm-50 px-5 py-4 border-b border-rosewarm-100 flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-stone-800">
                  {editingDish.isNew ? '➕ 新增私房大厨菜谱' : `✏️ 编辑菜谱：${editingDish.name}`}
                </h3>
                <p className="text-xs text-stone-500">
                  可自由修改菜名、食材克重、山姆/盒马采购归属、大厨做法步骤及外部视频链接
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingDish(null)}
                className="w-8 h-8 rounded-full bg-white text-stone-500 flex items-center justify-center border border-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {/* 基本信息：菜名 + 所属分类槽位 */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-bold text-stone-700 mb-1">菜品名称 *</label>
                  <input
                    type="text"
                    required
                    value={editingDish.name}
                    onChange={(e) => setEditingDish({ ...editingDish, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-bold focus:outline-none focus:border-rosewarm-500"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    所属餐次分类 *
                  </label>
                  <select
                    value={
                      editingDish.category === '适度重口开胃下饭菜'
                        ? 'semi-spicy'
                        : editingDish.slotType
                    }
                    onChange={(e) => {
                      const chosen = SLOT_OPTIONS.find((o) => o.key === e.target.value);
                      if (chosen) {
                        setEditingDish({
                          ...editingDish,
                          slotType: chosen.key === 'semi-spicy' ? 'semi' : chosen.key,
                          category: chosen.category
                        });
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs sm:text-sm font-semibold bg-white"
                  >
                    {SLOT_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 营养指标 + 营养标签 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    含铁量 (mg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editingDish.ironMg}
                    onChange={(e) => setEditingDish({ ...editingDish, ironMg: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-200 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    含钙量 (mg)
                  </label>
                  <input
                    type="number"
                    value={editingDish.calciumMg}
                    onChange={(e) =>
                      setEditingDish({ ...editingDish, calciumMg: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-200 text-xs sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    耗时 (分钟)
                  </label>
                  <input
                    type="number"
                    value={editingDish.prepTimeMinutes}
                    onChange={(e) =>
                      setEditingDish({ ...editingDish, prepTimeMinutes: e.target.value })
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-stone-200 text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* 营养标签多选 */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  醒目营养标签：
                </label>
                <div className="flex flex-wrap gap-2">
                  {BADGE_OPTIONS.map((b) => {
                    const active = (editingDish.nutritionBadges || []).includes(b);
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => {
                          const curr = editingDish.nutritionBadges || [];
                          const next = active ? curr.filter((x) => x !== b) : [...curr, b];
                          setEditingDish({ ...editingDish, nutritionBadges: next });
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-bold border cursor-pointer ${
                          active
                            ? 'bg-rosewarm-500 text-white border-rosewarm-500'
                            : 'bg-stone-50 text-stone-600 border-stone-200'
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 食材明细编辑（支持山姆/盒马切换，默认肉类优先山姆） */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-stone-700">
                    食材清单与采购商超（所有肉类请优先选「山姆」）：
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingDish({
                        ...editingDish,
                        ingredients: [
                          ...(editingDish.ingredients || []),
                          { name: '', amount: 200, unit: 'g', store: '山姆' }
                        ]
                      })
                    }
                    className="text-xs font-bold text-rosewarm-600 hover:text-rosewarm-700 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> 添加一项食材
                  </button>
                </div>

                <div className="space-y-2">
                  {(editingDish.ingredients || []).map((ing, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        placeholder="食材名称（如：山姆黑猪前蹄）"
                        value={ing.name}
                        onChange={(e) => {
                          const next = [...editingDish.ingredients];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setEditingDish({ ...editingDish, ingredients: next });
                        }}
                        className="col-span-5 px-2.5 py-1.5 rounded-xl border border-stone-200 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="用量"
                        value={ing.amount}
                        onChange={(e) => {
                          const next = [...editingDish.ingredients];
                          next[idx] = { ...next[idx], amount: Number(e.target.value) || 0 };
                          setEditingDish({ ...editingDish, ingredients: next });
                        }}
                        className="col-span-2 px-2 py-1.5 rounded-xl border border-stone-200 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="单位(g/个)"
                        value={ing.unit}
                        onChange={(e) => {
                          const next = [...editingDish.ingredients];
                          next[idx] = { ...next[idx], unit: e.target.value };
                          setEditingDish({ ...editingDish, ingredients: next });
                        }}
                        className="col-span-2 px-2 py-1.5 rounded-xl border border-stone-200 text-xs"
                      />
                      <select
                        value={ing.store || '山姆'}
                        onChange={(e) => {
                          const next = [...editingDish.ingredients];
                          next[idx] = {
                            ...next[idx],
                            store: e.target.value,
                            category: e.target.value === '山姆' ? '肉禽硬货' : '鲜蔬豆品'
                          };
                          setEditingDish({ ...editingDish, ingredients: next });
                        }}
                        className="col-span-2 px-2 py-1.5 rounded-xl border border-stone-200 text-xs font-bold bg-white"
                      >
                        <option value="山姆">山姆</option>
                        <option value="盒马">盒马</option>
                        <option value="自备">自备</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          const next = editingDish.ingredients.filter((_, i) => i !== idx);
                          setEditingDish({ ...editingDish, ingredients: next });
                        }}
                        className="col-span-1 text-stone-400 hover:text-red-500 flex justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 大厨食谱/视频外链 */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  大厨做菜视频/食谱链接（选填，留空也会自动生成下厨房 & B站大厨教学直达按钮）：
                </label>
                <input
                  type="url"
                  placeholder="https://www.bilibili.com/video/... 或 下厨房/小红书链接"
                  value={editingDish.chefUrl || ''}
                  onChange={(e) => setEditingDish({ ...editingDish, chefUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs"
                />
              </div>

              {/* 分步做法与叮嘱 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    大厨分步做法（发给阿姨参考）：
                  </label>
                  <textarea
                    rows={3}
                    value={editingDish.steps || ''}
                    onChange={(e) => setEditingDish({ ...editingDish, steps: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs leading-relaxed"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    孕期红线叮嘱 & 一次做饭管两顿建议：
                  </label>
                  <textarea
                    rows={3}
                    value={editingDish.nannyNote || ''}
                    onChange={(e) =>
                      setEditingDish({ ...editingDish, nannyNote: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs leading-relaxed"
                  />
                </div>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-stone-50 border-t border-stone-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingDish(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-white border border-stone-200 text-stone-600 cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-rosewarm-500 hover:bg-rosewarm-600 text-white shadow-sm cursor-pointer"
              >
                保存菜谱修改
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
