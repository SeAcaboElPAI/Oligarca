import { ElementId } from './sectors';

export interface ElementMeta {
  id: ElementId;
  symbol: string;
  name: string;
  color: string;
  reactorBaseCostLog: number;
  reactorBaseRate: number;
  growth: number;
}

export const ELEMENTS: ElementMeta[] = [
  {
    id: 'carbono',
    symbol: 'C',
    name: 'Carbono',
    color: '#94a3b8',
    reactorBaseCostLog: 2.0,
    reactorBaseRate: 1.2,
    growth: 1.22,
  },
  {
    id: 'litio',
    symbol: 'Li',
    name: 'Litio',
    color: '#38bdf8',
    reactorBaseCostLog: 3.1,
    reactorBaseRate: 0.75,
    growth: 1.24,
  },
  {
    id: 'titanio',
    symbol: 'Ti',
    name: 'Titanio',
    color: '#cbd5e1',
    reactorBaseCostLog: 4.0,
    reactorBaseRate: 0.55,
    growth: 1.25,
  },
  {
    id: 'silicio',
    symbol: 'Si',
    name: 'Silicio',
    color: '#818cf8',
    reactorBaseCostLog: 5.2,
    reactorBaseRate: 0.45,
    growth: 1.26,
  },
  {
    id: 'uranio',
    symbol: 'U',
    name: 'Uranio',
    color: '#10b981',
    reactorBaseCostLog: 6.5,
    reactorBaseRate: 0.35,
    growth: 1.28,
  },
  {
    id: 'grafeno',
    symbol: 'Gr',
    name: 'Grafeno',
    color: '#e2e8f0',
    reactorBaseCostLog: 8.5,
    reactorBaseRate: 0.25,
    growth: 1.3,
  },
  {
    id: 'iridio',
    symbol: 'Ir',
    name: 'Iridio',
    color: '#f59e0b',
    reactorBaseCostLog: 11.0,
    reactorBaseRate: 0.18,
    growth: 1.32,
  },
  {
    id: 'helio3',
    symbol: 'He3',
    name: 'Helio-3',
    color: '#fbbf24',
    reactorBaseCostLog: 14.5,
    reactorBaseRate: 0.12,
    growth: 1.35,
  },
];

export const ELEMENT_BY_ID: Record<ElementId, ElementMeta> = Object.fromEntries(
  ELEMENTS.map((e) => [e.id, e])
) as Record<ElementId, ElementMeta>;

export type CompoundBonusType =
  | 'global_income'
  | 'click_power'
  | 'rp_gain'
  | 'sector_discount'
  | 'synth_speed';

export interface CompoundDef {
  id: string;
  formula: string;
  name: string;
  description: string;
  tier: number;
  hidden: boolean;
  revealHint: string;
  ingredients: Partial<Record<ElementId, number>>;
  compoundIngredients?: Record<string, number>;
  synthTimeSec: number;
  bonusType: CompoundBonusType;
  bonusPctPerUnit: number;
}

export const COMPOUNDS: CompoundDef[] = [
  {
    id: 'acero_crio',
    formula: 'C₂Ti-K',
    name: 'Acero Criogénico Ártico',
    description: '+18% ingresos globales por unidad sintetizada.',
    tier: 1,
    hidden: false,
    revealHint: '',
    ingredients: { carbono: 20, titanio: 6 },
    synthTimeSec: 4,
    bonusType: 'global_income',
    bonusPctPerUnit: 18,
  },
  {
    id: 'electrolito_siber',
    formula: 'Li₄SiO',
    name: 'Electrolito de Estado Sólido',
    description: '+25% poder de operación manual por unidad.',
    tier: 1,
    hidden: false,
    revealHint: '',
    ingredients: { litio: 15, carbono: 15 },
    synthTimeSec: 5,
    bonusType: 'click_power',
    bonusPctPerUnit: 25,
  },
  {
    id: 'cristal_optico',
    formula: 'Si₈C₄',
    name: 'Oblea de Silicio Fotónico',
    description: '+22% generación de RP científicos por unidad.',
    tier: 1,
    hidden: false,
    revealHint: '',
    ingredients: { silicio: 18, carbono: 25 },
    synthTimeSec: 6,
    bonusType: 'rp_gain',
    bonusPctPerUnit: 22,
  },
  {
    id: 'aleacion_r99',
    formula: 'Ti₉U-R99',
    name: 'Aleación Súper-Pesada R-99',
    description: '+35% eficiencia energética a todos los sectores.',
    tier: 2,
    hidden: false,
    revealHint: '',
    ingredients: { titanio: 35, uranio: 12, carbono: 40 },
    compoundIngredients: { acero_crio: 1 },
    synthTimeSec: 8,
    bonusType: 'global_income',
    bonusPctPerUnit: 35,
  },
  {
    id: 'polimero_auto',
    formula: 'Gr₃Li₂',
    name: 'Polímero Auto-Regenerativo',
    description: '+2% reducción de coste de construcción (máx. 35%).',
    tier: 2,
    hidden: false,
    revealHint: '',
    ingredients: { grafeno: 10, litio: 25, carbono: 50 },
    synthTimeSec: 9,
    bonusType: 'sector_discount',
    bonusPctPerUnit: 2,
  },
  {
    id: 'catalizador_c',
    formula: 'Si₄Gr₃',
    name: 'Catalizador Cuántico Alfa',
    description: '+15% velocidad de síntesis en el laboratorio.',
    tier: 2,
    hidden: false,
    revealHint: '',
    ingredients: { silicio: 40, grafeno: 12, uranio: 8 },
    compoundIngredients: { cristal_optico: 1 },
    synthTimeSec: 10,
    bonusType: 'synth_speed',
    bonusPctPerUnit: 15,
  },
  {
    id: 'isotopo_115',
    formula: 'U-115*',
    name: 'Isótopo Estable-115',
    description: '+65% ingresos globales y acelera física teórica.',
    tier: 3,
    hidden: true,
    revealHint: 'Se revela al sintetizar 1 Aleación R-99.',
    ingredients: { uranio: 45, iridio: 10 },
    compoundIngredients: { aleacion_r99: 1 },
    synthTimeSec: 12,
    bonusType: 'global_income',
    bonusPctPerUnit: 65,
  },
  {
    id: 'nanotubo_k',
    formula: 'Gr₁₂Ir₂',
    name: 'Malla de Nanotubos Orbital',
    description: '+45% generación de RP por unidad.',
    tier: 3,
    hidden: true,
    revealHint: 'Se revela al sintetizar 1 Polímero Auto-Regenerativo.',
    ingredients: { grafeno: 40, iridio: 12, titanio: 60 },
    compoundIngredients: { polimero_auto: 1 },
    synthTimeSec: 14,
    bonusType: 'rp_gain',
    bonusPctPerUnit: 45,
  },
  {
    id: 'supercond_om',
    formula: 'He3·Ir₅',
    name: 'Superconductor Omega-Zero',
    description: '+120% producción global de todo el imperio.',
    tier: 4,
    hidden: true,
    revealHint: 'Se revela al descubrir el Isótopo Estable-115.',
    ingredients: { helio3: 20, iridio: 30, uranio: 80 },
    compoundIngredients: { isotopo_115: 1, catalizador_c: 1 },
    synthTimeSec: 18,
    bonusType: 'global_income',
    bonusPctPerUnit: 120,
  },
  {
    id: 'materia_prog',
    formula: 'Φ-He3₉',
    name: 'Materia Programable Primordial',
    description: '+250% ingresos globales y +100% poder manual.',
    tier: 4,
    hidden: true,
    revealHint: 'Se revela al sintetizar 1 Malla de Nanotubos Orbital.',
    ingredients: { helio3: 35, grafeno: 90, silicio: 140, iridio: 40 },
    compoundIngredients: { nanotubo_k: 1, catalizador_c: 2 },
    synthTimeSec: 22,
    bonusType: 'global_income',
    bonusPctPerUnit: 250,
  },
];

export const COMPOUND_BY_ID: Record<string, CompoundDef> = Object.fromEntries(
  COMPOUNDS.map((c) => [c.id, c])
);
