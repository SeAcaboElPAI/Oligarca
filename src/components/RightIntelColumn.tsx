import { useMemo } from 'react';
import { ComputedStats, GameState } from '../game/engine';
import { AlertTriangle, TrendingUp } from 'lucide-react';

interface RightIntelColumnProps {
  state: GameState;
  stats: ComputedStats;
  onResolveEvent: (optionId: string) => void;
  onOpenForbes: () => void;
}

export function RightIntelColumn({
  state,
  stats,
  onResolveEvent,
  onOpenForbes,
}: RightIntelColumnProps) {
  const topFive = useMemo(
    () => [...state.forbes].sort((a, b) => b.wealth.cmp(a.wealth)).slice(0, 5),
    [state.forbes]
  );

  const event = state.activeEvent;
  const eventPct = event
    ? Math.max(0, Math.min(100, (event.remainingSec / event.totalSec) * 100))
    : 0;

  return (
    <aside className="flex flex-col border-t border-[#1e2636] bg-[#0f131b] lg:border-t-0 lg:border-l lg:overflow-y-auto term-scroll">
      {/* Active Market Event Alert (15s window) */}
      <div className="p-4 border-b border-[#1e2636]">
        <div className="flex items-center justify-between text-xs mb-2">
          <h2 className="font-semibold text-[#eef1f6] flex items-center gap-1.5">
            <AlertTriangle
              className={`w-3.5 h-3.5 ${event ? 'text-[#ef4444]' : 'text-[#64748b]'}`}
            />
            Alertas de mercado
          </h2>
          {event ? (
            <span className="font-mono text-[#ef4444] font-semibold tabular-nums">
              {Math.ceil(event.remainingSec)}s
            </span>
          ) : (
            <span className="font-mono text-[11px] text-[#64748b] tabular-nums">
              Próxima en {Math.max(0, Math.ceil(state.nextEventTimerSec))}s
            </span>
          )}
        </div>

        {event ? (
          <div className="p-3 bg-[#181014] border border-[#ef4444]">
            <div className="text-[11px] text-[#f59e0b] font-mono uppercase tracking-wider">
              {event.severity}
            </div>
            <div className="mt-0.5 text-sm font-bold text-[#eef1f6]">
              {event.title}
            </div>
            <p className="mt-1 text-xs text-[#cbd5e1] leading-relaxed">
              {event.summary}
            </p>
            <div className="mt-2 h-1.5 bg-[#2a171c] overflow-hidden">
              <div
                className="h-full bg-[#ef4444] transition-transform duration-150 origin-left"
                style={{ transform: `scaleX(${eventPct / 100})` }}
              />
            </div>
            <div className="mt-2.5 flex flex-col gap-1.5">
              {event.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onResolveEvent(opt.id)}
                  className="w-full p-2 text-left bg-[#0f131b] hover:bg-[#ef4444] hover:text-[#090b10] border border-[#ef4444]/70 text-xs transition-colors cursor-pointer group rounded-sm"
                >
                  <div className="font-semibold text-[#eef1f6] group-hover:text-[#090b10]">
                    {opt.label}
                  </div>
                  <div className="text-[11px] font-mono text-[#10b981] group-hover:text-[#090b10] mt-0.5">
                    {opt.detail}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-xs text-[#64748b] leading-relaxed">
            Sin crisis activas. Las alertas tácticas aparecen cada ~55s con ventanas de 15s para decisiones de alto riesgo y retorno.
          </div>
        )}
      </div>

      {/* Mini Forbes Ranking */}
      <div className="p-4 border-b border-[#1e2636]">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-[#eef1f6] flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-[#f59e0b]" />
            Ranking Forbes en vivo
          </h2>
          {state.unlockedTabs.includes('forbes') && (
            <button
              type="button"
              onClick={onOpenForbes}
              className="text-[11px] text-[#f59e0b] hover:underline cursor-pointer"
            >
              Ver Top 20
            </button>
          )}
        </div>

        <div className="divide-y divide-[#171d29]">
          {topFive.map((r, i) => (
            <div key={r.id} className="py-1.5 flex items-center justify-between text-xs gap-2">
              <div className="min-w-0 flex items-center gap-2">
                <span className="font-mono text-[#64748b] w-4 shrink-0 tabular-nums">
                  {i + 1}
                </span>
                <span className="text-[#cbd5e1] truncate">{r.name}</span>
              </div>
              <span className="font-mono text-[#eef1f6] tabular-nums shrink-0">
                {r.wealth.formatMoney(state.notation, 1)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-2 pt-2 border-t border-[#1e2636] flex items-center justify-between text-xs">
          <span className="text-[#f59e0b] font-semibold font-mono tabular-nums">
            #{stats.forbesRank} Tú
          </span>
          <span className="font-mono text-[#eef1f6] tabular-nums">
            {state.lifetimeEarned.max(state.cash).formatMoney(state.notation, 1)}
          </span>
        </div>
        {stats.nextRival && (
          <div className="mt-1 text-[11px] text-[#64748b] font-mono tabular-nums">
            Siguiente objetivo: {stats.nextRival.name} (
            {stats.nextRival.wealth.formatMoney(state.notation, 1)})
          </div>
        )}
      </div>

      {/* Live Geopolitical News Ticker Log */}
      <div className="p-4 flex-1 min-h-[220px] flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-[#eef1f6]">Registro geopolítico</h2>
          <span className="font-mono text-[11px] text-[#64748b] tabular-nums">
            {state.news.length} eventos
          </span>
        </div>
        <div className="flex-1 overflow-y-auto term-scroll divide-y divide-[#171d29] pr-1">
          {state.news.map((item) => {
            const colorClass =
              item.tone === 'gain'
                ? 'text-[#10b981]'
                : item.tone === 'alert'
                  ? 'text-[#ef4444]'
                  : item.tone === 'prestige'
                    ? 'text-[#f59e0b]'
                    : 'text-[#cbd5e1]';
            return (
              <div key={item.id} className="py-2 text-[11px] leading-snug">
                <span className="font-mono text-[#64748b] mr-1.5 tabular-nums">
                  {item.time}
                </span>
                <span className={colorClass}>{item.text}</span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
