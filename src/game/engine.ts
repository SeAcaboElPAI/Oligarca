import { BigNum, BigNumJSON, NotationMode, calculateBulkCost, calculateMaxAffordable } from './bignum';
import {
  ALL_SECTORS,
  ElementId,
  SECTOR_BY_ID,
  TIER_METAS,
  getMilestoneMultiplier,
} from './sectors';
import { COMPOUND_BY_ID, COMPOUNDS, ELEMENTS, ELEMENT_BY_ID } from './chemistry';
import { THEORIES, THEORY_BY_ID } from './theories';
import {
  BillionaireRuntime,
  HOSTILE_ACTIONS,
  HostileActionId,
  calculatePlayerForbesRank,
  createInitialForbes,
} from './forbes';
import { ActiveMarketEvent, pickRandomEvent } from './events';

export type BuyMode = 1 | 10 | 100 | 'MAX';
export type TabId = 'imperio' | 'laboratorio' | 'ciencia' | 'forbes' | 'prestigio';

export interface NewsEntry {
  id: number;
  time: string;
  text: string;
  tone: 'neutral' | 'gain' | 'alert' | 'prestige';
}

export interface SynthJob {
  compoundId: string;
  elapsedSec: number;
  durationSec: number;
}

export interface PrestigeUpgradeDef {
  id: string;
  name: string;
  description: string;
  costGip: number;
  maxLevel: number;
  effectType: 'income_pow' | 'click_pow' | 'rp_pow' | 'discount' | 'autobuy_tier' | 'offline_cap' | 'synth_speed';
  valuePerLevel: number;
}

export const PRESTIGE_UPGRADES: PrestigeUpgradeDef[] = [
  {
    id: 'gip_hegemonia',
    name: 'Fondo de Reserva Oculta',
    description: '+150% ingresos globales compuestos por nivel.',
    costGip: 1,
    maxLevel: 25,
    effectType: 'income_pow',
    valuePerLevel: 2.5,
  },
  {
    id: 'gip_ciencia',
    name: 'Academia Cerrada de Siberia',
    description: '+100% generación de RP por nivel.',
    costGip: 2,
    maxLevel: 15,
    effectType: 'rp_pow',
    valuePerLevel: 2,
  },
  {
    id: 'gip_descuento',
    name: 'Decretos de Privatización',
    description: '-4% coste de todos los sectores por nivel (máx. 40%).',
    costGip: 3,
    maxLevel: 10,
    effectType: 'discount',
    valuePerLevel: 4,
  },
  {
    id: 'gip_auto',
    name: 'Directores de Holding (Auto-Compra)',
    description: 'Desbloquea compra automática para Tiers adicionales.',
    costGip: 2,
    maxLevel: 10,
    effectType: 'autobuy_tier',
    valuePerLevel: 1,
  },
  {
    id: 'gip_sintesis',
    name: 'Reactores Catalíticos Paralelos',
    description: '+50% velocidad de síntesis química por nivel.',
    costGip: 2,
    maxLevel: 10,
    effectType: 'synth_speed',
    valuePerLevel: 0.5,
  },
  {
    id: 'gip_offline',
    name: 'Cuentas Autónomas Offshore',
    description: '+6h límite de progreso offline por nivel.',
    costGip: 3,
    maxLevel: 8,
    effectType: 'offline_cap',
    valuePerLevel: 6,
  },
];

export const PRESTIGE_UPGRADE_BY_ID: Record<string, PrestigeUpgradeDef> = Object.fromEntries(
  PRESTIGE_UPGRADES.map((u) => [u.id, u])
);

export const UNLOCK_THRESHOLDS = {
  laboratorio: BigNum.from(0), // Available from start alongside Imperio (2 initial tabs)
  ciencia: BigNum.from(1500),
  forbes: BigNum.from(10_000),
  prestigio: BigNum.from(250_000),
};

export interface OfflineSummary {
  elapsedSec: number;
  cappedSec: number;
  cashGained: BigNum;
  rpGained: number;
  elementsGained: Partial<Record<ElementId, number>>;
}

export interface GameState {
  version: number;
  cash: BigNum;
  runEarned: BigNum;
  lifetimeEarned: BigNum;
  influence: number;
  rp: number;
  gip: number;
  totalGipEarned: number;
  reserveShares: number;
  prestigeCount: number;
  prestigeUpgrades: Record<string, number>;
  sectors: Record<string, number>;
  reactors: Record<ElementId, number>;
  elements: Record<ElementId, number>;
  compounds: Record<string, number>;
  discoveredCompounds: string[];
  activeSynth: SynthJob | null;
  theories: string[];
  forbes: BillionaireRuntime[];
  lastForbesRank: number;
  hostileCooldowns: Record<string, number>;
  activeEvent: ActiveMarketEvent | null;
  nextEventTimerSec: number;
  eventMult: number;
  eventMultRemainingSec: number;
  comboCount: number;
  comboTimerSec: number;
  autoBuyEnabled: Record<number, boolean>;
  autoBuyTimerSec: number;
  autoClickAccumulator: number;
  totalClicks: number;
  notation: NotationMode;
  news: NewsEntry[];
  newsSeq: number;
  lastSavedMs: number;
  unlockedTabs: TabId[];
}

export interface ComputedStats {
  cashPerSec: BigNum;
  rpPerSec: number;
  clickPower: BigNum;
  globalMult: BigNum;
  costDiscount: number; // 0..0.65
  synthSpeedMult: number;
  autoClicksPerSec: number;
  comboMult: number;
  hostileBonusMult: number;
  elementRates: Record<ElementId, number>;
  forbesRank: number;
  nextRival: BillionaireRuntime | null;
  pendingGip: number;
  pendingShares: number;
  offlineCapHours: number;
}

export const SAVE_KEY = 'oligarch_singularity_save_v1';

function emptyElements(): Record<ElementId, number> {
  return {
    carbono: 0,
    litio: 0,
    titanio: 0,
    silicio: 0,
    uranio: 0,
    grafeno: 0,
    iridio: 0,
    helio3: 0,
  };
}

function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
}

export function appendNews(
  state: GameState,
  text: string,
  tone: NewsEntry['tone'] = 'neutral'
): void {
  state.newsSeq += 1;
  state.news = [
    { id: state.newsSeq, time: nowTimeStr(), text, tone },
    ...state.news,
  ].slice(0, 45);
}

export function createInitialState(): GameState {
  const state: GameState = {
    version: 1,
    cash: BigNum.from(25),
    runEarned: BigNum.from(25),
    lifetimeEarned: BigNum.from(25),
    influence: 0,
    rp: 0,
    gip: 0,
    totalGipEarned: 0,
    reserveShares: 0,
    prestigeCount: 0,
    prestigeUpgrades: {},
    sectors: {},
    reactors: emptyElements(),
    elements: emptyElements(),
    compounds: {},
    discoveredCompounds: COMPOUNDS.filter((c) => !c.hidden).map((c) => c.id),
    activeSynth: null,
    theories: [],
    forbes: createInitialForbes(),
    lastForbesRank: 500,
    hostileCooldowns: {},
    activeEvent: null,
    nextEventTimerSec: 38,
    eventMult: 1,
    eventMultRemainingSec: 0,
    comboCount: 0,
    comboTimerSec: 0,
    autoBuyEnabled: {},
    autoBuyTimerSec: 0,
    autoClickAccumulator: 0,
    totalClicks: 0,
    notation: 'suffix',
    news: [
      {
        id: 1,
        time: nowTimeStr(),
        text: 'Terminal inicializada. 1992: acceso concedido a licencias de materias primas.',
        tone: 'neutral',
      },
      {
        id: 2,
        time: nowTimeStr(),
        text: 'Rango Forbes actual: #500. Escala tu patrimonio para desbloquear I+D, Guerra Forbes y Prestigio.',
        tone: 'neutral',
      },
    ],
    newsSeq: 2,
    lastSavedMs: Date.now(),
    unlockedTabs: ['imperio', 'laboratorio'],
  };

  // Seed small starting carbon so Laboratory feels immediately readable
  state.elements.carbono = 4;
  return state;
}

export function cloneState(state: GameState): GameState {
  return {
    ...state,
    prestigeUpgrades: { ...state.prestigeUpgrades },
    sectors: { ...state.sectors },
    reactors: { ...state.reactors },
    elements: { ...state.elements },
    compounds: { ...state.compounds },
    discoveredCompounds: [...state.discoveredCompounds],
    activeSynth: state.activeSynth ? { ...state.activeSynth } : null,
    theories: [...state.theories],
    forbes: state.forbes.map((f) => ({ ...f })),
    hostileCooldowns: { ...state.hostileCooldowns },
    activeEvent: state.activeEvent ? { ...state.activeEvent } : null,
    autoBuyEnabled: { ...state.autoBuyEnabled },
    news: [...state.news],
    unlockedTabs: [...state.unlockedTabs],
  };
}

export function getCostDiscount(state: GameState): number {
  let pct = 0;
  // Compounds
  const poly = state.compounds.polimero_auto ?? 0;
  pct += Math.min(35, poly * 2);
  // Theories
  for (const tid of state.theories) {
    const t = THEORY_BY_ID[tid];
    if (t?.discountBonus) pct += t.discountBonus;
  }
  // Prestige upgrades
  const privLvl = state.prestigeUpgrades.gip_descuento ?? 0;
  pct += privLvl * 4;
  return Math.min(0.65, pct / 100);
}

export function getDiscountedBaseCost(baseCost: BigNum, discount: number): BigNum {
  return baseCost.mul(Math.max(0.35, 1 - discount));
}

export function getSectorUnitProduction(
  sectorId: string,
  state: GameState,
  globalMult: BigNum
): BigNum {
  const def = SECTOR_BY_ID[sectorId];
  if (!def) return BigNum.ZERO;
  const owned = state.sectors[sectorId] ?? 0;
  if (owned <= 0) return BigNum.ZERO;

  const milestoneMult = getMilestoneMultiplier(owned);
  // Cross-sector synergy: owning units of the next sector boosts this sector slightly
  const nextSector = ALL_SECTORS[def.index + 1];
  const nextOwned = nextSector ? (state.sectors[nextSector.id] ?? 0) : 0;
  const synergyMult = 1 + nextOwned * (def.synergyBonusPct / 100);

  return def.baseProd
    .mul(owned)
    .mul(milestoneMult)
    .mul(synergyMult)
    .mul(globalMult);
}

export function calculatePrestigeGain(runEarned: BigNum): { gip: number; shares: number } {
  const minLog = 5.4; // ~$250K threshold for first prestige
  const log = runEarned.isZero() ? 0 : runEarned.log10();
  if (log < minLog) return { gip: 0, shares: 0 };
  const gip = Math.floor(Math.pow(10, (log - minLog) * 0.42));
  const shares = Math.floor(Math.max(1, gip * 2.5));
  return { gip: Math.max(1, gip), shares };
}

export function computeStats(state: GameState): ComputedStats {
  let globalMult = BigNum.ONE;
  let rpMult = 1;
  let clickMult = 1;
  let synthSpeedMult = 1;
  let autoClicksPerSec = 0;
  let hostileBonusMult = 1;

  // Unspent GIP gives +15% global income each, reserve shares give +8% each
  if (state.gip > 0) {
    globalMult = globalMult.mul(1 + state.gip * 0.15);
  }
  if (state.reserveShares > 0) {
    globalMult = globalMult.mul(1 + state.reserveShares * 0.08);
  }

  // Prestige upgrades
  const hegLvl = state.prestigeUpgrades.gip_hegemonia ?? 0;
  if (hegLvl > 0) globalMult = globalMult.mul(BigNum.from(2.5).pow(hegLvl));

  const sciLvl = state.prestigeUpgrades.gip_ciencia ?? 0;
  if (sciLvl > 0) rpMult *= Math.pow(2, sciLvl);

  const synthLvl = state.prestigeUpgrades.gip_sintesis ?? 0;
  if (synthLvl > 0) synthSpeedMult *= 1 + synthLvl * 0.5;

  const offlineLvl = state.prestigeUpgrades.gip_offline ?? 0;
  const offlineCapHours = 4 + offlineLvl * 6;

  // Compounds
  for (const c of COMPOUNDS) {
    const qty = state.compounds[c.id] ?? 0;
    if (qty <= 0) continue;
    const bonusFactor = 1 + (c.bonusPctPerUnit * qty) / 100;
    if (c.bonusType === 'global_income') globalMult = globalMult.mul(bonusFactor);
    if (c.bonusType === 'click_power') clickMult *= bonusFactor;
    if (c.bonusType === 'rp_gain') rpMult *= bonusFactor;
    if (c.bonusType === 'synth_speed') synthSpeedMult *= bonusFactor;
    if (c.id === 'materia_prog') clickMult *= 1 + qty;
  }

  // Theories
  for (const tid of state.theories) {
    const t = THEORY_BY_ID[tid];
    if (!t) continue;
    globalMult = globalMult.mul(t.globalMultBonus);
    if (t.rpMultBonus) rpMult *= t.rpMultBonus;
    if (t.clickMultBonus) clickMult *= t.clickMultBonus;
    if (t.autoClickBonus) autoClicksPerSec += t.autoClickBonus;
    if (t.hostilePowerBonus) hostileBonusMult += t.hostilePowerBonus;
  }

  // Active event multiplier
  if (state.eventMultRemainingSec > 0 && state.eventMult > 1) {
    globalMult = globalMult.mul(state.eventMult);
  }

  // Combo multiplier on active clicking
  const comboMult = 1 + Math.min(20, state.comboCount) * 0.08;

  // Element production rates & sector totals
  const elementRates = emptyElements();
  let cashPerSec = BigNum.ZERO;
  let rpBase = 0.05; // tiny baseline so player can explore ciencia smoothly

  for (const s of ALL_SECTORS) {
    const owned = state.sectors[s.id] ?? 0;
    if (owned <= 0) continue;
    cashPerSec = cashPerSec.add(getSectorUnitProduction(s.id, state, globalMult));
    elementRates[s.elementId] += s.elementRate * owned;
    if (s.rpBase > 0) {
      rpBase += s.rpBase * owned;
    }
  }

  // Element reactors
  for (const el of ELEMENTS) {
    const rCount = state.reactors[el.id] ?? 0;
    if (rCount > 0) {
      elementRates[el.id] += el.reactorBaseRate * rCount;
    }
  }

  // Baseline RP comes once Ciencia tab is unlocked or sectors owned
  const rpPerSec =
    state.unlockedTabs.includes('ciencia') || state.theories.length > 0
      ? rpBase * rpMult
      : rpBase * 0.5 * rpMult;

  const baseClick = BigNum.from(2).add(cashPerSec.mul(0.06));
  const clickPower = baseClick.mul(clickMult).mul(comboMult).mul(state.gip > 0 ? 1 + state.gip * 0.05 : 1);

  const { rank, nextTarget } = calculatePlayerForbesRank(state.lifetimeEarned.max(state.cash), state.forbes);
  const { gip: pendingGip, shares: pendingShares } = calculatePrestigeGain(state.runEarned);

  return {
    cashPerSec,
    rpPerSec,
    clickPower,
    globalMult,
    costDiscount: getCostDiscount(state),
    synthSpeedMult,
    autoClicksPerSec,
    comboMult,
    hostileBonusMult,
    elementRates,
    forbesRank: rank,
    nextRival: nextTarget,
    pendingGip,
    pendingShares,
    offlineCapHours,
  };
}

export function checkTabUnlocks(state: GameState): void {
  const wealth = state.lifetimeEarned.max(state.cash);
  const checks: Array<{ tab: Exclude<TabId, 'imperio'>; label: string }> = [
    { tab: 'ciencia', label: 'Instituto de Investigación y Teorías Científicas' },
    { tab: 'forbes', label: 'Índice Forbes en Tiempo Real y Guerra Corporativa' },
    { tab: 'prestigio', label: 'Sistema de Prestigio y Automatización' },
  ];

  for (const item of checks) {
    if (!state.unlockedTabs.includes(item.tab) && wealth.gte(UNLOCK_THRESHOLDS[item.tab])) {
      state.unlockedTabs.push(item.tab);
      appendNews(state, `NUEVO SISTEMA DESBLOQUEADO: ${item.label}.`, 'prestige');
    }
  }
}

export function checkHiddenCompoundDiscovery(state: GameState): void {
  const reveal = (id: string, condition: boolean) => {
    if (condition && !state.discoveredCompounds.includes(id)) {
      state.discoveredCompounds.push(id);
      const def = COMPOUND_BY_ID[id];
      appendNews(state, `FÓRMULA OCULTA DESCUBIERTA: ${def.name} (${def.formula}).`, 'gain');
    }
  };

  reveal('isotopo_115', (state.compounds.aleacion_r99 ?? 0) >= 1);
  reveal('nanotubo_k', (state.compounds.polimero_auto ?? 0) >= 1);
  reveal('supercond_om', (state.compounds.isotopo_115 ?? 0) >= 1);
  reveal('materia_prog', (state.compounds.nanotubo_k ?? 0) >= 1);
}

export function buySector(
  state: GameState,
  sectorId: string,
  mode: BuyMode
): { next: GameState; bought: number } {
  const def = SECTOR_BY_ID[sectorId];
  if (!def) return { next: state, bought: 0 };

  const discount = getCostDiscount(state);
  const base = getDiscountedBaseCost(def.baseCost, discount);
  const owned = state.sectors[sectorId] ?? 0;

  let count = 0;
  let cost = BigNum.ZERO;
  if (mode === 'MAX') {
    const res = calculateMaxAffordable(base, owned, def.growth, state.cash);
    count = res.count;
    cost = res.cost;
  } else {
    count = mode;
    cost = calculateBulkCost(base, owned, def.growth, count);
    if (state.cash.lt(cost)) return { next: state, bought: 0 };
  }

  if (count <= 0 || state.cash.lt(cost)) return { next: state, bought: 0 };

  const next = cloneState(state);
  next.cash = next.cash.subClampZero(cost);
  next.sectors[sectorId] = owned + count;
  next.influence += Math.max(0.1, def.tier * 0.25 * count);

  // Check if a milestone was crossed
  const prevMult = getMilestoneMultiplier(owned);
  const newMult = getMilestoneMultiplier(owned + count);
  if (newMult > prevMult) {
    appendNews(next, `Hito alcanzado en ${def.name}: producción x${newMult}.`, 'gain');
  }

  return { next, bought: count };
}

export function performManualOperation(state: GameState): { next: GameState; gained: BigNum } {
  const next = cloneState(state);
  next.comboCount = Math.min(20, next.comboCount + 1);
  next.comboTimerSec = 2.6;
  next.totalClicks += 1;

  const stats = computeStats(next);
  const gained = stats.clickPower;
  next.cash = next.cash.add(gained);
  next.runEarned = next.runEarned.add(gained);
  next.lifetimeEarned = next.lifetimeEarned.add(gained);
  next.influence += 0.2;
  next.elements.carbono = (next.elements.carbono ?? 0) + 0.35;

  checkTabUnlocks(next);
  return { next, gained };
}

export function getReactorCost(elementId: ElementId, owned: number, discount: number): BigNum {
  const meta = ELEMENT_BY_ID[elementId];
  const base = getDiscountedBaseCost(BigNum.fromLog10(meta.reactorBaseCostLog), discount);
  return calculateBulkCost(base, owned, meta.growth, 1);
}

export function buyReactor(state: GameState, elementId: ElementId): GameState {
  const owned = state.reactors[elementId] ?? 0;
  const cost = getReactorCost(elementId, owned, getCostDiscount(state));
  if (state.cash.lt(cost)) return state;
  const next = cloneState(state);
  next.cash = next.cash.subClampZero(cost);
  next.reactors[elementId] = owned + 1;
  return next;
}

export function canStartSynthesis(state: GameState, compoundId: string): boolean {
  if (state.activeSynth) return false;
  const def = COMPOUND_BY_ID[compoundId];
  if (!def) return false;
  if (!state.discoveredCompounds.includes(compoundId)) return false;

  for (const [el, amt] of Object.entries(def.ingredients)) {
    if ((state.elements[el as ElementId] ?? 0) < (amt ?? 0)) return false;
  }
  if (def.compoundIngredients) {
    for (const [cid, amt] of Object.entries(def.compoundIngredients)) {
      if ((state.compounds[cid] ?? 0) < amt) return false;
    }
  }
  return true;
}

export function startSynthesis(state: GameState, compoundId: string): GameState {
  if (!canStartSynthesis(state, compoundId)) return state;
  const def = COMPOUND_BY_ID[compoundId];
  const next = cloneState(state);

  for (const [el, amt] of Object.entries(def.ingredients)) {
    next.elements[el as ElementId] = Math.max(0, (next.elements[el as ElementId] ?? 0) - (amt ?? 0));
  }
  if (def.compoundIngredients) {
    for (const [cid, amt] of Object.entries(def.compoundIngredients)) {
      next.compounds[cid] = Math.max(0, (next.compounds[cid] ?? 0) - amt);
    }
  }

  next.activeSynth = {
    compoundId,
    elapsedSec: 0,
    durationSec: def.synthTimeSec,
  };
  return next;
}

export function canPublishTheory(state: GameState, theoryId: string): boolean {
  if (state.theories.includes(theoryId)) return false;
  const def = THEORY_BY_ID[theoryId];
  if (!def) return false;
  if (def.requiresTheory && !state.theories.includes(def.requiresTheory)) return false;
  if (state.rp < def.rpCost) return false;
  if (state.cash.lt(def.capitalCost)) return false;
  if (def.requiredCompound) {
    if ((state.compounds[def.requiredCompound.id] ?? 0) < def.requiredCompound.count) {
      return false;
    }
  }
  return true;
}

export function publishTheory(state: GameState, theoryId: string): GameState {
  if (!canPublishTheory(state, theoryId)) return state;
  const def = THEORY_BY_ID[theoryId];
  const next = cloneState(state);
  next.rp -= def.rpCost;
  next.cash = next.cash.subClampZero(def.capitalCost);
  next.theories.push(theoryId);
  next.influence += 25;
  appendNews(next, `TEORÍA PUBLICADA: "${def.name}" (${def.effectLabel}).`, 'gain');
  return next;
}

export function getHostileCost(
  target: BillionaireRuntime,
  actionId: HostileActionId
): BigNum {
  const def = HOSTILE_ACTIONS.find((a) => a.id === actionId);
  if (!def) return BigNum.ZERO;
  const scaled = target.wealth.mul(def.costPctOfTarget);
  return scaled.max(def.minCost);
}

export function executeHostileAction(
  state: GameState,
  targetId: string,
  actionId: HostileActionId
): { next: GameState; stolen: BigNum } {
  const def = HOSTILE_ACTIONS.find((a) => a.id === actionId);
  if (!def) return { next: state, stolen: BigNum.ZERO };
  const idx = state.forbes.findIndex((f) => f.id === targetId);
  if (idx === -1) return { next: state, stolen: BigNum.ZERO };

  const cdKey = `${targetId}:${actionId}`;
  if ((state.hostileCooldowns[cdKey] ?? 0) > 0) return { next: state, stolen: BigNum.ZERO };

  const target = state.forbes[idx];
  const cost = getHostileCost(target, actionId);
  if (state.cash.lt(cost)) return { next: state, stolen: BigNum.ZERO };

  const stats = computeStats(state);
  const stolen = target.wealth.mul(def.stealPctOfTarget * stats.hostileBonusMult).min(target.wealth.mul(0.5));
  const next = cloneState(state);

  next.cash = next.cash.subClampZero(cost).add(stolen);
  next.runEarned = next.runEarned.add(stolen);
  next.lifetimeEarned = next.lifetimeEarned.add(stolen);
  if (actionId === 'patents') next.rp += 25;
  next.influence += 40;

  next.forbes[idx] = {
    ...target,
    wealth: target.wealth.subClampZero(stolen).max(BigNum.from(1e9)),
    frozenSec: target.frozenSec + def.freezeSec,
    hitCount: target.hitCount + 1,
  };
  next.hostileCooldowns[cdKey] = def.cooldownSec;

  appendNews(
    next,
    `${def.name} contra ${target.name}: +${stolen.formatMoney(next.notation)} capturados.`,
    'alert'
  );
  checkTabUnlocks(next);
  return { next, stolen };
}

export function resolveMarketEvent(state: GameState, optionId: string): GameState {
  if (!state.activeEvent) return state;
  const option = state.activeEvent.options.find((o) => o.id === optionId);
  if (!option) return state;

  const next = cloneState(state);
  const stats = computeStats(next);
  const title = state.activeEvent.title;

  if (option.riskPenaltyPct) {
    const loss = next.cash.mul(option.riskPenaltyPct);
    next.cash = next.cash.subClampZero(loss);
  }
  if (option.multEffect && option.multDurationSec) {
    next.eventMult = option.multEffect;
    next.eventMultRemainingSec = option.multDurationSec;
  }
  if (option.cashBonusSeconds) {
    const bonus = stats.cashPerSec.mul(option.cashBonusSeconds).max(BigNum.from(150));
    next.cash = next.cash.add(bonus);
    next.runEarned = next.runEarned.add(bonus);
    next.lifetimeEarned = next.lifetimeEarned.add(bonus);
  }
  if (option.rpBonus) {
    next.rp += option.rpBonus;
  }

  appendNews(next, `Evento resuelto (${title}): ${option.label}.`, 'gain');
  next.activeEvent = null;
  next.nextEventTimerSec = 55;
  checkTabUnlocks(next);
  return next;
}

export function buyPrestigeUpgrade(state: GameState, upgradeId: string): GameState {
  const def = PRESTIGE_UPGRADE_BY_ID[upgradeId];
  if (!def) return state;
  const currentLvl = state.prestigeUpgrades[upgradeId] ?? 0;
  if (currentLvl >= def.maxLevel) return state;
  const cost = Math.round(def.costGip * Math.pow(1.65, currentLvl));
  if (state.gip < cost) return state;

  const next = cloneState(state);
  next.gip -= cost;
  next.prestigeUpgrades[upgradeId] = currentLvl + 1;
  appendNews(next, `Mejora permanente adquirida: ${def.name} (Nv. ${currentLvl + 1}).`, 'prestige');
  return next;
}

export function executePrestige(state: GameState): GameState {
  const { gip, shares } = calculatePrestigeGain(state.runEarned);
  if (gip <= 0) return state;

  const next = createInitialState();
  next.version = state.version;
  next.lifetimeEarned = state.lifetimeEarned;
  next.gip = state.gip + gip;
  next.totalGipEarned = state.totalGipEarned + gip;
  next.reserveShares = state.reserveShares + shares;
  next.prestigeCount = state.prestigeCount + 1;
  next.prestigeUpgrades = { ...state.prestigeUpgrades };
  next.autoBuyEnabled = { ...state.autoBuyEnabled };
  next.notation = state.notation;
  next.unlockedTabs = [...state.unlockedTabs];
  if (!next.unlockedTabs.includes('prestigio')) next.unlockedTabs.push('prestigio');
  next.forbes = state.forbes.map((f) => ({ ...f }));
  next.lastForbesRank = state.lastForbesRank;
  next.cash = BigNum.from(50).mul(1 + next.prestigeCount * 2);
  next.newsSeq = state.newsSeq + 1;
  next.news = [
    {
      id: next.newsSeq,
      time: nowTimeStr(),
      text: `REESTRUCTURACIÓN GEOPOLÍTICA #${next.prestigeCount}: +${gip} GIP y +${shares} Acciones Ocultas.`,
      tone: 'prestige',
    },
    ...state.news.slice(0, 20),
  ];

  return next;
}

export function advanceGameState(state: GameState, rawDtSec: number, allowEvents = true): GameState {
  const dt = Math.max(0, Math.min(rawDtSec, 60));
  if (dt <= 0) return state;

  const next = cloneState(state);
  const stats = computeStats(next);

  // Passive cash & auto-clicks
  let income = stats.cashPerSec.mul(dt);
  if (stats.autoClicksPerSec > 0) {
    next.autoClickAccumulator += stats.autoClicksPerSec * dt;
    const clicks = Math.floor(next.autoClickAccumulator);
    if (clicks > 0) {
      next.autoClickAccumulator -= clicks;
      income = income.add(stats.clickPower.mul(clicks));
    }
  }

  next.cash = next.cash.add(income);
  next.runEarned = next.runEarned.add(income);
  next.lifetimeEarned = next.lifetimeEarned.add(income);

  // Research points
  next.rp += stats.rpPerSec * dt;

  // Base elements
  for (const el of ELEMENTS) {
    const rate = stats.elementRates[el.id];
    if (rate > 0) {
      next.elements[el.id] = (next.elements[el.id] ?? 0) + rate * dt;
    }
  }

  // Active synthesis progress
  if (next.activeSynth) {
    next.activeSynth.elapsedSec += dt * stats.synthSpeedMult;
    if (next.activeSynth.elapsedSec >= next.activeSynth.durationSec) {
      const cid = next.activeSynth.compoundId;
      const def = COMPOUND_BY_ID[cid];
      next.compounds[cid] = (next.compounds[cid] ?? 0) + 1;
      next.activeSynth = null;
      if (def) {
        appendNews(next, `Síntesis completada: ${def.name} (${def.formula}).`, 'gain');
      }
      checkHiddenCompoundDiscovery(next);
    }
  }

  // Combo decay
  if (next.comboTimerSec > 0) {
    next.comboTimerSec = Math.max(0, next.comboTimerSec - dt);
    if (next.comboTimerSec === 0) next.comboCount = 0;
  }

  // Event multiplier countdown
  if (next.eventMultRemainingSec > 0) {
    next.eventMultRemainingSec = Math.max(0, next.eventMultRemainingSec - dt);
    if (next.eventMultRemainingSec === 0) next.eventMult = 1;
  }

  // Active market event countdown / spawn
  if (allowEvents) {
    if (next.activeEvent) {
      next.activeEvent.remainingSec -= dt;
      if (next.activeEvent.remainingSec <= 0) {
        appendNews(next, `Evento expirado sin respuesta: ${next.activeEvent.title}.`, 'neutral');
        next.activeEvent = null;
        next.nextEventTimerSec = 55;
      }
    } else if (next.lifetimeEarned.gte(150)) {
      next.nextEventTimerSec -= dt;
      if (next.nextEventTimerSec <= 0) {
        const spawned = pickRandomEvent();
        next.activeEvent = spawned;
        appendNews(next, `ALERTA DE MERCADO: ${spawned.title} (15s).`, 'alert');
      }
    }
  }

  // Hostile cooldowns
  for (const k of Object.keys(next.hostileCooldowns)) {
    const rem = next.hostileCooldowns[k] - dt;
    if (rem <= 0) delete next.hostileCooldowns[k];
    else next.hostileCooldowns[k] = rem;
  }

  // Forbes billionaires growth & subtle market jitter
  const prevRank = next.lastForbesRank;
  for (let i = 0; i < next.forbes.length; i++) {
    const r = next.forbes[i];
    if (r.frozenSec > 0) {
      r.frozenSec = Math.max(0, r.frozenSec - dt);
      r.lastDeltaPct = 0;
    } else {
      const wave = Math.sin((Date.now() / 6000) + i * 1.7) * 0.00018;
      const pct = r.growthRatePerSec + wave;
      r.wealth = r.wealth.mul(Math.max(0.999, 1 + pct * dt));
      r.lastDeltaPct = pct * 100;
    }
  }

  const newRankInfo = calculatePlayerForbesRank(next.lifetimeEarned.max(next.cash), next.forbes);
  if (newRankInfo.rank < prevRank) {
    if (prevRank <= 21 && newRankInfo.rank <= 20) {
      const sorted = [...next.forbes].sort((a, b) => b.wealth.cmp(a.wealth));
      const overtaken = sorted[newRankInfo.rank];
      if (overtaken) {
        appendNews(
          next,
          `Has superado a ${overtaken.name} en patrimonio neto (#${newRankInfo.rank} Forbes).`,
          'prestige'
        );
      }
    } else if (Math.floor(newRankInfo.rank / 50) < Math.floor(prevRank / 50)) {
      appendNews(next, `Ascenso en el Índice Forbes: ahora puesto #${newRankInfo.rank}.`, 'gain');
    }
    next.lastForbesRank = newRankInfo.rank;
  }

  // Auto-buyers from prestige upgrade
  const unlockedAutoTiers = next.prestigeUpgrades.gip_auto ?? 0;
  if (unlockedAutoTiers > 0) {
    next.autoBuyTimerSec += dt;
    if (next.autoBuyTimerSec >= 1.2) {
      next.autoBuyTimerSec = 0;
      const discount = getCostDiscount(next);
      for (let t = 1; t <= unlockedAutoTiers; t++) {
        if (!next.autoBuyEnabled[t]) continue;
        const tierSectors = ALL_SECTORS.filter((s) => s.tier === t);
        for (const s of tierSectors) {
          const owned = next.sectors[s.id] ?? 0;
          const cost = calculateBulkCost(getDiscountedBaseCost(s.baseCost, discount), owned, s.growth, 1);
          if (next.cash.gte(cost)) {
            next.cash = next.cash.subClampZero(cost);
            next.sectors[s.id] = owned + 1;
          }
        }
      }
    }
  }

  checkTabUnlocks(next);
  return next;
}

export function applyOfflineProgress(
  state: GameState,
  elapsedSec: number
): { next: GameState; summary: OfflineSummary | null } {
  if (elapsedSec < 5) return { next: state, summary: null };

  const stats = computeStats(state);
  const maxCapSec = stats.offlineCapHours * 3600;
  const cappedSec = Math.min(elapsedSec, maxCapSec);
  const efficiency = 0.75; // 75% offline efficiency

  const cashGained = stats.cashPerSec.mul(cappedSec * efficiency);
  const rpGained = stats.rpPerSec * cappedSec * efficiency;
  const elementsGained: Partial<Record<ElementId, number>> = {};

  if (cashGained.isZero() && rpGained <= 0.01) {
    return { next: state, summary: null };
  }

  const next = cloneState(state);
  next.cash = next.cash.add(cashGained);
  next.runEarned = next.runEarned.add(cashGained);
  next.lifetimeEarned = next.lifetimeEarned.add(cashGained);
  next.rp += rpGained;

  for (const el of ELEMENTS) {
    const rate = stats.elementRates[el.id];
    if (rate > 0) {
      const gained = rate * cappedSec * efficiency;
      next.elements[el.id] = (next.elements[el.id] ?? 0) + gained;
      elementsGained[el.id] = gained;
    }
  }

  checkTabUnlocks(next);
  appendNews(
    next,
    `Progreso offline acreditado (${Math.round(cappedSec)}s): +${cashGained.formatMoney(next.notation)}.`,
    'gain'
  );

  return {
    next,
    summary: {
      elapsedSec,
      cappedSec,
      cashGained,
      rpGained,
      elementsGained,
    },
  };
}

interface SerializedState {
  version: number;
  cash: BigNumJSON;
  runEarned: BigNumJSON;
  lifetimeEarned: BigNumJSON;
  influence: number;
  rp: number;
  gip: number;
  totalGipEarned: number;
  reserveShares: number;
  prestigeCount: number;
  prestigeUpgrades: Record<string, number>;
  sectors: Record<string, number>;
  reactors: Record<ElementId, number>;
  elements: Record<ElementId, number>;
  compounds: Record<string, number>;
  discoveredCompounds: string[];
  activeSynth: SynthJob | null;
  theories: string[];
  forbes: Array<{ id: string; wealth: BigNumJSON; frozenSec: number; hitCount: number }>;
  lastForbesRank: number;
  autoBuyEnabled: Record<number, boolean>;
  totalClicks: number;
  notation: NotationMode;
  lastSavedMs: number;
  unlockedTabs: TabId[];
}

export function serializeStateToBase64(state: GameState): string {
  const payload: SerializedState = {
    version: state.version,
    cash: state.cash.toJSON(),
    runEarned: state.runEarned.toJSON(),
    lifetimeEarned: state.lifetimeEarned.toJSON(),
    influence: state.influence,
    rp: state.rp,
    gip: state.gip,
    totalGipEarned: state.totalGipEarned,
    reserveShares: state.reserveShares,
    prestigeCount: state.prestigeCount,
    prestigeUpgrades: state.prestigeUpgrades,
    sectors: state.sectors,
    reactors: state.reactors,
    elements: state.elements,
    compounds: state.compounds,
    discoveredCompounds: state.discoveredCompounds,
    activeSynth: state.activeSynth,
    theories: state.theories,
    forbes: state.forbes.map((f) => ({
      id: f.id,
      wealth: f.wealth.toJSON(),
      frozenSec: f.frozenSec,
      hitCount: f.hitCount,
    })),
    lastForbesRank: state.lastForbesRank,
    autoBuyEnabled: state.autoBuyEnabled,
    totalClicks: state.totalClicks,
    notation: state.notation,
    lastSavedMs: Date.now(),
    unlockedTabs: state.unlockedTabs,
  };

  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function deserializeStateFromBase64(b64: string): GameState | null {
  try {
    const clean = b64.trim();
    if (!clean) return null;
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as Partial<SerializedState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.cash) return null;

    const base = createInitialState();
    base.version = parsed.version ?? 1;
    base.cash = BigNum.from(parsed.cash);
    base.runEarned = BigNum.from(parsed.runEarned ?? parsed.cash);
    base.lifetimeEarned = BigNum.from(parsed.lifetimeEarned ?? parsed.cash);
    base.influence = Number(parsed.influence) || 0;
    base.rp = Number(parsed.rp) || 0;
    base.gip = Number(parsed.gip) || 0;
    base.totalGipEarned = Number(parsed.totalGipEarned) || 0;
    base.reserveShares = Number(parsed.reserveShares) || 0;
    base.prestigeCount = Number(parsed.prestigeCount) || 0;
    base.prestigeUpgrades = parsed.prestigeUpgrades ?? {};
    base.sectors = parsed.sectors ?? {};
    base.reactors = { ...emptyElements(), ...(parsed.reactors ?? {}) };
    base.elements = { ...emptyElements(), ...(parsed.elements ?? {}) };
    base.compounds = parsed.compounds ?? {};
    base.discoveredCompounds = Array.isArray(parsed.discoveredCompounds)
      ? parsed.discoveredCompounds
      : base.discoveredCompounds;
    base.activeSynth = parsed.activeSynth ?? null;
    base.theories = Array.isArray(parsed.theories) ? parsed.theories : [];
    base.lastForbesRank = Number(parsed.lastForbesRank) || 500;
    base.autoBuyEnabled = parsed.autoBuyEnabled ?? {};
    base.totalClicks = Number(parsed.totalClicks) || 0;
    base.notation = parsed.notation ?? 'suffix';
    base.lastSavedMs = Number(parsed.lastSavedMs) || Date.now();
    base.unlockedTabs =
      Array.isArray(parsed.unlockedTabs) && parsed.unlockedTabs.length >= 2
        ? parsed.unlockedTabs
        : ['imperio', 'laboratorio'];

    if (Array.isArray(parsed.forbes)) {
      const map = new Map(parsed.forbes.map((f) => [f.id, f]));
      base.forbes = base.forbes.map((r) => {
        const saved = map.get(r.id);
        if (!saved) return r;
        return {
          ...r,
          wealth: BigNum.from(saved.wealth),
          frozenSec: Number(saved.frozenSec) || 0,
          hitCount: Number(saved.hitCount) || 0,
        };
      });
    }

    checkTabUnlocks(base);
    return base;
  } catch {
    return null;
  }
}

export function getTierOwnedCount(state: GameState, tier: number): number {
  let count = 0;
  for (const s of ALL_SECTORS) {
    if (s.tier === tier) count += state.sectors[s.id] ?? 0;
  }
  return count;
}

export function isTierUnlocked(state: GameState, tier: number): boolean {
  if (tier === 1) return true;
  const meta = TIER_METAS.find((m) => m.tier === tier);
  if (!meta) return false;
  return state.lifetimeEarned.max(state.cash).log10() >= meta.unlockCostLog - 0.8;
}

export { THEORIES, COMPOUNDS, ELEMENTS, TIER_METAS };
