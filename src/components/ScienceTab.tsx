import { useState } from 'react';
import { ComputedStats, GameState, canPublishTheory } from '../game/engine';
import { BRANCH_META, ResearchBranch, THEORIES, THEORY_BY_ID } from '../game/theories';
import { COMPOUND_BY_ID } from '../game/chemistry';
import { Check, Lock } from 'lucide-react';

interface ScienceTabProps {
  state: GameState;
  stats: ComputedStats;
  onPublishTheory: (theoryId: string) => void;
}

export function ScienceTab({ state, stats, onPublishTheory }: ScienceTabProps) {
  const [branchFilter, setBranchFilter] = useState<'all' | ResearchBranch>('all');

  const visibleTheories =
    branchFilter === 'all'
      ? THEORIES
      : THEORIES.filter((t) => t.branch === branchFilter);

  return (
    <div className="flex flex-col h-full min-h-0 overflow-y-auto term-scroll">
      <div className="p-4 border-b border-[#1e2636] bg-[#0f131b]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#eef1f6] tracking-wide">
            Instituto de Investigación y Teorías
          </h2>
          <div className="font-mono text-xs tabular-nums text-[#eef1f6]">
            <span>{state.rp.toFixed(1)} RP</span>
            <span className="text-[#10b981] ml-2">+{stats.rpPerSec.toFixed(2)} RP/s</span>
            <span className="text-[#64748b] ml-2">
              · {state.theories.length}/{THEORIES.length} publicadas
            </span>
          </div>
        </div>
        <p className="text-xs text-[#94a3b8] mt-1">
          Invierte puntos de investigación, capital y compuestos sintéticos para publicar teorías que redefinen las leyes de tu imperio.
        </p>

        {/* Branch Filter Buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setBranchFilter('all')}
            className={`px-2.5 py-1 text-xs border cursor-pointer whitespace-nowrap transition-colors ${
              branchFilter === 'all'
                ? 'bg-[#f59e0b] border-[#f59e0b] text-[#090b10] font-semibold'
                : 'bg-[#090b10] border-[#1e2636] text-[#94a3b8] hover:text-[#eef1f6]'
            }`}
          >
            Todas (4 ramas)
          </button>
          {(Object.keys(BRANCH_META) as ResearchBranch[]).map((branch) => {
            const meta = BRANCH_META[branch];
            const doneCount = THEORIES.filter(
              (t) => t.branch === branch && state.theories.includes(t.id)
            ).length;
            const totalCount = THEORIES.filter((t) => t.branch === branch).length;
            const active = branchFilter === branch;
            return (
              <button
                key={branch}
                type="button"
                onClick={() => setBranchFilter(branch)}
                className={`px-2.5 py-1 text-xs border cursor-pointer whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'bg-[#1a2232] border-[#f59e0b] text-[#eef1f6] font-semibold'
                    : 'bg-[#090b10] border-[#1e2636] text-[#94a3b8] hover:text-[#eef1f6]'
                }`}
              >
                <span style={{ color: meta.color }}>{meta.short}</span>
                <span className="font-mono text-[10px] text-[#64748b] tabular-nums">
                  {doneCount}/{totalCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Theories List */}
      <div className="divide-y divide-[#171d29]">
        {visibleTheories.map((theory) => {
          const branch = BRANCH_META[theory.branch];
          const published = state.theories.includes(theory.id);
          const reqMet = !theory.requiresTheory || state.theories.includes(theory.requiresTheory);
          const canBuy = canPublishTheory(state, theory.id);
          const rpOk = state.rp >= theory.rpCost;
          const cashOk = state.cash.gte(theory.capitalCost);
          const compOk =
            !theory.requiredCompound ||
            (state.compounds[theory.requiredCompound.id] ?? 0) >= theory.requiredCompound.count;

          return (
            <div
              key={theory.id}
              className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                published ? 'bg-[#0d1614]' : 'hover:bg-[#111621]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-2 text-xs">
                  <span style={{ color: branch.color }} className="font-medium">
                    {branch.name}
                  </span>
                  <span aria-hidden="true" className="text-[#475569]">·</span>
                  <span className="text-[#10b981] font-mono">{theory.effectLabel}</span>
                </div>
                <h3 className="mt-1 text-sm font-semibold text-[#eef1f6] flex items-center gap-2">
                  {!reqMet && !published && <Lock className="w-3.5 h-3.5 text-[#64748b]" />}
                  <span>{theory.name}</span>
                </h3>
                <p className="text-xs text-[#94a3b8] mt-0.5">{theory.description}</p>

                {!published && (
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums">
                    <span className={rpOk ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                      {theory.rpCost} RP
                    </span>
                    <span className={cashOk ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                      {theory.capitalCost.formatMoney(state.notation)}
                    </span>
                    {theory.requiredCompound && (
                      <span className={compOk ? 'text-[#10b981]' : 'text-[#ef4444]'}>
                        {theory.requiredCompound.count}{' '}
                        {COMPOUND_BY_ID[theory.requiredCompound.id]?.formula ??
                          theory.requiredCompound.id}
                      </span>
                    )}
                    {theory.requiresTheory && !reqMet && (
                      <span className="text-[#64748b]">
                        Requiere: {THEORY_BY_ID[theory.requiresTheory]?.name}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {published ? (
                <div className="flex items-center gap-1.5 text-xs font-mono text-[#10b981] shrink-0 whitespace-nowrap">
                  <Check className="w-4 h-4" />
                  Publicada
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onPublishTheory(theory.id)}
                  className={`px-3.5 py-2 text-xs font-semibold border shrink-0 whitespace-nowrap transition-colors rounded-sm ${
                    canBuy
                      ? 'bg-[#2a200d] border-[#f59e0b] text-[#f59e0b] hover:bg-[#f59e0b] hover:text-[#090b10] cursor-pointer'
                      : 'bg-[#090b10] border-[#1e2636] text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  Publicar teoría
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
