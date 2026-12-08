import React from 'react';
import {
  X,
  Flame,
  Droplets,
  Clock,
  Sparkles,
  ChefHat,
  ShoppingBag,
  UtensilsCrossed,
  ExternalLink,
  BookOpen,
  Edit3,
  Ban
} from 'lucide-react';
import { getChefLinks } from './DishLibraryManager';

/**
 * 菜品详情弹窗：
 * 展示 2 人（孕妇+妈妈）中晚两顿精准食材用量、山姆/盒马归属、一次做饭管两顿统筹指南、分步做法、大厨教学外链、重新编辑菜谱与快捷拉黑
 */
export default function DishDetailModal({
  dish,
  slotTitle,
  onClose,
  onEditDish,
  onBlacklistDish
}) {
  if (!dish) return null;

  const links = getChefLinks(dish);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full border border-rosewarm-100 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 顶部暖色渐变头 */}
        <div className="bg-gradient-to-r from-rosewarm-50 via-amber-50/60 to-rosewarm-50 p-5 border-b border-rosewarm-100 flex items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              {slotTitle && (
                <span className="inline-block text-xs font-bold text-rosewarm-600 bg-white px-2.5 py-0.5 rounded-full border border-rosewarm-200">
                  {slotTitle}
                </span>
              )}
              {(dish.nutritionBadges || []).map((b) => (
                <span
                  key={b}
                  className="inline-block text-[11px] font-bold text-stone-700 bg-white/90 px-2 py-0.5 rounded-full border border-stone-200"
                >
                  {b}
                </span>
              ))}
            </div>
            <h3 className="text-lg font-extrabold text-stone-800">{dish.name}</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              {dish.category} · 约 {dish.prepTimeMinutes || 25} 分钟 · 孕妇+妈妈 2人中晚两顿份量
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onEditDish && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditDish(dish);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#EC4899] text-white text-xs font-extrabold shadow-xs hover:opacity-95 cursor-pointer"
                title="重新编辑这道菜的名称、食材克重、山姆/盒马归属或做法步骤"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>重新编辑</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-stone-500 hover:text-stone-800 flex items-center justify-center border border-stone-200/80 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 内容区 */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* 大厨做菜视频 & 图文直达链接栏 */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-stone-50 border border-stone-200/80">
            <span className="text-xs font-bold text-stone-700">👨‍🍳 大厨做菜教学直达：</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {links.customUrl && (
                <a
                  href={links.customUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-rosewarm-500 text-white hover:bg-rosewarm-600"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>专属大厨链接</span>
                </a>
              )}
              <a
                href={links.xiachufangUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200"
              >
                <BookOpen className="w-3 h-3" />
                <span>下厨房图文步骤</span>
              </a>
              <a
                href={links.bilibiliChefUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200"
              >
                <ExternalLink className="w-3 h-3" />
                <span>B站大厨视频</span>
              </a>
            </div>
          </div>
          {/* 营养指标 */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-rosewarm-50/70 border border-rosewarm-100 p-3 text-center">
              <div className="text-[11px] text-rosewarm-600 font-medium flex items-center justify-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                含铁量
              </div>
              <div className="text-lg font-extrabold text-rosewarm-700 mt-0.5">{dish.ironMg} mg</div>
            </div>
            <div className="rounded-2xl bg-teal-50/70 border border-teal-100 p-3 text-center">
              <div className="text-[11px] text-teal-700 font-medium flex items-center justify-center gap-1">
                <Droplets className="w-3.5 h-3.5" />
                含钙量
              </div>
              <div className="text-lg font-extrabold text-teal-800 mt-0.5">{dish.calciumMg} mg</div>
            </div>
            <div className="rounded-2xl bg-amber-50/70 border border-amber-100 p-3 text-center">
              <div className="text-[11px] text-amber-700 font-medium flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                备餐耗时
              </div>
              <div className="text-lg font-extrabold text-amber-800 mt-0.5">
                {dish.prepTimeMinutes || 25} min
              </div>
            </div>
          </div>

          {/* 一次做饭管两顿统筹指南 */}
          {dish.twoMealGuide && (
            <div className="rounded-2xl bg-teal-50/70 border border-teal-200/80 p-3.5 flex items-start gap-2.5">
              <UtensilsCrossed className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
              <div className="text-xs text-teal-900 leading-relaxed">
                <strong className="font-bold">「一次做饭管两顿」统筹指南：</strong>
                {dish.twoMealGuide}
              </div>
            </div>
          )}

          {/* 食材明细与商超来源 */}
          <div>
            <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ShoppingBag className="w-3.5 h-3.5 text-rosewarm-500" />
              2人中晚两顿精准食材用量（山姆 vs 盒马）
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(dish.ingredients || []).map((ing, i) => (
                <div
                  key={`${ing.name}-${i}`}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-stone-50 border border-stone-200/60 text-xs"
                >
                  <span className="font-medium text-stone-700">{ing.name}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="font-bold text-stone-800">
                      {ing.amount}
                      {ing.unit}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                        ing.store === '山姆'
                          ? 'bg-blue-50 text-blue-700'
                          : ing.store === '盒马'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-stone-200/70 text-stone-600'
                      }`}
                    >
                      {ing.store}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 烹饪步骤 */}
          <div>
            <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <ChefHat className="w-3.5 h-3.5 text-rosewarm-500" />
              分步家常做法（全熟 · 少油 · 控糖）
            </h4>
            <div className="text-xs sm:text-sm text-stone-600 leading-relaxed bg-stone-50/80 rounded-2xl p-3.5 border border-stone-200/60 whitespace-pre-line">
              {dish.steps}
            </div>
          </div>

          {/* 孕期红线叮嘱 */}
          {dish.nannyNote && (
            <div className="rounded-2xl bg-amber-50/90 border border-amber-200/80 p-3.5 flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-900 leading-relaxed">
                <strong className="font-bold">孕期烹饪红线 & 阿姨叮嘱：</strong>
                {dish.nannyNote}
              </div>
            </div>
          )}

          {/* 底部拉黑快捷操作 */}
          {onBlacklistDish && (
            <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
              <span className="text-[11px] text-stone-400">
                老婆/丈母娘不喜欢，或阿姨做得不好吃？
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onBlacklistDish(dish, '老婆孕期闻不惯/不爱吃');
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-600 text-red-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>不爱吃·拉黑菜/食材</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onBlacklistDish(dish, '阿姨做得不好吃');
                    onClose();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-stone-100 hover:bg-stone-800 text-stone-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>阿姨做不好·拉黑</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
