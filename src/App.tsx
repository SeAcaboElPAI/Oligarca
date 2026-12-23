import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BuyMode,
  GameState,
  OfflineSummary,
  SAVE_KEY,
  TabId,
  UNLOCK_THRESHOLDS,
  advanceGameState,
  applyOfflineProgress,
  buyPrestigeUpgrade,
  buyReactor,
  buySector,
  cloneState,
  computeStats,
  createInitialState,
  deserializeStateFromBase64,
  executeHostileAction,
  executePrestige,
  performManualOperation,
  publishTheory,
  resolveMarketEvent,
  serializeStateToBase64,
  startSynthesis,
} from './game/engine';
import { ElementId } from './game/sectors';
import { HostileActionId } from './game/forbes';
import { NotationMode } from './game/bignum';
import { LeftControlColumn } from './components/LeftControlColumn';
import { EmpireTab } from './components/EmpireTab';
import { ChemistryTab } from './components/ChemistryTab';
import { ScienceTab } from './components/ScienceTab';
import { ForbesTab } from './components/ForbesTab';
import { PrestigeTab } from './components/PrestigeTab';
import { RightIntelColumn } from './components/RightIntelColumn';
import { OfflineModal } from './components/OfflineModal';
import { Lock } from 'lucide-react';

const TAB_LABELS: Array<{ id: TabId; short: string; index: number }> = [
  { id: 'imperio', short: 'Imperio 340+', index: 1 },
  { id: 'laboratorio', short: 'Laboratorio', index: 2 },
  { id: 'ciencia', short: 'Teorías I+D', index: 3 },
  { id: 'forbes', short: 'Guerra Forbes', index: 4 },
  { id: 'prestigio', short: 'Prestigio', index: 5 },
];

export default function App() {
  const [bootData] = useState<{ state: GameState; offline: OfflineSummary | null }>(() => {
    try {
      const saved = window.localStorage.getItem(SAVE_KEY);
      if (saved) {
        const restored = deserializeStateFromBase64(saved);
        if (restored) {
          const elapsedSec = Math.max(0, (Date.now() - restored.lastSavedMs) / 1000);
          const { next, summary } = applyOfflineProgress(restored, elapsedSec);
          return { state: next, offline: summary };
        }
      }
    } catch {
      // Ignore storage errors
    }
    return { state: createInitialState(), offline: null };
  });

  const [state, setState] = useState<GameState>(bootData.state);
  const [offlineSummary, setOfflineSummary] = useState<OfflineSummary | null>(bootData.offline);
  const [activeTab, setActiveTab] = useState<TabId>('imperio');
  const [buyMode, setBuyMode] = useState<BuyMode>(1);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const stateRef = useRef<GameState>(state);
  stateRef.current = state;

  // Decoupled delta-time simulation loop (20Hz logical UI updates via performance.now())
  useEffect(() => {
    document.body.dataset.state = 'playing';
    let lastPerf = performance.now();
    let accumSec = 0;
    let rafId = 0;

    const loop = (now: number) => {
      const rawDt = Math.max(0, Math.min((now - lastPerf) / 1000, 0.25));
      lastPerf = now;
      accumSec += rawDt;

      if (accumSec >= 0.05) {
        const step = accumSec;
        accumSec = 0;
        setState((prev) => advanceGameState(prev, step, true));
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Auto-save to localStorage every 15 seconds + on page unload
  useEffect(() => {
    const saveNow = () => {
      try {
        const encoded = serializeStateToBase64(stateRef.current);
        window.localStorage.setItem(SAVE_KEY, encoded);
      } catch {
        // Ignore quota failures
      }
    };

    const timer = window.setInterval(saveNow, 15_000);
    window.addEventListener('beforeunload', saveNow);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('beforeunload', saveNow);
    };
  }, []);

  const stats = useMemo(() => computeStats(state), [state]);

  const handleManualSave = useCallback(() => {
    try {
      const encoded = serializeStateToBase64(stateRef.current);
      window.localStorage.setItem(SAVE_KEY, encoded);
      setSaveFeedback('Guardado en localStorage');
      window.setTimeout(() => setSaveFeedback(null), 2000);
    } catch {
      setSaveFeedback('Error al guardar');
      window.setTimeout(() => setSaveFeedback(null), 2000);
    }
  }, []);

  const handleManualOp = useCallback(() => {
    setState((prev) => performManualOperation(prev).next);
  }, []);

  const handleBuySector = useCallback(
    (sectorId: string) => {
      setState((prev) => buySector(prev, sectorId, buyMode).next);
    },
    [buyMode]
  );

  const handleBuyReactor = useCallback((elementId: ElementId) => {
    setState((prev) => buyReactor(prev, elementId));
  }, []);

  const handleStartSynth = useCallback((compoundId: string) => {
    setState((prev) => startSynthesis(prev, compoundId));
  }, []);

  const handlePublishTheory = useCallback((theoryId: string) => {
    setState((prev) => publishTheory(prev, theoryId));
  }, []);

  const handleHostileAction = useCallback((targetId: string, actionId: HostileActionId) => {
    setState((prev) => executeHostileAction(prev, targetId, actionId).next);
  }, []);

  const handleResolveEvent = useCallback((optionId: string) => {
    setState((prev) => resolveMarketEvent(prev, optionId));
  }, []);

  const handlePrestige = useCallback(() => {
    setState((prev) => executePrestige(prev));
    setActiveTab('imperio');
  }, []);

  const handleBuyPrestigeUpgrade = useCallback((upgradeId: string) => {
    setState((prev) => buyPrestigeUpgrade(prev, upgradeId));
  }, []);

  const handleToggleAutoBuy = useCallback((tier: number) => {
    setState((prev) => {
      const next = cloneState(prev);
      next.autoBuyEnabled[tier] = !next.autoBuyEnabled[tier];
      return next;
    });
  }, []);

  const handleChangeNotation = useCallback((mode: NotationMode) => {
    setState((prev) => ({ ...cloneState(prev), notation: mode }));
  }, []);

  const handleExportBase64 = useCallback(() => {
    return serializeStateToBase64(stateRef.current);
  }, []);

  const handleImportBase64 = useCallback((b64: string) => {
    const restored = deserializeStateFromBase64(b64);
    if (!restored) return false;
    setState(restored);
    try {
      window.localStorage.setItem(SAVE_KEY, serializeStateToBase64(restored));
    } catch {
      // ignore
    }
    return true;
  }, []);

  const handleHardReset = useCallback(() => {
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    const fresh = createInitialState();
    setState(fresh);
    setActiveTab('imperio');
  }, []);

  // Next locked tab hint for progressive discovery feel
  const nextLockedTab = useMemo(() => {
    const candidates: Array<{ id: TabId; label: string }> = [
      { id: 'ciencia', label: 'Teorías I+D' },
      { id: 'forbes', label: 'Guerra Forbes' },
      { id: 'prestigio', label: 'Prestigio' },
    ];
    for (const c of candidates) {
      if (!state.unlockedTabs.includes(c.id)) {
        return {
          ...c,
          threshold: UNLOCK_THRESHOLDS[c.id as 'ciencia' | 'forbes' | 'prestigio'],
        };
      }
    }
    return null;
  }, [state.unlockedTabs]);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#090b10] text-[#eef1f6] overflow-x-hidden">
      {/* Compact Brutalist Terminal Top Bar */}
      <header className="h-12 px-4 border-b border-[#1e2636] bg-[#0c0f16] flex items-center justify-between gap-4 shrink-0">
        <div className="font-display text-xl font-bold tracking-wider text-[#eef1f6] whitespace-nowrap shrink-0">
          OLIGARCH<span className="text-[#f59e0b]">:</span> THE SINGULARITY ENGINE
        </div>

        <div className="hidden md:flex items-center gap-6 text-xs font-mono tabular-nums text-[#94a3b8]">
          <span>
            Patrimonio{' '}
            <strong className="text-[#eef1f6]">
              {state.lifetimeEarned.formatMoney(state.notation)}
            </strong>
          </span>
          <span>
            Forbes <strong className="text-[#f59e0b]">#{stats.forbesRank}</strong>
          </span>
          {nextLockedTab && (
            <span className="text-[#64748b]">
              Próximo sistema ({nextLockedTab.label}):{' '}
              {nextLockedTab.threshold.formatMoney(state.notation)}
            </span>
          )}
        </div>
      </header>

      {/* 3-Column Financial Terminal Layout */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[288px_minmax(0,1fr)_304px]">
        <LeftControlColumn
          state={state}
          stats={stats}
          onManualOp={handleManualOp}
          onChangeNotation={handleChangeNotation}
          onManualSave={handleManualSave}
          saveFeedback={saveFeedback}
        />

        {/* Center Column: Dynamic Tabs */}
        <main className="flex flex-col min-h-[520px] lg:min-h-0 bg-[#090b10]">
          {/* Progressive Tabs Bar */}
          <nav
            aria-label="Sistemas del imperio"
            className="flex items-center border-b border-[#1e2636] bg-[#0c0f16] overflow-x-auto term-scroll shrink-0"
          >
            {TAB_LABELS.map((tab) => {
              const unlocked = state.unlockedTabs.includes(tab.id);
              const active = activeTab === tab.id;
              // Progressive Evolve-style discovery: show unlocked tabs + the very next locked tab as a teaser
              const isNextTeaser = nextLockedTab?.id === tab.id;
              if (!unlocked && !isNextTeaser) return null;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={!unlocked}
                  onClick={() => unlocked && setActiveTab(tab.id)}
                  className={`px-3.5 py-2.5 text-xs font-medium border-r border-[#1e2636] flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#090b10] text-[#f59e0b] font-semibold border-b-2 border-b-[#f59e0b]'
                      : unlocked
                        ? 'text-[#cbd5e1] hover:text-[#eef1f6] hover:bg-[#131924] cursor-pointer'
                        : 'text-[#64748b] cursor-not-allowed'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-70">[{tab.index}]</span>
                  <span>{tab.short}</span>
                  {!unlocked && (
                    <span className="flex items-center gap-1 font-mono text-[10px] text-[#64748b] tabular-nums">
                      <Lock className="w-3 h-3" />
                      {nextLockedTab?.threshold.formatMoney(state.notation)}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Active Workspace */}
          <div className="flex-1 min-h-0 flex flex-col">
            {activeTab === 'imperio' && (
              <EmpireTab
                state={state}
                stats={stats}
                buyMode={buyMode}
                onChangeBuyMode={setBuyMode}
                onBuySector={handleBuySector}
              />
            )}
            {activeTab === 'laboratorio' && (
              <ChemistryTab
                state={state}
                stats={stats}
                onBuyReactor={handleBuyReactor}
                onStartSynth={handleStartSynth}
              />
            )}
            {activeTab === 'ciencia' && (
              <ScienceTab
                state={state}
                stats={stats}
                onPublishTheory={handlePublishTheory}
              />
            )}
            {activeTab === 'forbes' && (
              <ForbesTab
                state={state}
                stats={stats}
                onHostileAction={handleHostileAction}
              />
            )}
            {activeTab === 'prestigio' && (
              <PrestigeTab
                state={state}
                stats={stats}
                onPrestige={handlePrestige}
                onBuyPrestigeUpgrade={handleBuyPrestigeUpgrade}
                onToggleAutoBuy={handleToggleAutoBuy}
                onExportBase64={handleExportBase64}
                onImportBase64={handleImportBase64}
                onHardReset={handleHardReset}
              />
            )}
          </div>
        </main>

        <RightIntelColumn
          state={state}
          stats={stats}
          onResolveEvent={handleResolveEvent}
          onOpenForbes={() => setActiveTab('forbes')}
        />
      </div>

      {offlineSummary && (
        <OfflineModal
          summary={offlineSummary}
          notation={state.notation}
          onClose={() => setOfflineSummary(null)}
        />
      )}
    </div>
  );
}
