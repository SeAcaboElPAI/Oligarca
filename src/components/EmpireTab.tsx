import { useMemo, useState } from 'react';
import {
  ALL_SECTORS,
  TIER_METAS,
  getMilestoneMultiplier,
  getNextMilestone,
} from '../game/sectors';
import { BigNum, calculateBulkCost, calculateMaxAffordable } from '../game/bignum';
import {
  BuyMode,
  ComputedStats,
  GameState,
  getCostDiscount,
  getDiscountedBaseCost,
  getSectorUnitProduction,
  getTierOwnedCount,
  isTierUnlocked,
} from '../game/engine';
import { ELEMENT_BY_ID } from '../game/chemistry';
import { Search, Lock } from 'lucide-react';

interface EmpireTabProps {
  state: GameState;
  stats: ComputedStats;
  buyMode: BuyMode;
  onChangeBuyMode: (mode: BuyMode) => void;
  onBuySector: (sectorId: string) => void;
}

export function EmpireTab({
  state,
  stats,
  buyMode,
  onChangeBuyMode,
  onBuySector,
}: EmpireTabProps) {
  const [selectedTier, setSelectedTier] = useState<number>(1);
  const [query, setQuery] = useState<string>('');

  const discount = getCostDiscount(state);
  const trimmedQuery = query.trim().toLowerCase();

  const filteredSectors = useMemo(() => {
    if (trimmedQuery) {
      return ALL_SECTORS.filter(
        (s) =>
          s.name.toLowerCase().includes(trimmedQuery) ||
          s.code.toLowerCase().includes(trimmedQuery) ||
          s.region.toLowerCase().includes(trimmedQuery)
      );
    }
    return ALL_SECTORS.filter((s) => s.tier === selectedTier);
  }, [selectedTier, trimmedQuery]);

  const activeTierMeta = TIER_METAS.find((m) => m.tier === selectedTier) ?? TIER_METAS[0];
  const tierUnlocked = isTierUnlocked(state, selectedTier);
  const totalOwnedSectors = Object.values(state.sectors).reduce((a, b) => a + b, 0);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Toolbar: Search + Buy Mode */}
      <div className="p-3 border-b border-[#1e2636] bg-[#0f131b] flex flex-wrap items-center justify-between gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <label htmlFor="sector-search" className="sr-only">
            Buscar entre los 340 sectores industriales
          </label>
          <Search className="w-3.5 h-3.5 text-[#64748b] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="sector-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar sector, código o región (340)..."
            className="w-full pl-8 pr-3 py-1.5 bg-[#090b10] border border-[#1e2636] focus:border-[#f59e0b] focus:outline-none text-xs text-[#eef1f6] placeholder:text-[#64748b] rounded-sm"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[11px] text-[#94a3b8] font-mono tabular-nums hidden sm:inline">
            {totalOwnedSectors} uds. totales
          </span>
          <div className="flex items-center border border-[#1e2636] bg-[#090b10]" role="group" aria-label="Cantidad de compra">
            {([1, 10, 100, 'MAX'] as BuyMode[]).map((mode) => (
              <button
                key={String(mode)}
                type="button"
                onClick={() => onChangeBuyMode(mode)}
                className={`px-2.5 py-1 text-xs font-mono cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  buyMode === mode
                    ? 'bg-[#f59e0b] text-[#090b10] font-semibold'
                    : 'text-[#94a3b8] hover:text-[#eef1f6]'
                }`}
              >
                {mode === 'MAX' ? 'MAX' : `x${mode}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tier Selector Bar (10 Tiers × 34 Sectors) */}
      <div className="px-3 py-2 border-b border-[#1e2636] bg-[#0c0f16] flex items-center gap-1 overflow-x-auto term-scroll">
        {TIER_METAS.map((meta) => {
          const unlocked = isTierUnlocked(state, meta.tier);
          const owned = getTierOwnedCount(state, meta.tier);
          const active = !trimmedQuery && selectedTier === meta.tier;
          return (
            <button
              key={meta.tier}
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedTier(meta.tier);
              }}
              className={`px-2.5 py-1 text-[11px] font-mono cursor-pointer whitespace-nowrap shrink-0 border transition-colors flex items-center gap-1.5 ${
                active
                  ? 'bg-[#1a2232] border-[#f59e0b] text-[#eef1f6] font-semibold'
                  : unlocked
                    ? 'bg-[#0f131b] border-[#1e2636] text-[#94a3b8] hover:text-[#eef1f6] hover:border-[#334155]'
                    : 'bg-[#090b10] border-[#171d29] text-[#475569] hover:text-[#64748b]'
              }`}
            >
              <span>T{meta.tier}</span>
              {unlocked ? (
                <span className="text-[10px] text-[#64748b] tabular-nums">{owned}</span>
              ) : (
                <Lock className="w-2.5 h-2.5" />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tier Summary Header */}
      <div className="px-4 py-2.5 border-b border-[#1e2636] bg-[#0d1118] flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-bold tracking-wide text-[#eef1f6] leading-tight">
            {trimmedQuery
              ? `Resultados de búsqueda: ${filteredSectors.length} sectores`
              : `Tier ${activeTierMeta.tier}. ${activeTierMeta.name}`}
          </h2>
          {!trimmedQuery && (
            <p className="text-xs text-[#94a3b8] mt-0.5">{activeTierMeta.theme}</p>
          )}
        </div>
        {!trimmedQuery && !tierUnlocked && (
          <div className="text-xs font-mono text-[#f59e0b] tabular-nums">
            Requiere ~{BigNum.fromLog10(activeTierMeta.unlockCostLog - 0.8).formatMoney(state.notation)} patrimonio
          </div>
        )}
      </div>

      {/* Sectors Table */}
      <div className="flex-1 overflow-y-auto term-scroll divide-y divide-[#171d29]" data-testid="sectors-list">
        {filteredSectors.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#94a3b8]">
            No se encontraron sectores para "{query}".
          </div>
        ) : (
          filteredSectors.map((sector) => {
            const owned = state.sectors[sector.id] ?? 0;
            const milestoneMult = getMilestoneMultiplier(owned);
            const { target, prev } = getNextMilestone(owned);
            const milestoneProgress = Math.min(100, Math.max(0, ((owned - prev) / Math.max(1, target - prev)) * 100));

            const discountedBase = getDiscountedBaseCost(sector.baseCost, discount);
            let buyCount = 1;
            let buyCost = BigNum.ZERO;
            if (buyMode === 'MAX') {
              const res = calculateMaxAffordable(discountedBase, owned, sector.growth, state.cash);
              buyCount = res.count > 0 ? res.count : 1;
              buyCost =
                res.count > 0
                  ? res.cost
                  : calculateBulkCost(discountedBase, owned, sector.growth, 1);
            } else {
              buyCount = buyMode;
              buyCost = calculateBulkCost(discountedBase, owned, sector.growth, buyCount);
            }

            const canAfford = state.cash.gte(buyCost) && buyCount > 0;
            const totalProd = getSectorUnitProduction(sector.id, state, stats.globalMult);
            const singleProd = sector.baseProd.mul(milestoneMult).mul(stats.globalMult);
            const elMeta = ELEMENT_BY_ID[sector.elementId];

            return (
              <div
                key={sector.id}
                className={`px-3 sm:px-4 py-2 flex items-center justify-between gap-3 transition-colors ${
                  canAfford ? 'hover:bg-[#131924]' : 'opacity-75 hover:bg-[#10151f]'
                }`}
              >
                {/* Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span className="font-mono text-[11px] text-[#64748b] shrink-0">
                      {sector.code}
                    </span>
                    <span className="text-[13px] font-semibold text-[#eef1f6] truncate">
                      {sector.name}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#94a3b8]">
                    <span>{sector.region}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums text-[#10b981]">
                      {owned > 0
                        ? `${totalProd.formatMoney(state.notation)}/s`
                        : `${singleProd.formatMoney(state.notation)}/u`}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums" style={{ color: elMeta.color }}>
                      +{sector.elementRate.toFixed(2)} {elMeta.symbol}/u
                    </span>
                    {sector.rpBase > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums text-[#38bdf8]">
                          +{sector.rpBase.toFixed(2)} RP/u
                        </span>
                      </>
                    )}
                    {milestoneMult > 1 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#f59e0b]">Hito x{milestoneMult}</span>
                      </>
                    )}
                    {(() => {
                      const nextSec = ALL_SECTORS[sector.index + 1];
                      const nextOwned = nextSec ? (state.sectors[nextSec.id] ?? 0) : 0;
                      if (nextOwned <= 0) return null;
                      return (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#a78bfa]">
                            Sinergia +{(nextOwned * sector.synergyBonusPct).toFixed(1)}%
                          </span>
                        </>
                      );
                    })()}
                  </div>

                  {/* Thin milestone bar */}
                  <div className="mt-1 flex items-center gap-2 max-w-xs">
                    <div className="flex-1 h-1 bg-[#19202e] overflow-hidden">
                      <div
                        className="h-full bg-[#10b981] transition-transform duration-150 origin-left"
                        style={{ transform: `scaleX(${milestoneProgress / 100})` }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-[#64748b] tabular-nums whitespace-nowrap">
                      {owned}/{target}
                    </span>
                  </div>
                </div>

                {/* Buy CTA */}
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuySector(sector.id)}
                  data-testid={`buy-${sector.id}`}
                  aria-label={`Comprar ${buyCount} de ${sector.name} por ${buyCost.formatMoney(state.notation)}`}
                  className={`px-3 py-1.5 min-w-[106px] text-right font-mono tabular-nums text-xs shrink-0 border transition-colors rounded-sm ${
                    canAfford
                      ? 'bg-[#132a24] border-[#10b981] text-[#eef1f6] hover:bg-[#10b981] hover:text-[#090b10] cursor-pointer'
                      : 'bg-[#0c0f16] border-[#1e2636] text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  <div className="font-semibold leading-tight">
                    +{buyMode === 'MAX' ? buyCount : buyMode}
                  </div>
                  <div className="text-[11px] leading-tight mt-0.5">
                    {buyCost.formatMoney(state.notation)}
                  </div>
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
