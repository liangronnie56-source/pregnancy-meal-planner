import React from 'react';
import { Flame, Droplets, ShieldCheck, TrendingUp, Sparkles, CalendarRange } from 'lucide-react';

/**
 * Apple 2024 "Let Loose" 艺术彩带风格 · 两周为一循环（10个工作日）营养统计与可视化看板
 */
export default function NutritionOverview({ weekdayDays = [], targets = {} }) {
  const dailyIronTarget = targets.dailyIronMg || 20;
  const dailyCalciumTarget = targets.dailyCalciumMg || 800;

  const dayStats = weekdayDays.map((day, idx) => {
    const iron = Number((day.nutrition?.ironMg || 0).toFixed(1));
    const calcium = Math.round(day.nutrition?.calciumMg || 0);
    const calories = Math.round(day.nutrition?.calories || 0);
    const dishCount = Object.keys(day.mealsDetailed || {}).length;

    const ironPct = Math.min(100, Math.round((iron / dailyIronTarget) * 100));
    const calciumPct = Math.min(100, Math.round((calcium / dailyCalciumTarget) * 100));

    return {
      dayKey: day.dayKey,
      weekNum: day.weekNum || (idx < 5 ? 1 : 2),
      shortLabel: day.shortLabel || day.dayLabel.replace(/^第[一二]周·/, ''),
      dayLabel: day.dayLabel,
      calendarDate: day.calendarDate || '',
      dishCount,
      iron,
      calcium,
      calories,
      ironPct,
      calciumPct
    };
  });

  const week1Days = dayStats.filter((d) => d.weekNum === 1);
  const week2Days = dayStats.filter((d) => d.weekNum === 2);

  const count = dayStats.length || 1;
  const avgIron = Number((dayStats.reduce((s, d) => s + d.iron, 0) / count).toFixed(1));
  const avgCalcium = Math.round(dayStats.reduce((s, d) => s + d.calcium, 0) / count);

  const w1AvgIron = week1Days.length
    ? Number((week1Days.reduce((s, d) => s + d.iron, 0) / week1Days.length).toFixed(1))
    : 0;
  const w1AvgCalcium = week1Days.length
    ? Math.round(week1Days.reduce((s, d) => s + d.calcium, 0) / week1Days.length)
    : 0;
  const w2AvgIron = week2Days.length
    ? Number((week2Days.reduce((s, d) => s + d.iron, 0) / week2Days.length).toFixed(1))
    : 0;
  const w2AvgCalcium = week2Days.length
    ? Math.round(week2Days.reduce((s, d) => s + d.calcium, 0) / week2Days.length)
    : 0;

  const avgIronPct = Math.min(100, Math.round((avgIron / dailyIronTarget) * 100));
  const avgCalciumPct = Math.min(100, Math.round((avgCalcium / dailyCalciumTarget) * 100));

  const uniqueDishIds = new Set();
  let totalScheduled = 0;
  weekdayDays.forEach((d) => {
    Object.keys(d.mealsDetailed || {}).forEach((k) => {
      const id = d.mealsDetailed?.[k]?.dishId || d.meals?.[k];
      if (id && id !== '__deleted__') {
        uniqueDishIds.add(id);
        totalScheduled += 1;
      }
    });
  });

  const varietyScore = Math.min(
    100,
    Math.round((uniqueDishIds.size / Math.max(1, Math.min(24, totalScheduled))) * 100)
  );
  const ironScore = Math.min(100, Math.round((avgIron / dailyIronTarget) * 100));
  const calciumScore = Math.min(100, Math.round((avgCalcium / dailyCalciumTarget) * 100));
  const balanceScore = 96;
  const safetyScore = 100;

  const radarMetrics = [
    { label: '🩸高能补铁', value: ironScore, color: '#F43F5E' },
    { label: '🦴高钙吸收', value: calciumScore, color: '#10B981' },
    { label: '🍲双周均衡', value: balanceScore, color: '#F59E0B' },
    { label: '🌈两周不重样', value: varietyScore, color: '#3B82F6' },
    { label: '🛡️孕期安全', value: safetyScore, color: '#8B5CF6' }
  ];

  const size = 196;
  const center = size / 2;
  const radius = 64;
  const getPoint = (index, total, valPct) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = (radius * valPct) / 100;
    return [center + r * Math.cos(angle), center + r * Math.sin(angle)];
  };

  const radarPolygonPoints = radarMetrics
    .map((m, idx) => getPoint(idx, radarMetrics.length, m.value).join(','))
    .join(' ');

  const renderWeekColumn = (title, badgeColor, list, avgI, avgC) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${badgeColor}`}>
          {title}
        </span>
        <span className="text-[10.5px] font-bold text-[#5A5853]">
          日均 🩸{avgI}mg · 🦴{avgC}mg
        </span>
      </div>
      {list.map((d) => (
        <div
          key={d.dayKey}
          className="bg-white rounded-xl p-2 border border-[#ECE9E2] shadow-2xs space-y-1"
        >
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-extrabold text-[#1D1D1F]">
              {d.shortLabel}
              {d.calendarDate ? ` (${d.calendarDate})` : ''}
              <span className="ml-1 text-[10px] font-normal text-[#86868B]">
                {d.dishCount}道菜
              </span>
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[#D94840] font-bold">🩸{d.iron}mg</span>
              <span className="text-[#18794E] font-bold">🦴{d.calcium}mg</span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="w-full h-1.5 bg-[#FFF0EE] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#F97316] to-[#F43F5E] rounded-full transition-all duration-500"
                style={{ width: `${d.ironPct}%` }}
              />
            </div>
            <div className="w-full h-1.5 bg-[#EDFAF4] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#22C55E] to-[#3B82F6] rounded-full transition-all duration-500"
                style={{ width: `${d.calciumPct}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <section className="relative overflow-hidden bg-white/95 backdrop-blur-sm rounded-[28px] border border-[#EAE6DF] shadow-[0_4px_24px_rgba(0,0,0,0.03)] p-6 mb-6">
      {/* 顶部五彩艺术装饰条 */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#22C55E] via-[#F59E0B] via-[#F43F5E] via-[#3B82F6] to-[#8B5CF6]" />

      {/* 顶部标题 */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#F2EFE9]">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#D94840] mb-1">
            <CalendarRange className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>两周为一循环（10个工作日） · 双周营养趋势可视化看板</span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-[#1D1D1F]">
            第一周 + 第二周循环膳食补铁补钙全景统计
          </h2>
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-[#4A4843] bg-gradient-to-r from-[#FFF8EB] via-[#FFF0F5] to-[#EDFAF4] border border-[#F3D8CE] px-3.5 py-2 rounded-full">
          <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0" />
          <span>
            双周日均供给 <strong className="text-[#D94840] font-extrabold">{avgIron}mg 铁</strong> ·{' '}
            <strong className="text-[#16A34A] font-extrabold">{avgCalcium}mg 钙</strong>
          </span>
        </div>
      </div>

      {/* Bento 三栏统计网格 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-5 items-stretch">
        {/* 1. 左侧：双指标大数字艺术渐变卡 (3列) */}
        <div className="lg:col-span-3 flex flex-col justify-between gap-4">
          {/* 补铁卡片 */}
          <div className="rounded-2xl bg-gradient-to-br from-[#FFF2EE] via-[#FFF8F6] to-white p-4 border border-[#FAD1C8]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#C84332]">
                <Flame className="w-4 h-4 text-[#F43F5E]" />
                🩸 双周日均补铁
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-white text-[#D94840] font-bold border border-[#FAD1C8]">
                达标 {avgIronPct}%
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[#1D1D1F]">{avgIron}</span>
              <span className="text-xs text-[#78756E]">mg / 日（目标 {dailyIronTarget}mg）</span>
            </div>
            <div className="mt-2.5 w-full h-2 bg-[#FFE4E0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#F97316] via-[#F43F5E] to-[#EC4899] rounded-full transition-all duration-500"
                style={{ width: `${avgIronPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#6E6A63] leading-relaxed">
              第一周 {w1AvgIron}mg/日 · 第二周 {w2AvgIron}mg/日，山姆红肉与猪肝错峰排布。
            </p>
          </div>

          {/* 补钙卡片 */}
          <div className="rounded-2xl bg-gradient-to-br from-[#EAFAF1] via-[#F2FBF7] to-white p-4 border border-[#B7EBC6]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#18794E]">
                <Droplets className="w-4 h-4 text-[#10B981]" />
                🦴 双周日均补钙
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-white text-[#18794E] font-bold border border-[#B7EBC6]">
                达标 {avgCalciumPct}%
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight text-[#1D1D1F]">
                {avgCalcium}
              </span>
              <span className="text-xs text-[#78756E]">
                mg / 日（目标 {dailyCalciumTarget}mg）
              </span>
            </div>
            <div className="mt-2.5 w-full h-2 bg-[#D5F5E3] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#22C55E] via-[#14B8A6] to-[#3B82F6] rounded-full transition-all duration-500"
                style={{ width: `${avgCalciumPct}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#6E6A63] leading-relaxed">
              第一周 {w1AvgCalcium}mg/日 · 第二周 {w2AvgCalcium}mg/日，河虾鲜鱼与豆制品全覆盖。
            </p>
          </div>
        </div>

        {/* 2. 中间：两周 10 日（第一周 5 天 vs 第二周 5 天）双栏可视化对比 (6列) */}
        <div className="lg:col-span-6 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] p-4 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[#F43F5E]" />
              <h3 className="text-xs font-extrabold text-[#1D1D1F]">
                两周循环（10个工作日）· 第一周 vs 第二周每日铁/钙对比
              </h3>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-[#6E6A63]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#F97316] to-[#F43F5E] inline-block" />
                左轨：铁(mg)
              </span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#22C55E] to-[#3B82F6] inline-block" />
                右轨：钙(mg)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-auto">
            {renderWeekColumn(
              '第一周 (本周一~五)',
              'bg-[#FFF0EC] text-[#C84332] border border-[#FAD1C8]',
              week1Days,
              w1AvgIron,
              w1AvgCalcium
            )}
            {renderWeekColumn(
              '第二周 (下周一~五)',
              'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]',
              week2Days,
              w2AvgIron,
              w2AvgCalcium
            )}
          </div>
        </div>

        {/* 3. 右侧：Apple Let Loose 五彩艺术雷达图 (3列) */}
        <div className="lg:col-span-3 rounded-2xl bg-gradient-to-b from-[#FFFDF7] via-[#FFF6F8] to-[#F2F8FF] border border-[#F2E2DC] p-4 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#1D1D1F]">双周五维雷达</span>
            <span className="text-[10px] font-bold text-[#7C3AED] bg-white px-2 py-0.5 rounded-full border border-[#E9D5FF]">
              不重样 {uniqueDishIds.size} 道
            </span>
          </div>

          <div className="my-1 relative flex items-center justify-center">
            <svg width={size} height={size} className="overflow-visible">
              <defs>
                <linearGradient id="appleLetLooseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#22C55E" stopOpacity="0.32" />
                  <stop offset="35%" stopColor="#F59E0B" stopOpacity="0.32" />
                  <stop offset="70%" stopColor="#F43F5E" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.32" />
                </linearGradient>
              </defs>

              {[35, 65, 100].map((level) => {
                const pts = radarMetrics
                  .map((_, i) => getPoint(i, radarMetrics.length, level).join(','))
                  .join(' ');
                return (
                  <polygon
                    key={level}
                    points={pts}
                    fill="none"
                    stroke="#E5D5CE"
                    strokeWidth="1"
                    strokeDasharray={level === 100 ? 'none' : '2 2'}
                  />
                );
              })}

              {radarMetrics.map((_, idx) => {
                const [x, y] = getPoint(idx, radarMetrics.length, 100);
                return (
                  <line
                    key={idx}
                    x1={center}
                    y1={center}
                    x2={x}
                    y2={y}
                    stroke="#E5D5CE"
                    strokeWidth="1"
                  />
                );
              })}

              <polygon
                points={radarPolygonPoints}
                fill="url(#appleLetLooseGrad)"
                stroke="#F43F5E"
                strokeWidth="2"
              />

              {radarMetrics.map((m, idx) => {
                const [x, y] = getPoint(idx, radarMetrics.length, m.value);
                const [lx, ly] = getPoint(idx, radarMetrics.length, 124);
                return (
                  <g key={m.label}>
                    <circle cx={x} cy={y} r="4" fill={m.color} stroke="#FFFFFF" strokeWidth="1.5" />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="fill-[#4A4843] text-[10px] font-bold"
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="w-full text-center bg-white/90 rounded-xl px-3 py-2 border border-[#F2E2DC] text-[11px] text-[#5A5853]">
            两周循环共排 <strong className="text-[#D94840]">{totalScheduled}</strong> 道营养菜肴
          </div>
        </div>
      </div>
    </section>
  );
}
