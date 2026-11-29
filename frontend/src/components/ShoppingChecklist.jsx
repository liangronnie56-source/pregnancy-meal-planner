import React, { useState } from 'react';
import {
  ShoppingBag,
  Copy,
  Check,
  Trash2,
  PackageCheck,
  CalendarClock,
  Truck,
  Sparkles,
  CheckSquare,
  Square
} from 'lucide-react';

/**
 * 第二个核心模块：「反推采购下单 Checklist」（山姆 vs 盒马分流）
 * 1. 山姆采购区：按“周2次分批备肉”逻辑（第一批：周日买周一至周三肉禽硬货；第二批：周三晚买周四至周五肉禽硬货）
 * 2. 盒马每日鲜菜区：按“T-1 每日买鲜菜”反推日历（周日晚买周一 ... 周四晚买周五）展示每天需下单的蔬菜/豆制品/鲜活水产
 * 3. 实用交互：勾选状态同步（本地+后端双持久化）+ 一键复制文本清单（支持整周复制、单批山姆复制、单日盒马复制）
 */
export default function ShoppingChecklist({
  shoppingData,
  onToggleItem,
  onClearAllChecked,
  onCopySuccess
}) {
  const [copiedKey, setCopiedKey] = useState(null);
  const [activeHemaDay, setActiveHemaDay] = useState('all'); // 'all' 或 'mon'..'fri'
  const [hideChecked, setHideChecked] = useState(false);

  const samBatches = shoppingData?.samBatches || [];
  const hemaDailyCalendar = shoppingData?.hemaDailyCalendar || [];
  const totalCount = shoppingData?.totalCount || 0;
  const checkedCount = shoppingData?.checkedCount || 0;
  const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  // 通用复制到剪贴板辅助函数
  const copyTextToClipboard = async (text, key, label) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2500);
      if (onCopySuccess) {
        onCopySuccess(`已复制「${label}」到剪贴板，可直接粘贴发微信或去 App 搜索下单！`);
      }
    } catch {
      if (onCopySuccess) {
        onCopySuccess('复制失败，请手动长按选择复制', 'error');
      }
    }
  };

  // 格式化单批山姆文本清单
  const formatSamBatchText = (batch) => {
    const lines = [
      `🛒【山姆极速达 · ${batch.batchTitle}】`,
      `${batch.orderTimeLabel}`,
      `------------------------`
    ];
    batch.items.forEach((item, idx) => {
      const status = item.checked ? '✅[已备]' : '⬜';
      const usedDays = Array.from(new Set(item.usedIn.map((u) => `${u.dayLabel}${u.dishName}`))).join(' / ');
      lines.push(`${idx + 1}. ${status} ${item.name}：${item.totalAmount}${item.unit} （用于：${usedDays}）`);
    });
    return lines.join('\n');
  };

  // 格式化单日盒马 T-1 晚间必买清单
  const formatHemaDayText = (dayCard) => {
    const lines = [
      `🥬【盒马鲜生 · ${dayCard.orderNightLabel}】`,
      `🍽️ 次日（${dayCard.dayLabel}）三菜一汤：${dayCard.dishesSummary.join(' + ')}`,
      `------------------------`
    ];
    dayCard.items.forEach((item, idx) => {
      const status = item.checked ? '✅[已买]' : '⬜';
      const dishes = Array.from(new Set(item.usedIn.map((u) => u.dishName))).join('、');
      lines.push(`${idx + 1}. ${status} ${item.name}：${item.totalAmount}${item.unit} （${dishes}）`);
    });
    return lines.join('\n');
  };

  // 格式化全周完整山姆+盒马采购总清单
  const formatFullWeekText = () => {
    const sections = [
      `🤰【好孕食光 · 周一至周五反推采购总清单】`,
      `（均按孕妇+妈妈 2人中晚两顿精准克重汇总）\n`,
      `====================`,
      `🥩 一、山姆会员店（周2次分批备肉）`,
      `====================`
    ];
    samBatches.forEach((b) => {
      sections.push(formatSamBatchText(b));
      sections.push('');
    });
    sections.push(`====================`);
    sections.push(`🥬 二、盒马鲜生（T-1 每日晚间买次日鲜菜）`);
    sections.push(`====================`);
    hemaDailyCalendar.forEach((d) => {
      sections.push(formatHemaDayText(d));
      sections.push('');
    });
    return sections.join('\n');
  };

  const visibleHemaDays =
    activeHemaDay === 'all'
      ? hemaDailyCalendar
      : hemaDailyCalendar.filter((d) => d.dayKey === activeHemaDay);

  return (
    <div className="space-y-6">
      {/* 顶部采购总进度与全局操作栏 (Apple 2024 Let Loose 艺术渐变风格) */}
      <section className="relative overflow-hidden bg-white/95 rounded-[28px] border border-[#EAE6DF] shadow-[0_4px_20px_rgba(0,0,0,0.03)] p-5 sm:p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#3B82F6] via-[#22C55E] via-[#F59E0B] to-[#F43F5E]" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#3B82F6] via-[#14B8A6] to-[#22C55E] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(59,130,246,0.28)] shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1D1D1F]">
                  🛒 反推外卖下单日历（山姆 vs 盒马分流）
                </h2>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#EEF5FF] to-[#EDFAF4] text-[#1D63B8] border border-[#C9E0FF]">
                  已购 {checkedCount} / {totalCount} ({progressPct}%)
                </span>
              </div>
              <p className="text-xs text-[#6E6A63] mt-1">
                所有肉禽类优先<strong>山姆周 2 次分批备货</strong>；时令绿叶、豆制品与鲜活水产按<strong>盒马 T-1 晚间买次日鲜菜</strong>反推
              </p>
            </div>
          </div>

          {/* 右侧操作按钮组 */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setHideChecked((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                hideChecked
                  ? 'bg-gradient-to-r from-[#3B82F6] to-[#6366F1] text-white border-transparent'
                  : 'bg-[#FAF8F5] hover:bg-[#F2EFE9] text-[#5A5853] border-[#E5E0D8]'
              }`}
            >
              <PackageCheck className="w-3.5 h-3.5" />
              <span>{hideChecked ? '显示全部项' : '隐藏已购项'}</span>
            </button>

            {checkedCount > 0 && (
              <button
                type="button"
                onClick={onClearAllChecked}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-xs font-bold bg-[#FFF0EE] hover:bg-[#FFD9D4] text-[#C84332] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>重置勾选</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => copyTextToClipboard(formatFullWeekText(), 'full-week', '整周山姆+盒马采购总清单')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-gradient-to-r from-[#F97316] via-[#F43F5E] to-[#8B5CF6] hover:opacity-95 text-white shadow-[0_4px_12px_rgba(244,63,94,0.28)] transition-all cursor-pointer"
            >
              {copiedKey === 'full-week' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'full-week' ? '已复制全周清单' : '一键复制全周总清单'}</span>
            </button>
          </div>
        </div>

        {/* 采购进度条 */}
        <div className="mt-4 w-full h-2 bg-[#F2EFE9] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#22C55E] via-[#F59E0B] to-[#3B82F6] rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      {/* ================================================================= */}
      {/* 第一区：山姆采购区（按“周2次分批备肉”逻辑展示） */}
      {/* ================================================================= */}
      <section className="bg-white rounded-[28px] border border-[#E5E5EA] shadow-[0_2px_16px_rgba(0,0,0,0.03)] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F0F0F5]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#4A5D73] text-white font-semibold text-xs flex items-center justify-center shrink-0">
              山姆
            </div>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
                  山姆会员店采购区 · 周 2 次分批备肉
                </h3>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F0F3F6] text-[#4A5D73] border border-[#DCE3EB]">
                  所有肉禽优先山姆
                </span>
              </div>
              <p className="text-xs text-[#6E6E73] mt-0.5">
                自动汇总需在山姆极速达下单的牛腩、牛柳、牛尾、黑猪前蹄、排骨、乌鸡、黑猪肉等；分周日、周三晚两批下单
              </p>
            </div>
          </div>
        </div>

        {/* 两个批次并排卡片 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-5">
          {samBatches.map((batch) => {
            const visibleItems = hideChecked
              ? batch.items.filter((i) => !i.checked)
              : batch.items;

            return (
              <div
                key={batch.batchKey}
                className="rounded-2xl bg-[#F5F5F7] border border-[#E5E5EA] p-4 flex flex-col justify-between"
              >
                <div>
                  {/* 批次头部 */}
                  <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E5E5EA]">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4A5D73] bg-white px-2.5 py-0.5 rounded-full border border-[#DCE3EB] mb-1.5">
                        <Truck className="w-3 h-3" />
                        {batch.orderTimeLabel}
                      </span>
                      <h4 className="text-sm sm:text-base font-semibold text-[#1D1D1F]">
                        {batch.batchTitle}
                      </h4>
                      <p className="text-[11px] text-[#6E6E73] mt-0.5">{batch.batchAdvice}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyTextToClipboard(
                          formatSamBatchText(batch),
                          `sam-${batch.batchKey}`,
                          batch.batchTitle
                        )
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-[#4A5D73] hover:bg-[#3A4A5C] text-white shrink-0 transition-colors cursor-pointer"
                    >
                      {copiedKey === `sam-${batch.batchKey}` ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedKey === `sam-${batch.batchKey}` ? '已复制' : '复制本批'}
                      </span>
                    </button>
                  </div>

                  {/* 批次内食材 Checklist */}
                  <div className="mt-3 space-y-2">
                    {visibleItems.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[#86868B]">
                        本批次山姆食材已全部备齐
                      </div>
                    ) : (
                      visibleItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => onToggleItem(item.id, !item.checked)}
                          className={`group flex items-start justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            item.checked
                              ? 'bg-white/50 border-[#E5E5EA] opacity-55'
                              : 'bg-white hover:border-[#C7C7CC] border-[#EBEBED]'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <button
                              type="button"
                              className="mt-0.5 text-[#4A5D73] shrink-0"
                              aria-label="勾选采购项"
                            >
                              {item.checked ? (
                                <CheckSquare className="w-4 h-4 text-[#4F6F64]" />
                              ) : (
                                <Square className="w-4 h-4 text-[#C7C7CC] group-hover:text-[#4A5D73]" />
                              )}
                            </button>
                            <div>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-xs sm:text-sm font-semibold ${
                                    item.checked
                                      ? 'line-through text-[#86868B]'
                                      : 'text-[#1D1D1F]'
                                  }`}
                                >
                                  {item.name}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#86868B] mt-0.5">
                                用于：
                                {item.usedIn
                                  .map((u) => `${u.dayLabel}「${u.dishName}」(${u.amount}${u.unit})`)
                                  .join('、')}
                              </p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span
                              className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-lg ${
                                item.checked
                                  ? 'bg-[#F5F5F7] text-[#86868B] line-through'
                                  : 'bg-[#F0F3F6] text-[#4A5D73]'
                              }`}
                            >
                              {item.totalAmount} {item.unit}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* 批次底部进度 */}
                <div className="mt-3 pt-2.5 border-t border-[#E5E5EA] flex items-center justify-between text-[11px] text-[#6E6E73]">
                  <span>共 {batch.totalCount} 项山姆硬货</span>
                  <span className="font-semibold text-[#4A5D73]">
                    已备齐 {batch.checkedCount} / {batch.totalCount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================= */}
      {/* 第二区：盒马每日鲜菜区（按“T-1 每日买鲜菜”反推下单日历展示） */}
      {/* ================================================================= */}
      <section className="bg-white rounded-[28px] border border-[#E5E5EA] shadow-[0_2px_16px_rgba(0,0,0,0.03)] p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#F0F0F5]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#4F6F64] text-white font-semibold text-xs flex items-center justify-center shrink-0">
              盒马
            </div>
            <div>
              <div className="flex items-center flex-wrap gap-2">
                <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
                  盒马每日鲜菜区 · T-1 前一天晚间下单日历
                </h3>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#EFF3F1] text-[#4F6F64] border border-[#DCE5E1]">
                  时令绿叶 / 手工豆制品 / 鲜活水产
                </span>
              </div>
              <p className="text-xs text-[#6E6E73] mt-0.5">
                按周日晚上（买周一）至周四晚上（买周五）反推生成每日晚间必买清单
              </p>
            </div>
          </div>

          {/* 盒马单日快速筛选器 */}
          <div className="inline-flex items-center bg-[#E8E8ED] p-0.5 rounded-full overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveHemaDay('all')}
              className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-all cursor-pointer ${
                activeHemaDay === 'all'
                  ? 'bg-white text-[#1D1D1F] shadow-2xs'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              全部五晚
            </button>
            {hemaDailyCalendar.map((d) => (
              <button
                key={d.dayKey}
                type="button"
                onClick={() => setActiveHemaDay(d.dayKey)}
                className={`px-3 py-1 rounded-full text-xs font-medium shrink-0 transition-all cursor-pointer ${
                  activeHemaDay === d.dayKey
                    ? 'bg-white text-[#1D1D1F] shadow-2xs'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                买{d.dayLabel}
              </button>
            ))}
          </div>
        </div>

        {/* 周日晚 ~ 周四晚 5 张 T-1 反推下单日历卡 */}
        <div
          className={`grid grid-cols-1 gap-4 pt-5 ${
            activeHemaDay === 'all'
              ? 'md:grid-cols-2 xl:grid-cols-5'
              : 'max-w-2xl mx-auto'
          }`}
        >
          {visibleHemaDays.map((dayCard) => {
            const visibleItems = hideChecked
              ? dayCard.items.filter((i) => !i.checked)
              : dayCard.items;
            const allDayChecked =
              dayCard.totalCount > 0 && dayCard.checkedCount === dayCard.totalCount;

            return (
              <div
                key={dayCard.dayKey}
                className={`rounded-2xl border p-3.5 flex flex-col justify-between transition-all ${
                  allDayChecked
                    ? 'bg-[#EFF3F1]/40 border-[#B8CEC5]'
                    : 'bg-[#F5F5F7] border-[#E5E5EA]'
                }`}
              >
                <div>
                  {/* 顶部：T-1 下单时间点 + 一键复制当晚盒马清单 */}
                  <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#E5E5EA]">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#4F6F64] bg-white px-2 py-0.5 rounded-full border border-[#DCE5E1]">
                        <CalendarClock className="w-3 h-3" />
                        T-1 晚间必买
                      </span>
                      <h4 className="text-sm font-semibold text-[#1D1D1F] mt-1.5">
                        {dayCard.orderNightLabel}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        copyTextToClipboard(
                          formatHemaDayText(dayCard),
                          `hema-${dayCard.dayKey}`,
                          dayCard.orderNightLabel
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#1D1D1F] hover:bg-[#333336] text-white shrink-0 transition-colors cursor-pointer"
                      title="复制当晚盒马采购清单"
                    >
                      {copiedKey === `hema-${dayCard.dayKey}` ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                      <span>{copiedKey === `hema-${dayCard.dayKey}` ? '已复制' : '复制'}</span>
                    </button>
                  </div>

                  {/* 次日对应菜品预览 */}
                  <div className="my-2.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#EBEBED] text-[10px] text-[#6E6E73] leading-relaxed">
                    <span className="font-semibold text-[#1D1D1F]">供{dayCard.dayLabel}烹制：</span>
                    {dayCard.dishesSummary.join(' · ')}
                  </div>

                  {/* 当日盒马生鲜清单 */}
                  <div className="space-y-1.5 mt-2">
                    {visibleItems.length === 0 ? (
                      <div className="py-5 text-center text-xs text-[#4F6F64] font-medium">
                        当晚鲜菜已全部备齐
                      </div>
                    ) : (
                      visibleItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => onToggleItem(item.id, !item.checked)}
                          className={`group flex items-start justify-between gap-2 p-2.5 rounded-xl border transition-all cursor-pointer ${
                            item.checked
                              ? 'bg-white/50 border-[#E5E5EA] opacity-55'
                              : 'bg-white hover:border-[#C7C7CC] border-[#EBEBED]'
                          }`}
                        >
                          <div className="flex items-start gap-2 min-w-0">
                            <button
                              type="button"
                              className="mt-0.5 shrink-0"
                              aria-label="勾选盒马鲜菜"
                            >
                              {item.checked ? (
                                <CheckSquare className="w-3.5 h-3.5 text-[#4F6F64]" />
                              ) : (
                                <Square className="w-3.5 h-3.5 text-[#C7C7CC] group-hover:text-[#4F6F64]" />
                              )}
                            </button>
                            <div className="min-w-0">
                              <div
                                className={`text-xs font-semibold leading-snug ${
                                  item.checked
                                    ? 'line-through text-[#86868B]'
                                    : 'text-[#1D1D1F]'
                                }`}
                              >
                                {item.name}
                              </div>
                              <div className="text-[10px] text-[#86868B] truncate mt-0.5">
                                {item.usedIn.map((u) => u.dishName).join('、')}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-md shrink-0 ${
                              item.checked
                                ? 'bg-[#F5F5F7] text-[#86868B] line-through'
                                : 'bg-[#EFF3F1] text-[#4F6F64]'
                            }`}
                          >
                            {item.totalAmount}
                            {item.unit}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* 单日底部已购统计 */}
                <div className="mt-3 pt-2 border-t border-[#E5E5EA] flex items-center justify-between text-[11px] text-[#6E6E73]">
                  <span>共 {dayCard.totalCount} 样鲜菜</span>
                  <span className="font-semibold text-[#4F6F64]">
                    已购 {dayCard.checkedCount}/{dayCard.totalCount}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
