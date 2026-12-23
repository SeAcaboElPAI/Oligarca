import { OfflineSummary } from '../game/engine';
import { NotationMode } from '../game/bignum';
import { ELEMENT_BY_ID } from '../game/chemistry';
import { ElementId } from '../game/sectors';

interface OfflineModalProps {
  summary: OfflineSummary;
  notation: NotationMode;
  onClose: () => void;
}

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

export function OfflineModal({ summary, notation, onClose }: OfflineModalProps) {
  const elementEntries = Object.entries(summary.elementsGained).filter(
    ([, val]) => (val ?? 0) >= 0.1
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-[#05070b]/85 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-title"
    >
      <div className="w-full max-w-md bg-[#0f131b] border border-[#f59e0b] p-5">
        <div className="text-xs font-mono text-[#f59e0b]">Progreso offline acreditado</div>
        <h2
          id="offline-title"
          className="mt-1 font-display text-2xl font-bold text-[#eef1f6] tracking-wide"
        >
          Balance de ausencia
        </h2>
        <p className="mt-1 text-xs text-[#94a3b8]">
          Estuviste ausente {formatDuration(summary.elapsedSec)} (contabilizados{' '}
          {formatDuration(summary.cappedSec)} al 75% de eficiencia).
        </p>

        <div className="mt-4 divide-y divide-[#1e2636] border-t border-b border-[#1e2636] text-xs font-mono tabular-nums">
          <div className="py-2 flex items-center justify-between">
            <span className="text-[#94a3b8]">Capital generado</span>
            <span className="text-[#10b981] font-bold">
              +{summary.cashGained.formatMoney(notation)}
            </span>
          </div>
          {summary.rpGained >= 0.05 && (
            <div className="py-2 flex items-center justify-between">
              <span className="text-[#94a3b8]">Puntos de investigación</span>
              <span className="text-[#38bdf8] font-semibold">
                +{summary.rpGained.toFixed(1)} RP
              </span>
            </div>
          )}
          {elementEntries.map(([elId, amount]) => {
            const el = ELEMENT_BY_ID[elId as ElementId];
            return (
              <div key={elId} className="py-2 flex items-center justify-between">
                <span className="text-[#94a3b8]">{el?.name ?? elId}</span>
                <span className="text-[#eef1f6]">+{(amount ?? 0).toFixed(1)}</span>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full py-2.5 px-4 bg-[#f59e0b] hover:bg-[#fbbf24] text-[#090b10] font-semibold text-sm cursor-pointer rounded-sm"
        >
          Continuar operando
        </button>
      </div>
    </div>
  );
}
