import { useMemo, useState } from 'react';
import { ComputedStats, GameState, getHostileCost } from '../game/engine';
import { HOSTILE_ACTIONS, HostileActionId } from '../game/forbes';
import { Crosshair, Snowflake } from 'lucide-react';

interface ForbesTabProps {
  state: GameState;
  stats: ComputedStats;
  onHostileAction: (targetId: string, actionId: HostileActionId) => void;
}

export function ForbesTab({ state, stats, onHostileAction }: ForbesTabProps) {
  const [selectedId, setSelectedId] = useState<string>('potanin');

  const sortedRivals = useMemo(
    () => [...state.forbes].sort((a, b) => b.wealth.cmp(a.wealth)),
    [state.forbes]
  );

  const selectedRival =
    sortedRivals.find((r) => r.id === selectedId) ?? sortedRivals[sortedRivals.length - 1];

  const playerWealth = state.lifetimeEarned.max(state.cash);

  return (
    <div className="flex flex-col h-full min-h-0 overflow-y-auto term-scroll">
      {/* Header */}
      <div className="p-4 border-b border-[#1e2636] bg-[#0f131b]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#eef1f6] tracking-wide">
            Índice Forbes en Tiempo Real y Guerra Corporativa
          </h2>
          <div className="font-mono text-xs tabular-nums">
            <span className="text-[#f59e0b] font-semibold">Tu puesto: #{stats.forbesRank}</span>
            <span className="text-[#64748b] ml-2">
              · Patrimonio: {playerWealth.formatMoney(state.notation)}
            </span>
          </div>
        </div>
        <p className="text-xs text-[#94a3b8] mt-1">
          Selecciona un rival del índice global para ejecutar operaciones hostiles, congelar su crecimiento y capturar cuota de mercado.
        </p>
      </div>

      {/* Hostile Command Deck for Selected Rival */}
      {selectedRival && (
        <div className="p-4 border-b border-[#1e2636] bg-[#120e12]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
            <div>
              <div className="text-[11px] text-[#ef4444] font-medium flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5" />
                Objetivo seleccionado
              </div>
              <div className="text-base font-bold text-[#eef1f6] mt-0.5">
                {selectedRival.name}{' '}
                <span className="text-xs font-normal text-[#94a3b8]">
                  · {selectedRival.company} · {selectedRival.country}
                </span>
              </div>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-sm font-bold text-[#eef1f6]">
                {selectedRival.wealth.formatMoney(state.notation)}
              </div>
              {selectedRival.frozenSec > 0 ? (
                <div className="text-[11px] text-[#38bdf8] flex items-center justify-end gap-1">
                  <Snowflake className="w-3 h-3" />
                  Congelado {Math.ceil(selectedRival.frozenSec)}s
                </div>
              ) : (
                <div className="text-[11px] text-[#10b981]">
                  {selectedRival.lastDeltaPct >= 0 ? '+' : ''}
                  {selectedRival.lastDeltaPct.toFixed(3)}%/s
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {HOSTILE_ACTIONS.map((action) => {
              const cdKey = `${selectedRival.id}:${action.id}`;
              const cooldown = state.hostileCooldowns[cdKey] ?? 0;
              const cost = getHostileCost(selectedRival, action.id);
              const stealPreview = selectedRival.wealth.mul(
                action.stealPctOfTarget * stats.hostileBonusMult
              );
              const canExecute = cooldown <= 0 && state.cash.gte(cost);

              return (
                <button
                  key={action.id}
                  type="button"
                  disabled={!canExecute}
                  onClick={() => onHostileAction(selectedRival.id, action.id)}
                  className={`p-3 text-left border transition-colors rounded-sm ${
                    canExecute
                      ? 'bg-[#1f1215] border-[#ef4444] hover:bg-[#ef4444] hover:text-[#090b10] text-[#eef1f6] cursor-pointer group'
                      : 'bg-[#090b10] border-[#1e2636] text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span>{action.name}</span>
                    <span className="font-mono tabular-nums text-[11px]">
                      {cooldown > 0
                        ? `Espera ${Math.ceil(cooldown)}s`
                        : `Costo ${cost.formatMoney(state.notation)}`}
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] opacity-85">
                    {action.description}
                  </div>
                  <div className="mt-1 font-mono tabular-nums text-[11px] text-[#10b981] group-hover:text-[#090b10]">
                    Botín estimado: +{stealPreview.formatMoney(state.notation)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top 20 Bloomberg-style Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#0c0f16] border-b border-[#1e2636] text-[11px] text-[#94a3b8]">
            <tr>
              <th className="py-2 px-3 font-medium w-12">#</th>
              <th className="py-2 px-3 font-medium">Magnate / Holding</th>
              <th className="py-2 px-3 font-medium hidden sm:table-cell">Sector</th>
              <th className="py-2 px-3 font-medium text-right">Patrimonio</th>
              <th className="py-2 px-3 font-medium text-right hidden md:table-cell">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#171d29] text-xs">
            {sortedRivals.map((r, i) => {
              const rank = i + 1;
              const isSelected = r.id === selectedRival?.id;
              const overtaken = playerWealth.gte(r.wealth);
              return (
                <tr
                  key={r.id}
                  onClick={() => setSelectedId(r.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#1a151b]'
                      : overtaken
                        ? 'bg-[#0c1714] hover:bg-[#10201c]'
                        : 'hover:bg-[#111621]'
                  }`}
                >
                  <td className="py-2.5 px-3 font-mono tabular-nums text-[#94a3b8]">
                    {rank}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#eef1f6] flex items-center gap-2">
                      <span>{r.name}</span>
                      {overtaken && (
                        <span className="font-mono text-[10px] text-[#10b981]">
                          Superado
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#64748b]">
                      {r.company} · {r.country}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-[#94a3b8] hidden sm:table-cell">
                    {r.sector}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-[#eef1f6] font-semibold">
                    {r.wealth.formatMoney(state.notation)}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right hidden md:table-cell">
                    {r.frozenSec > 0 ? (
                      <span className="text-[#38bdf8]">
                        Congelado {Math.ceil(r.frozenSec)}s
                      </span>
                    ) : (
                      <span className={r.lastDeltaPct >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                        {r.lastDeltaPct >= 0 ? '+' : ''}
                        {r.lastDeltaPct.toFixed(3)}%
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
