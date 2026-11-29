import React, { useState, useEffect, useMemo } from 'react';
import { Ban, X, Check, AlertTriangle, Plus } from 'lucide-react';

const BLACKLIST_REASONS = [
  '老婆孕期闻不惯/不爱吃',
  '丈母娘筛选剔除',
  '阿姨做得不好吃',
  '近期吃腻了暂停排菜'
];

/**
 * 从菜品原始食材名称中提取干净的核心食材词（如 "盒马散养黑猪鲜猪肝（山姆无鲜猪肝）" -> "猪肝"）
 */
export function extractCleanIngredientOption(rawName = '') {
  const noParen = String(rawName).replace(/（.*?）|\(.*?\)/g, '').trim();
  const stripped = noParen
    .replace(
      /^(山姆|盒马)(Member's Mark|散养黑猪|散养|精选去脂|精选|澳洲谷饲|澳洲|有机|手工|日日鲜|鲜活|冰鲜|手剥|温县|迁西去壳|水发东北|水发)?/g,
      ''
    )
    .trim();

  // 如果包含顿号或“与”，拆分为独立食材候选
  const parts = stripped
    .split(/[、与和及]/)
    .map((s) => s.trim())
    .filter((s) => s && !/^(生姜|小葱|葱姜|蒜|低钠生抽|老抽|冰糖|食盐|淀粉|料酒)/.test(s));

  return parts.length > 0 ? parts : [stripped || noParen];
}

export default function BlacklistConfirmModal({
  dish,
  initialReason = '',
  onClose,
  onConfirm // ({ dishId, reason, rejectedIngredients })
}) {
  const [selectedReason, setSelectedReason] = useState(
    initialReason || BLACKLIST_REASONS[0]
  );
  const [customReason, setCustomReason] = useState('');
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [extraIngredientInput, setExtraIngredientInput] = useState('');

  useEffect(() => {
    if (dish) {
      setSelectedReason(initialReason || BLACKLIST_REASONS[0]);
      setCustomReason('');
      setSelectedIngredients([]);
      setExtraIngredientInput('');
    }
  }, [dish, initialReason]);

  // 提取这道菜中可供勾选拒绝的核心食材列表
  const candidateIngredients = useMemo(() => {
    if (!dish) return [];
    const set = new Set();
    (dish.ingredients || []).forEach((ing) => {
      if (ing.store === '自备' || ing.category === '调味辅料') return;
      extractCleanIngredientOption(ing.name).forEach((item) => {
        if (item) set.add(item);
      });
    });
    return Array.from(set);
  }, [dish]);

  if (!dish) return null;

  const toggleIngredient = (ingName) => {
    setSelectedIngredients((prev) =>
      prev.includes(ingName) ? prev.filter((i) => i !== ingName) : [...prev, ingName]
    );
  };

  const handleAddExtraIngredient = () => {
    const clean = extraIngredientInput.trim();
    if (!clean) return;
    if (!selectedIngredients.includes(clean)) {
      setSelectedIngredients((prev) => [...prev, clean]);
    }
    setExtraIngredientInput('');
  };

  const handleSubmit = () => {
    const finalReason = customReason.trim() || selectedReason;
    const extraClean = extraIngredientInput.trim();
    const finalRejectedIngredients = extraClean
      ? Array.from(new Set([...selectedIngredients, extraClean]))
      : selectedIngredients;

    onConfirm({
      dishId: dish.id,
      reason: finalReason,
      rejectedIngredients: finalRejectedIngredients
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/45 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full border border-red-100 shadow-2xl p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 头部 */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <Ban className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-stone-800">
                拒绝「{dish.name}」并移入黑名单
              </h3>
              <p className="text-xs text-stone-500">
                拉黑后将立即为您自动替换新菜，且支持同步拉黑不爱吃的食材
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. 选择拒绝菜品原因 */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-stone-700 block">
            1. 请选择拒绝原因：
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
            placeholder="或补充备注原因（如：孕吐反应闻不了、太油腻）..."
            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-red-400"
          />
        </div>

        {/* 2. 可选：同时拒绝该菜品中的某种食材（后续凡含该食材的菜均不再推荐） */}
        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-2.5">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-extrabold text-amber-950">
                2. 是否同时拒绝里面的某种食材？（可选）
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5">
                勾选后将记入<strong>「食材黑名单」</strong>，后续所有包含该食材的菜品将<strong>一律不再考虑推荐</strong>：
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {candidateIngredients.map((ingName) => {
              const checked = selectedIngredients.includes(ingName);
              return (
                <button
                  key={ingName}
                  type="button"
                  onClick={() => toggleIngredient(ingName)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    checked
                      ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                      : 'bg-white text-stone-700 border-amber-300 hover:border-red-400'
                  }`}
                >
                  {checked && <Check className="w-3 h-3" />}
                  <span>🚫 拒吃：{ingName}</span>
                </button>
              );
            })}
          </div>

          {/* 额外手动输入其他想顺便拉黑的食材关键词 */}
          <div className="flex items-center gap-1.5 pt-1">
            <input
              type="text"
              value={extraIngredientInput}
              onChange={(e) => setExtraIngredientInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddExtraIngredient();
                }
              }}
              placeholder="也可直接输入不吃的食材名（如：猪肝、春笋、香菜）..."
              className="flex-1 px-2.5 py-1.5 rounded-xl border border-amber-200 bg-white text-xs focus:outline-none focus:border-red-400"
            />
            <button
              type="button"
              onClick={handleAddExtraIngredient}
              disabled={!extraIngredientInput.trim()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>添加食材</span>
            </button>
          </div>

          {selectedIngredients.length > 0 && (
            <div className="text-[11px] font-bold text-red-700 bg-red-50 px-2.5 py-1.5 rounded-xl border border-red-200">
              已勾选永久拒吃食材：{selectedIngredients.join('、')}（含以上食材的所有菜品将自动屏蔽）
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-stone-100 text-stone-600 hover:bg-stone-200 cursor-pointer"
          >
            取消
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#E11D48] to-[#EA580C] hover:opacity-95 text-white shadow-sm cursor-pointer"
          >
            {selectedIngredients.length > 0
              ? `确认拉黑此菜 + 屏蔽 ${selectedIngredients.length} 种食材`
              : '仅拉黑此菜品并换菜'}
          </button>
        </div>
      </div>
    </div>
  );
}
