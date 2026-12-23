import {
  ComputedStats,
  GameState,
  canStartSynthesis,
  getCostDiscount,
  getReactorCost,
} from '../game/engine';
import { COMPOUND_BY_ID, COMPOUNDS, ELEMENTS, ELEMENT_BY_ID } from '../game/chemistry';
import { ElementId } from '../game/sectors';
import { FlaskConical, Lock } from 'lucide-react';

interface ChemistryTabProps {
  state: GameState;
  stats: ComputedStats;
  onBuyReactor: (elementId: ElementId) => void;
  onStartSynth: (compoundId: string) => void;
}

export function ChemistryTab({
  state,
  stats,
  onBuyReactor,
  onStartSynth,
}: ChemistryTabProps) {
  const discount = getCostDiscount(state);
  const activeJob = state.activeSynth;
  const activeDef = activeJob ? COMPOUND_BY_ID[activeJob.compoundId] : null;
  const activePct = activeJob
    ? Math.min(100, (activeJob.elapsedSec / Math.max(0.1, activeJob.durationSec)) * 100)
    : 0;

  return (
    <div className="flex flex-col h-full min-h-0 overflow-y-auto term-scroll">
      {/* Header + Active Synthesis Progress */}
      <div className="p-4 border-b border-[#1e2636] bg-[#0f131b]">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#eef1f6] tracking-wide">
            Laboratorio de Química Sintética
          </h2>
          <span className="font-mono text-xs text-[#94a3b8] tabular-nums">
            Velocidad x{stats.synthSpeedMult.toFixed(2)}
          </span>
        </div>
        <p className="text-xs text-[#94a3b8] mt-1">
          Opera reactores elementales y sintetiza compuestos avanzados para desbloquear multiplicadores permanentes y fórmulas ocultas.
        </p>

        {activeJob && activeDef ? (
          <div className="mt-3 p-3 bg-[#090b10] border border-[#10b981]">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-semibold text-[#10b981] flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5" />
                Sintetizando: {activeDef.name} ({activeDef.formula})
              </span>
              <span className="font-mono tabular-nums text-[#eef1f6]">
                {activePct.toFixed(0)}%
              </span>
            </div>
            <div className="mt-2 h-2 bg-[#19202e] overflow-hidden">
              <div
                className="h-full bg-[#10b981] transition-transform duration-100 origin-left"
                style={{ transform: `scaleX(${activePct / 100})` }}
              />
            </div>
          </div>
        ) : (
          <div className="mt-3 text-xs text-[#64748b] font-mono">
            Reactor de síntesis en espera. Selecciona un compuesto disponible abajo.
          </div>
        )}
      </div>

      {/* Base Element Reactors */}
      <div className="p-4 border-b border-[#1e2636]">
        <h3 className="text-xs font-semibold text-[#eef1f6] mb-2.5">
          Reactores de elementos base
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-[#1e2636] border border-[#1e2636]">
          {ELEMENTS.map((el) => {
            const owned = state.reactors[el.id] ?? 0;
            const cost = getReactorCost(el.id, owned, discount);
            const canAfford = state.cash.gte(cost);
            const rate = stats.elementRates[el.id] ?? 0;

            return (
              <div
                key={el.id}
                className="p-3 bg-[#0f131b] flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold" style={{ color: el.color }}>
                      {el.symbol}
                    </span>
                    <span className="font-semibold text-[#eef1f6] truncate">{el.name}</span>
                    <span className="font-mono text-[11px] text-[#64748b] tabular-nums">
                      x{owned}
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#94a3b8] tabular-nums">
                    Stock: {(state.elements[el.id] ?? 0).toFixed(1)} · +{rate.toFixed(2)}/s
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyReactor(el.id)}
                  className={`px-2.5 py-1.5 text-[11px] font-mono tabular-nums shrink-0 border transition-colors ${
                    canAfford
                      ? 'bg-[#141923] border-[#f59e0b] text-[#f59e0b] hover:bg-[#f59e0b] hover:text-[#090b10] cursor-pointer'
                      : 'bg-[#090b10] border-[#1e2636] text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  {cost.formatMoney(state.notation)}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Synthetic Compounds */}
      <div className="p-4">
        <div className="flex items-baseline justify-between mb-2.5">
          <h3 className="text-xs font-semibold text-[#eef1f6]">
            Compuestos sintéticos y fórmulas ocultas
          </h3>
          <span className="font-mono text-[11px] text-[#94a3b8] tabular-nums">
            Descubiertas: {state.discoveredCompounds.length}/{COMPOUNDS.length}
          </span>
        </div>

        <div className="divide-y divide-[#171d29] border-t border-b border-[#1e2636]">
          {COMPOUNDS.map((c) => {
            const discovered = state.discoveredCompounds.includes(c.id);
            const qty = state.compounds[c.id] ?? 0;
            const canSynth = canStartSynthesis(state, c.id);

            if (!discovered) {
              return (
                <div
                  key={c.id}
                  className="py-3 px-2 flex items-center justify-between gap-3 text-xs text-[#64748b]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-medium truncate">Fórmula clasificada (Nivel {c.tier})</span>
                  </div>
                  <span className="text-[11px] shrink-0">{c.revealHint}</span>
                </div>
              );
            }

            return (
              <div
                key={c.id}
                className="py-3 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-mono text-xs font-bold text-[#10b981]">
                      {c.formula}
                    </span>
                    <span className="text-[13px] font-semibold text-[#eef1f6]">
                      {c.name}
                    </span>
                    <span className="font-mono text-[11px] text-[#f59e0b] tabular-nums">
                      Poseídos: {qty}
                    </span>
                  </div>
                  <p className="text-xs text-[#94a3b8] mt-0.5">{c.description}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums">
                    {Object.entries(c.ingredients).map(([elId, req]) => {
                      const el = ELEMENT_BY_ID[elId as ElementId];
                      const have = state.elements[elId as ElementId] ?? 0;
                      const ok = have >= (req ?? 0);
                      return (
                        <span key={elId} className={ok ? 'text-[#10b981]' : 'text-[#f87171]'}>
                          {req} {el.symbol} ({Math.floor(have)})
                        </span>
                      );
                    })}
                    {c.compoundIngredients &&
                      Object.entries(c.compoundIngredients).map(([cid, req]) => {
                        const target = COMPOUND_BY_ID[cid];
                        const have = state.compounds[cid] ?? 0;
                        const ok = have >= req;
                        return (
                          <span key={cid} className={ok ? 'text-[#10b981]' : 'text-[#f87171]'}>
                            {req} {target?.formula ?? cid} ({have})
                          </span>
                        );
                      })}
                    <span className="text-[#64748b]">· {c.synthTimeSec}s</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canSynth}
                  onClick={() => onStartSynth(c.id)}
                  className={`px-3.5 py-2 text-xs font-semibold shrink-0 border transition-colors whitespace-nowrap rounded-sm ${
                    canSynth
                      ? 'bg-[#132a24] border-[#10b981] text-[#10b981] hover:bg-[#10b981] hover:text-[#090b10] cursor-pointer'
                      : 'bg-[#090b10] border-[#1e2636] text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  Sintetizar
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
