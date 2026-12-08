import React, { useState, useEffect, useRef } from 'react';
import {
  Lock,
  Unlock,
  RefreshCw,
  Flame,
  Droplets,
  Clock,
  ChefHat,
  Edit3,
  Ban,
  Trash2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

/**
 * Apple 2024 "Let Loose" 艺术彩带风格 · 单菜槽位卡片（支持触摸/鼠标单侧左滑删除菜品，含锁菜状态）
 */
const SLOT_STYLE_MAP = {
  meat: {
    pillBg: 'bg-gradient-to-r from-[#FFF0EC] to-[#FFE4EE] text-[#C84332] border-[#F8C8C0]',
    accentBar: 'from-[#F26444] to-[#EC4899]',
    shortTitle: '🥩 一荤 · 主荤',
    fullTitle: '🥩 一荤 · 补铁核心主荤'
  },
  semi: {
    pillBg: 'bg-gradient-to-r from-[#ECF6FF] to-[#E6F9F5] text-[#1E6FB8] border-[#BCE0FD]',
    accentBar: 'from-[#2F88FF] to-[#14B8A6]',
    shortTitle: '🦐 一半荤 · 水产豆蛋',
    fullTitle: '🦐 一半荤 · 水产豆蛋'
  },
  veg: {
    pillBg: 'bg-gradient-to-r from-[#EAFAF1] to-[#F2FCE8] text-[#1D8348] border-[#B7EBC6]',
    accentBar: 'from-[#2ECC71] to-[#84CC16]',
    shortTitle: '🥬 一素 · 时蔬',
    fullTitle: '🥬 一素 · 时令高钙绿叶'
  },
  soup: {
    pillBg: 'bg-gradient-to-r from-[#FFF8E7] to-[#FFF1E6] text-[#B96810] border-[#F9DCA6]',
    accentBar: 'from-[#F5B041] to-[#F97316]',
    shortTitle: '🍲 一汤 · 靓汤',
    fullTitle: '🍲 一汤 · 滋补靓汤'
  },
  extra: {
    pillBg: 'bg-gradient-to-r from-[#F5F3FF] to-[#FCE7F3] text-[#7C3AED] border-[#DDD6FE]',
    accentBar: 'from-[#8B5CF6] to-[#EC4899]',
    shortTitle: '✨ 加菜 · 特色菜',
    fullTitle: '✨ 营养加菜 / 特色菜'
  }
};

function getBadgeStyle(badgeText = '') {
  if (badgeText.includes('补铁')) {
    return 'bg-[#FFF0EE] text-[#C84332] border-[#FAD1CC]';
  }
  if (badgeText.includes('高钙')) {
    return 'bg-[#EDFAF4] text-[#1E7E52] border-[#C1EBD4]';
  }
  if (badgeText.includes('开胃')) {
    return 'bg-[#F6EEFF] text-[#7A3EB8] border-[#DEC8FA]';
  }
  return 'bg-[#FFF8E7] text-[#B76E14] border-[#F7DFA8]';
}

export default function DishSlotCard({
  dayIndex,
  dayKey,
  dayLabel,
  mealKey,
  mealData,
  isLocked,
  isSwapping,
  forceExpanded = false,
  onToggleLock,
  onSwapDish,
  onDeleteDishSlot,
  onOpenPicker,
  onOpenDetail,
  onEditDish,
  onQuickBlacklist
}) {
  const [expanded, setExpanded] = useState(false);

  // 单侧左滑露出红色「删除」按钮状态
  const [swipeOffset, setSwipeOffset] = useState(0); // 0 或 -76
  const dragStartXRef = useRef(null);
  const dragStartYRef = useRef(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    setExpanded(Boolean(forceExpanded));
  }, [forceExpanded]);

  const dish = mealData?.dish;
  if (!dish) return null;

  const isExtraSlot = String(mealKey || '').startsWith('extra_');
  const slotConfig = isExtraSlot
    ? SLOT_STYLE_MAP.extra
    : SLOT_STYLE_MAP[mealKey] || SLOT_STYLE_MAP.meat;

  const nutritionBadges =
    Array.isArray(dish.nutritionBadges) && dish.nutritionBadges.length > 0
      ? dish.nutritionBadges
      : [
          ...(dish.ironMg >= 4.5 ? ['🩸 高能补铁'] : []),
          ...(dish.calciumMg >= 180 ? ['🦴 高钙好吸收'] : []),
          ...((dish.category || '').includes('开胃') ? ['🌶️ 开胃解馋'] : [])
        ];

  const stores = Array.from(
    new Set((dish.ingredients || []).map((i) => i.store).filter((s) => s === '山姆' || s === '盒马'))
  );

  const isAppetizer =
    (dish.category || '').includes('开胃') || (dish.groupBadge || '').includes('🌶️');
  const displayShortTitle =
    mealKey === 'semi' && isAppetizer ? '🌶️ 一半荤 · 开胃' : slotConfig.shortTitle;
  const displayFullTitle =
    mealKey === 'semi' && isAppetizer ? '🌶️ 一半荤 · 开胃下饭' : slotConfig.fullTitle;

  // 触摸左滑事件处理
  const handleTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    dragStartXRef.current = touch.clientX;
    dragStartYRef.current = touch.clientY;
    isDraggingRef.current = true;
  };

  const handleTouchMove = (e) => {
    if (!isDraggingRef.current || dragStartXRef.current === null) return;
    const touch = e.touches?.[0];
    if (!touch) return;
    const deltaX = touch.clientX - dragStartXRef.current;
    const deltaY = Math.abs(touch.clientY - (dragStartYRef.current || 0));

    // 若垂直滚动幅度大于水平滑动，则不拦截页面滚动
    if (deltaY > Math.abs(deltaX) && Math.abs(deltaX) < 18) return;

    if (deltaX < -24) {
      setSwipeOffset(-74);
    } else if (deltaX > 20) {
      setSwipeOffset(0);
    }
  };

  const handleTouchEnd = () => {
    isDraggingRef.current = false;
    dragStartXRef.current = null;
    dragStartYRef.current = null;
  };

  // 鼠标按住左滑支持（方便电脑端同样可以单侧滑动删除）
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    dragStartXRef.current = e.clientX;
    isDraggingRef.current = true;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || dragStartXRef.current === null) return;
    const deltaX = e.clientX - dragStartXRef.current;
    if (deltaX < -30) {
      setSwipeOffset(-74);
    } else if (deltaX > 24) {
      setSwipeOffset(0);
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
    dragStartXRef.current = null;
  };

  const handleConfirmDelete = (e) => {
    e.stopPropagation();
    setSwipeOffset(0);
    if (onDeleteDishSlot) {
      onDeleteDishSlot({
        dayIndex,
        dayKey,
        dayLabel,
        mealKey,
        dishName: dish.name
      });
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl select-none">
      {/* 右侧底层：单侧左滑露出的红色「删除」动作区（即使已锁定也可左滑删除） */}
      <div className="absolute inset-y-0 right-0 w-[74px] bg-gradient-to-r from-[#EF4444] to-[#E11D48] rounded-r-2xl flex items-center justify-center z-0">
        <button
          type="button"
          onClick={handleConfirmDelete}
          className="w-full h-full flex flex-col items-center justify-center gap-1 text-white font-extrabold text-[11px] cursor-pointer hover:bg-black/10 transition-colors"
          title="从当日菜单中删除此菜品"
        >
          <Trash2 className="w-4 h-4" />
          <span>删除</span>
        </button>
      </div>

      {/* 前景主卡片：随左滑手势平滑左移 */}
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          transform: `translateX(${swipeOffset}px)`,
          transition: 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)'
        }}
        className={`relative z-10 overflow-hidden rounded-2xl border p-3 ${
          isLocked
            ? 'bg-gradient-to-br from-[#FFFDF7] to-[#FFF6E5] border-[#F2C97D] shadow-[0_4px_14px_rgba(245,158,11,0.10)]'
            : 'bg-white hover:bg-white border-[#ECEAE4] hover:border-[#D8D4CA] shadow-[0_2px_10px_rgba(0,0,0,0.02)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.05)]'
        }`}
      >
        {/* 左侧艺术彩带装饰细条 */}
        <div
          className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b ${
            mealKey === 'semi' && isAppetizer
              ? 'from-[#9333EA] to-[#EC4899]'
              : slotConfig.accentBar
          }`}
        />

        {/* 第 1 行：艺术彩带胶囊角标 + 右侧灵动按钮 */}
        <div className="flex items-center justify-between gap-1.5 pl-1.5">
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-tight border whitespace-nowrap ${
              mealKey === 'semi' && isAppetizer
                ? 'bg-gradient-to-r from-[#F6EEFF] to-[#FCEEF8] text-[#7A3EB8] border-[#DEC8FA]'
                : slotConfig.pillBg
            }`}
          >
            {displayShortTitle}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            {/* 锁菜按钮 */}
            <button
              type="button"
              onClick={() => onToggleLock(dayKey, mealKey)}
              title={isLocked ? '已锁定（左滑可删除此菜，点击可解锁）' : '锁定此菜'}
              className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-all cursor-pointer ${
                isLocked
                  ? 'bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white shadow-2xs'
                  : 'bg-[#F4F3EF] hover:bg-[#FFF3DA] text-[#78756E] hover:text-[#D97706]'
              }`}
            >
              {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
            </button>

            {/* 同类别随机换一换 */}
            <button
              type="button"
              disabled={isLocked || isSwapping}
              onClick={() => onSwapDish({ dayIndex, dayKey, dayLabel, mealKey })}
              title={isLocked ? '已锁定（可左滑删除或先解锁）' : '同类别换一换'}
              className={`inline-flex items-center gap-0.5 px-2 h-6 rounded-full text-[10px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                isLocked
                  ? 'bg-[#F5F5F7] text-[#C7C7CC] cursor-not-allowed'
                  : 'bg-[#FFF0EC] hover:bg-gradient-to-r hover:from-[#F26444] hover:to-[#EC4899] text-[#D94840] hover:text-white border border-[#FAD1C8]'
              }`}
            >
              <RefreshCw className={`w-2.5 h-2.5 ${isSwapping ? 'animate-spin' : ''}`} />
              <span>换</span>
            </button>

            {/* 重新编辑菜品按钮（支持随时修改已添加的菜品或任意菜品） */}
            {onEditDish && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditDish(dish);
                }}
                title="重新编辑此菜品（修改菜名、山姆/盒马食材克重或大厨做法）"
                className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#F3E8FF] hover:bg-[#7C3AED] text-[#7C3AED] hover:text-white transition-all cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
              </button>
            )}

            {/* 展开侧滑删除抽屉快捷开关（兼顾手机左滑与电脑点击滑出删除） */}
            <button
              type="button"
              onClick={() => setSwipeOffset((prev) => (prev === 0 ? -74 : 0))}
              title="左滑或点击滑出删除按钮"
              className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-all cursor-pointer ${
                swipeOffset < 0
                  ? 'bg-[#E11D48] text-white shadow-2xs'
                  : 'bg-[#F4F3EF] hover:bg-[#FFE4E6] text-[#78756E] hover:text-[#E11D48]'
              }`}
            >
              <Trash2 className="w-3 h-3" />
            </button>

            {/* 展开 / 收起更多操作按钮 */}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              title={expanded ? '收起详情与更多操作' : '展开食材、自选与拉黑操作'}
              className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-all cursor-pointer ${
                expanded
                  ? 'bg-gradient-to-r from-[#3B82F6] to-[#6366F1] text-white shadow-2xs'
                  : 'bg-[#F4F3EF] hover:bg-[#E8E6DF] text-[#6E6E73]'
              }`}
            >
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* 第 2 行：菜名排版 */}
        <div
          onClick={() => {
            if (swipeOffset < 0) {
              setSwipeOffset(0);
              return;
            }
            onOpenDetail && onOpenDetail(dish, `${dayLabel} · ${displayFullTitle}`);
          }}
          className="mt-2 pl-1.5 cursor-pointer group/title"
        >
          <h4 className="text-[13.5px] sm:text-[14px] font-bold text-[#1D1D1F] group-hover/title:text-[#E85D4A] transition-colors leading-snug tracking-tight line-clamp-2">
            {dish.name}
          </h4>
        </div>

        {/* 第 3 行：柔和果彩营养标签 + 商超微标 + 左滑提示 */}
        <div className="flex flex-wrap items-center justify-between gap-1 mt-2 pl-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {nutritionBadges.map((badge) => (
              <span
                key={badge}
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border whitespace-nowrap ${getBadgeStyle(
                  badge
                )}`}
              >
                {badge}
              </span>
            ))}

            {stores.map((st) => (
              <span
                key={st}
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md whitespace-nowrap border ${
                  st === '山姆'
                    ? 'bg-[#EEF5FF] text-[#1D63B8] border-[#C9E0FF]'
                    : 'bg-[#ECFAF5] text-[#18795B] border-[#BEEAD9]'
                }`}
              >
                {st}
              </span>
            ))}
          </div>
          {isLocked && swipeOffset === 0 && (
            <span className="text-[9.5px] text-[#B76E14] font-semibold opacity-80">
              « 左滑可删
            </span>
          )}
        </div>

        {/* 折叠详情区 */}
        {expanded && (
          <div className="mt-2.5 pt-2.5 pl-1.5 border-t border-dashed border-[#E6E4DD] space-y-2 animate-in fade-in duration-150">
            {/* 食材配比 */}
            <div className="text-[11px] text-[#5A5853] leading-relaxed bg-[#FAF8F5] rounded-xl p-2 border border-[#EFECE6]">
              <span className="font-bold text-[#1D1D1F]">食材配比：</span>
              {(dish.ingredients || []).map((i) => `${i.name}${i.amount}${i.unit}`).join('、')}
            </div>

            {/* 铁 / 钙 / 耗时数值行 */}
            <div className="flex items-center justify-between text-[11px] font-bold px-0.5">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-0.5 text-[#C84332] bg-[#FFF0EE] px-1.5 py-0.5 rounded whitespace-nowrap">
                  <Flame className="w-3 h-3" />
                  铁 {dish.ironMg}mg
                </span>
                <span className="inline-flex items-center gap-0.5 text-[#1E7E52] bg-[#EDFAF4] px-1.5 py-0.5 rounded whitespace-nowrap">
                  <Droplets className="w-3 h-3" />
                  钙 {dish.calciumMg}mg
                </span>
              </div>
              <span className="text-[10px] font-normal text-[#86868B] inline-flex items-center gap-0.5 whitespace-nowrap">
                <Clock className="w-3 h-3" />
                {dish.prepTimeMinutes || 20}m
              </span>
            </div>

            {/* 展开态操作栏：替换 | 编辑菜谱 | 拉黑 | 删除 | 做法 */}
            <div className="grid grid-cols-5 gap-1 pt-0.5">
              <button
                type="button"
                disabled={isLocked}
                onClick={() =>
                  onOpenPicker &&
                  onOpenPicker({
                    dayIndex,
                    dayKey,
                    dayLabel,
                    mealKey,
                    currentDishId: dish.id
                  })
                }
                className={`inline-flex items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  isLocked
                    ? 'bg-[#F5F5F7] text-[#C7C7CC] cursor-not-allowed'
                    : 'bg-[#EEF5FF] hover:bg-[#2B7CD3] text-[#1D63B8] hover:text-white'
                }`}
              >
                <RefreshCw className="w-2.5 h-2.5 shrink-0" />
                <span>换菜</span>
              </button>

              <button
                type="button"
                onClick={() => onEditDish && onEditDish(dish)}
                className="inline-flex items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-bold whitespace-nowrap bg-[#F3E8FF] hover:bg-[#7C3AED] text-[#7C3AED] hover:text-white transition-colors cursor-pointer"
              >
                <Edit3 className="w-2.5 h-2.5 shrink-0" />
                <span>编辑</span>
              </button>

              <button
                type="button"
                disabled={isLocked}
                onClick={() => onQuickBlacklist && onQuickBlacklist(dish)}
                className={`inline-flex items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  isLocked
                    ? 'bg-[#F5F5F7] text-[#C7C7CC] cursor-not-allowed'
                    : 'bg-[#FFF0EE] hover:bg-[#D94840] text-[#C84332] hover:text-white'
                }`}
              >
                <Ban className="w-2.5 h-2.5 shrink-0" />
                <span>拉黑</span>
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="inline-flex items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-bold whitespace-nowrap bg-[#FFE4E6] hover:bg-[#E11D48] text-[#E11D48] hover:text-white transition-colors cursor-pointer"
              >
                <Trash2 className="w-2.5 h-2.5 shrink-0" />
                <span>删除</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onOpenDetail && onOpenDetail(dish, `${dayLabel} · ${displayFullTitle}`)
                }
                className="inline-flex items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-[10px] font-bold whitespace-nowrap bg-[#FFF8E7] hover:bg-[#F59E0B] text-[#B76E14] hover:text-white transition-colors cursor-pointer"
              >
                <ChefHat className="w-2.5 h-2.5 shrink-0" />
                <span>做法</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
