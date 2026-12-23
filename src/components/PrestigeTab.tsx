import { useState } from 'react';
import { ComputedStats, GameState, PRESTIGE_UPGRADES } from '../game/engine';
import { TIER_METAS } from '../game/sectors';
import { Download, RefreshCw, RotateCcw, Upload } from 'lucide-react';

interface PrestigeTabProps {
  state: GameState;
  stats: ComputedStats;
  onPrestige: () => void;
  onBuyPrestigeUpgrade: (id: string) => void;
  onToggleAutoBuy: (tier: number) => void;
  onExportBase64: () => string;
  onImportBase64: (b64: string) => boolean;
  onHardReset: () => void;
}

export function PrestigeTab({
  state,
  stats,
  onPrestige,
  onBuyPrestigeUpgrade,
  onToggleAutoBuy,
  onExportBase64,
  onImportBase64,
  onHardReset,
}: PrestigeTabProps) {
  const [transferBox, setTransferBox] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [confirmPrestige, setConfirmPrestige] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const unlockedAutoTiers = state.prestigeUpgrades.gip_auto ?? 0;

  const handleExport = () => {
    const encoded = onExportBase64();
    setTransferBox(encoded);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(encoded).catch(() => {});
      setStatusMsg('Partida exportada en Base64 y copiada al portapapeles.');
    } else {
      setStatusMsg('Partida exportada en el campo inferior.');
    }
  };

  const handleImport = () => {
    const ok = onImportBase64(transferBox);
    if (ok) {
      setStatusMsg('Partida importada correctamente.');
      setTransferBox('');
    } else {
      setStatusMsg('Código Base64 inválido. Verifica que esté completo.');
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 overflow-y-auto term-scroll">
      {/* Prestige Trigger Panel */}
      <div className="p-4 border-b border-[#1e2636] bg-[#0f131b]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold text-[#eef1f6] tracking-wide">
            Reestructuración Geopolítica y Automatización
          </h2>
          <span className="font-mono text-xs text-[#f59e0b] tabular-nums">
            GIP {state.gip} · Acciones Ocultas {state.reserveShares} · Ciclos {state.prestigeCount}
          </span>
        </div>
        <p className="text-xs text-[#94a3b8] mt-1">
          Ejecuta un Exilio Dorado para reiniciar capital y sectores a cambio de Puntos de Influencia Global (GIP) permanentes y Acciones de la Reserva Oculta.
        </p>

        <div className="mt-4 p-3.5 bg-[#090b10] border border-[#f59e0b]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs text-[#94a3b8]">Recompensa estimada ahora</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#f59e0b] tabular-nums">
              +{stats.pendingGip} GIP · +{stats.pendingShares} Acciones
            </div>
            <div className="text-[11px] text-[#64748b] font-mono tabular-nums">
              Umbral mínimo por ciclo: $250K acumulados (actual: {state.runEarned.formatMoney(state.notation)})
            </div>
          </div>

          {!confirmPrestige ? (
            <button
              type="button"
              disabled={stats.pendingGip <= 0}
              onClick={() => setConfirmPrestige(true)}
              className={`px-4 py-2.5 text-xs font-semibold flex items-center gap-2 border shrink-0 whitespace-nowrap rounded-sm transition-colors ${
                stats.pendingGip > 0
                  ? 'bg-[#f59e0b] border-[#f59e0b] text-[#090b10] hover:bg-[#fbbf24] cursor-pointer'
                  : 'bg-[#0f131b] border-[#1e2636] text-[#64748b] cursor-not-allowed'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Ejecutar prestigio
            </button>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onPrestige();
                  setConfirmPrestige(false);
                }}
                className="px-3 py-2 text-xs font-semibold bg-[#f59e0b] text-[#090b10] hover:bg-[#fbbf24] cursor-pointer rounded-sm whitespace-nowrap"
              >
                Confirmar reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmPrestige(false)}
                className="px-3 py-2 text-xs border border-[#1e2636] text-[#94a3b8] hover:text-[#eef1f6] cursor-pointer rounded-sm whitespace-nowrap"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Permanent Meta-Upgrades */}
      <div className="p-4 border-b border-[#1e2636]">
        <h3 className="text-xs font-semibold text-[#eef1f6] mb-2.5">
          Mejoras permanentes de la Reserva Oculta
        </h3>
        <div className="divide-y divide-[#171d29] border-t border-b border-[#1e2636]">
          {PRESTIGE_UPGRADES.map((u) => {
            const lvl = state.prestigeUpgrades[u.id] ?? 0;
            const maxed = lvl >= u.maxLevel;
            const cost = Math.round(u.costGip * Math.pow(1.65, lvl));
            const canBuy = !maxed && state.gip >= cost;

            return (
              <div
                key={u.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-semibold text-[#eef1f6]">{u.name}</span>
                    <span className="font-mono text-[11px] text-[#f59e0b] tabular-nums">
                      Nv. {lvl}/{u.maxLevel}
                    </span>
                  </div>
                  <p className="text-xs text-[#94a3b8] mt-0.5">{u.description}</p>
                </div>
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onBuyPrestigeUpgrade(u.id)}
                  className={`px-3 py-1.5 font-mono text-xs border shrink-0 whitespace-nowrap transition-colors rounded-sm ${
                    maxed
                      ? 'bg-[#0c1714] border-[#10b981]/50 text-[#10b981] cursor-default'
                      : canBuy
                        ? 'bg-[#2a200d] border-[#f59e0b] text-[#f59e0b] hover:bg-[#f59e0b] hover:text-[#090b10] cursor-pointer'
                        : 'bg-[#090b10] border-[#1e2636] text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  {maxed ? 'Máximo' : `${cost} GIP`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Auto-Buyers Panel */}
      <div className="p-4 border-b border-[#1e2636]">
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="text-xs font-semibold text-[#eef1f6]">
            Directores de compra automática (Auto-Buyers)
          </h3>
          <span className="font-mono text-[11px] text-[#94a3b8] tabular-nums">
            Tiers habilitados: {unlockedAutoTiers}/10
          </span>
        </div>
        {unlockedAutoTiers === 0 ? (
          <p className="text-xs text-[#64748b]">
            Adquiere "Directores de Holding (Auto-Compra)" con GIP para activar compras automáticas por Tier.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
            {TIER_METAS.slice(0, unlockedAutoTiers).map((m) => {
              const enabled = Boolean(state.autoBuyEnabled[m.tier]);
              return (
                <button
                  key={m.tier}
                  type="button"
                  onClick={() => onToggleAutoBuy(m.tier)}
                  className={`py-2 px-2 border text-xs font-mono cursor-pointer transition-colors ${
                    enabled
                      ? 'bg-[#132a24] border-[#10b981] text-[#10b981] font-semibold'
                      : 'bg-[#090b10] border-[#1e2636] text-[#94a3b8] hover:text-[#eef1f6]'
                  }`}
                >
                  T{m.tier} · {enabled ? 'ON' : 'OFF'}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Data Persistence: Export / Import Base64 / Hard Reset */}
      <div className="p-4">
        <h3 className="text-xs font-semibold text-[#eef1f6] mb-2">
          Persistencia, respaldo Base64 y reinicio completo
        </h3>
        <div className="flex flex-wrap items-center gap-2 mb-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="px-3 py-1.5 border border-[#1e2636] bg-[#141923] hover:border-[#f59e0b] text-xs text-[#eef1f6] flex items-center gap-1.5 cursor-pointer rounded-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar Base64
          </button>
          <button
            type="button"
            onClick={handleImport}
            className="px-3 py-1.5 border border-[#1e2636] bg-[#141923] hover:border-[#10b981] text-xs text-[#eef1f6] flex items-center gap-1.5 cursor-pointer rounded-sm"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar Base64
          </button>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3 py-1.5 border border-[#ef4444]/60 bg-[#1a0f12] hover:bg-[#ef4444] hover:text-[#090b10] text-xs text-[#ef4444] flex items-center gap-1.5 cursor-pointer rounded-sm transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Hard Reset
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onHardReset();
                  setConfirmReset(false);
                  setStatusMsg('Partida reiniciada desde cero.');
                }}
                className="px-3 py-1.5 bg-[#ef4444] text-[#090b10] font-semibold text-xs cursor-pointer rounded-sm"
              >
                Borrar todo
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1.5 border border-[#1e2636] text-xs text-[#94a3b8] cursor-pointer rounded-sm"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        <label htmlFor="save-base64" className="sr-only">
          Código de guardado Base64
        </label>
        <textarea
          id="save-base64"
          rows={3}
          value={transferBox}
          onChange={(e) => setTransferBox(e.target.value)}
          placeholder="Pega aquí un código Base64 exportado para restaurar tu imperio..."
          className="w-full p-2.5 bg-[#090b10] border border-[#1e2636] focus:border-[#f59e0b] focus:outline-none font-mono text-[11px] text-[#cbd5e1] rounded-sm resize-y"
        />
        {statusMsg && (
          <p className="mt-1.5 text-xs text-[#10b981] font-mono">{statusMsg}</p>
        )}
      </div>
    </div>
  );
}
