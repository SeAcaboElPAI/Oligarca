import { useState } from 'react';
import { ComputedStats, GameState } from '../game/engine';
import { ELEMENTS } from '../game/chemistry';
import { NotationMode } from '../game/bignum';
import { MousePointerClick, Save } from 'lucide-react';

interface LeftControlColumnProps {
  state: GameState;
  stats: ComputedStats;
  onManualOp: () => void;
  onChangeNotation: (mode: NotationMode) => void;
  onManualSave: () => void;
  saveFeedback: string | null;
}

interface FloatItem {
  id: number;
  label: string;
  x: number;
}

export function LeftControlColumn({
  state,
  stats,
  onManualOp,
  onChangeNotation,
  onManualSave,
  saveFeedback,
}: LeftControlColumnProps) {
  const [floats, setFloats] = useState<FloatItem[]>([]);

  const handleOpClick = () => {
    onManualOp();
    const id = Date.now() + Math.random();
    const x = 35 + Math.random() * 30;
    const label = `+${stats.clickPower.formatMoney(state.notation)}`;
    setFloats((prev) => [...prev.slice(-5), { id, label, x }]);
    window.setTimeout(() => {
      setFloats((prev) => prev.filter((f) => f.id !== id));
    }, 760);
  };

  const comboPct = Math.min(100, (state.comboCount / 20) * 100);
  const activeMultLabel =
    state.eventMultRemainingSec > 0
      ? `x${state.eventMult.toFixed(1)} (${Math.ceil(state.eventMultRemainingSec)}s)`
      : null;

  return (
    <aside className="flex flex-col border-b border-[#1e2636] bg-[#0f131b] lg:border-b-0 lg:border-r lg:overflow-y-auto term-scroll">
      {/* Primary Capital Readout */}
      <div className="p-4 border-b border-[#1e2636]">
        <div className="flex items-center justify-between text-xs text-[#94a3b8]">
          <span>Capital líquido</span>
          <span className="font-mono tabular-nums text-[#f59e0b]">
            Forbes #{stats.forbesRank}
          </span>
        </div>
        <div
          data-testid="cash-display"
          className="mt-1 font-mono text-2xl xl:text-[26px] font-bold tracking-tight text-[#eef1f6] tabular-nums leading-none truncate"
        >
          {state.cash.formatMoney(state.notation)}
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2 text-xs font-mono tabular-nums">
          <span data-testid="cps-display" className="text-[#10b981] font-medium">
            +{stats.cashPerSec.formatMoney(state.notation)}/s
          </span>
          {activeMultLabel && (
            <span className="text-[#f59e0b] font-semibold">Evento {activeMultLabel}</span>
          )}
        </div>
        <div className="mt-1.5 text-[11px] text-[#64748b] font-mono tabular-nums flex items-center justify-between">
          <span>Acumulado total</span>
          <span className="text-[#94a3b8]">{state.lifetimeEarned.formatMoney(state.notation)}</span>
        </div>
      </div>

      {/* Manual Operation Button + Combo Gauge */}
      <div className="p-4 border-b border-[#1e2636]">
        <div className="relative">
          {floats.map((f) => (
            <span
              key={f.id}
              aria-hidden="true"
              style={{ left: `${f.x}%` }}
              className="pointer-events-none absolute -top-2 z-20 font-mono text-xs font-bold text-[#10b981] whitespace-nowrap animate-float-up tabular-nums"
            >
              {f.label}
            </span>
          ))}
          <button
            type="button"
            onClick={handleOpClick}
            data-testid="manual-op-btn"
            className="w-full py-3.5 px-4 bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.99] text-[#090b10] font-semibold text-sm transition-transform cursor-pointer flex items-center justify-between rounded-sm"
          >
            <span className="flex items-center gap-2 whitespace-nowrap">
              <MousePointerClick className="w-4 h-4 shrink-0" />
              Ejecutar operación
            </span>
            <span className="font-mono text-xs font-bold tabular-nums whitespace-nowrap">
              +{stats.clickPower.formatMoney(state.notation)}
            </span>
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#94a3b8]">
          <span>Racha operativa</span>
          <span className="font-mono tabular-nums text-[#eef1f6]">
            x{stats.comboMult.toFixed(2)} ({state.comboCount}/20)
          </span>
        </div>
        <div className="mt-1 h-1.5 w-full bg-[#19202e] overflow-hidden">
          <div
            className="h-full bg-[#f59e0b] transition-transform duration-150 origin-left"
            style={{ transform: `scaleX(${comboPct / 100})` }}
          />
        </div>
      </div>

      {/* Key Metrics Grid (desktop column) */}
      <div className="hidden lg:grid grid-cols-2 divide-x divide-[#1e2636] border-b border-[#1e2636]">
        <div className="p-3">
          <div className="text-[11px] text-[#94a3b8]">Investigación</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-[#eef1f6] tabular-nums">
            {state.rp.toFixed(1)} RP
          </div>
          <div className="font-mono text-[11px] text-[#10b981] tabular-nums">
            +{stats.rpPerSec.toFixed(2)}/s
          </div>
        </div>
        <div className="p-3">
          <div className="text-[11px] text-[#94a3b8]">Influencia</div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-[#eef1f6] tabular-nums">
            {Math.floor(state.influence).toLocaleString('en-US')}
          </div>
          <div className="font-mono text-[11px] text-[#f59e0b] tabular-nums">
            GIP {state.gip} · Acc. {state.reserveShares}
          </div>
        </div>
      </div>

      {/* Element & Resource Inventory (desktop column; mobile sees them in Laboratorio tab) */}
      <div className="hidden lg:block p-4 border-b border-[#1e2636] flex-1">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xs font-semibold text-[#eef1f6]">Almacén de elementos</h2>
          <span className="text-[11px] text-[#64748b] font-mono">Stock · /s</span>
        </div>
        <div className="divide-y divide-[#171d29]">
          {ELEMENTS.map((el) => {
            const stock = state.elements[el.id] ?? 0;
            const rate = stats.elementRates[el.id] ?? 0;
            if (stock === 0 && rate === 0 && el.id !== 'carbono' && el.id !== 'titanio') {
              return null;
            }
            return (
              <div
                key={el.id}
                className="py-1.5 flex items-center justify-between text-xs gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="font-mono font-bold w-6 text-left shrink-0"
                    style={{ color: el.color }}
                  >
                    {el.symbol}
                  </span>
                  <span className="text-[#cbd5e1] truncate">{el.name}</span>
                </div>
                <div className="font-mono tabular-nums text-right shrink-0">
                  <span className="text-[#eef1f6]">{stock.toFixed(1)}</span>
                  <span className="text-[#64748b] ml-1.5">+{rate.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Synthesized Compounds Count */}
        <div className="mt-3 pt-3 border-t border-[#1e2636] flex items-center justify-between text-[11px] text-[#94a3b8]">
          <span>Compuestos activos</span>
          <span className="font-mono tabular-nums text-[#eef1f6]">
            {Object.values(state.compounds).reduce((a, b) => a + b, 0)} uds.
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between text-[11px] text-[#94a3b8]">
          <span>Multiplicador global</span>
          <span className="font-mono tabular-nums text-[#10b981]">
            x{stats.globalMult.format(state.notation, 2)}
          </span>
        </div>
      </div>

      {/* Footer Utilities: Notation + Manual Save */}
      <div className="hidden lg:flex p-3 bg-[#0c0f16] flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#94a3b8] whitespace-nowrap">Notación</span>
          <div className="flex items-center bg-[#141923] border border-[#1e2636]">
            {(['suffix', 'scientific', 'engineering'] as NotationMode[]).map((mode) => {
              const label = mode === 'suffix' ? 'K/M' : mode === 'scientific' ? 'Sci' : 'Eng';
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeNotation(mode)}
                  className={`px-2 py-1 text-[11px] font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    state.notation === mode
                      ? 'bg-[#f59e0b] text-[#090b10] font-semibold'
                      : 'text-[#94a3b8] hover:text-[#eef1f6]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          onClick={onManualSave}
          className="w-full py-1.5 px-3 border border-[#1e2636] hover:border-[#3b4963] bg-[#141923] text-[#cbd5e1] hover:text-[#eef1f6] text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors rounded-sm"
        >
          <Save className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">
            {saveFeedback ?? 'Guardar partida'}
          </span>
        </button>
      </div>
    </aside>
  );
}
