import { BigNum } from './bignum';

export type ResearchBranch = 'economia' | 'quimica' | 'fisica' | 'ia';

export interface TheoryDef {
  id: string;
  branch: ResearchBranch;
  name: string;
  description: string;
  rpCost: number;
  capitalCost: BigNum;
  requiredCompound?: { id: string; count: number };
  requiresTheory?: string;
  effectLabel: string;
  globalMultBonus: number;
  rpMultBonus?: number;
  clickMultBonus?: number;
  autoClickBonus?: number;
  unlockTier?: number;
  discountBonus?: number;
  hostilePowerBonus?: number;
}

export const BRANCH_META: Record<ResearchBranch, { name: string; color: string; short: string }> = {
  economia: { name: 'Economía Oscura', color: '#f59e0b', short: 'Economía' },
  quimica: { name: 'Química de Materiales', color: '#10b981', short: 'Química' },
  fisica: { name: 'Física Teórica', color: '#38bdf8', short: 'Física' },
  ia: { name: 'Inteligencia Artificial', color: '#a78bfa', short: 'IA' },
};

export const THEORIES: TheoryDef[] = [
  // Branch 1: Economía Oscura
  {
    id: 'eco_arbitraje',
    branch: 'economia',
    name: 'Arbitraje en la Sombra',
    description: 'Estructura canales paralelos de exportación para evitar aranceles.',
    rpCost: 12,
    capitalCost: BigNum.from(1500),
    effectLabel: 'x2 ingresos globales',
    globalMultBonus: 2,
  },
  {
    id: 'eco_caoticos',
    branch: 'economia',
    name: 'Teoría de Mercados Caóticos',
    description: 'Explota el pánico mediático para adquirir activos a descuento.',
    rpCost: 80,
    capitalCost: BigNum.fromLog10(5.5),
    requiresTheory: 'eco_arbitraje',
    effectLabel: 'x2.5 ingresos · -5% costes',
    globalMultBonus: 2.5,
    discountBonus: 5,
  },
  {
    id: 'eco_hostil',
    branch: 'economia',
    name: 'Doctrina de Asedio Corporativo',
    description: 'Optimiza ataques hostiles contra los magnates del índice Forbes.',
    rpCost: 420,
    capitalCost: BigNum.fromLog10(9),
    requiresTheory: 'eco_caoticos',
    effectLabel: '+50% robo hostil · x3 ingresos',
    globalMultBonus: 3,
    hostilePowerBonus: 0.5,
  },
  {
    id: 'eco_soberana',
    branch: 'economia',
    name: 'Hegemonía de Liquidez Global',
    description: 'Sustituye monedas fiduciarias por deuda respaldada por tu imperio.',
    rpCost: 2800,
    capitalCost: BigNum.fromLog10(16),
    requiresTheory: 'eco_hostil',
    effectLabel: 'x6 ingresos · -6% costes',
    globalMultBonus: 6,
    discountBonus: 6,
  },

  // Branch 2: Química de Materiales
  {
    id: 'qui_sintesis',
    branch: 'quimica',
    name: 'Catálisis de Alta Presión',
    description: 'Aumenta el rendimiento elemental de extractores y reactores.',
    rpCost: 18,
    capitalCost: BigNum.from(2500),
    effectLabel: 'x1.8 ingresos · x1.5 RP',
    globalMultBonus: 1.8,
    rpMultBonus: 1.5,
  },
  {
    id: 'qui_criogenia',
    branch: 'quimica',
    name: 'Metalurgia Criogénica Avanzada',
    description: 'Combina aleaciones árticas con procesos de sinterizado continuo.',
    rpCost: 110,
    capitalCost: BigNum.fromLog10(6.2),
    requiredCompound: { id: 'acero_crio', count: 1 },
    requiresTheory: 'qui_sintesis',
    effectLabel: 'x2.8 ingresos globales',
    globalMultBonus: 2.8,
  },
  {
    id: 'qui_polimeros',
    branch: 'quimica',
    name: 'Química Supramolecular R-99',
    description: 'Reduce la fricción industrial en todos los tiers superiores.',
    rpCost: 650,
    capitalCost: BigNum.fromLog10(11.5),
    requiredCompound: { id: 'aleacion_r99', count: 1 },
    requiresTheory: 'qui_criogenia',
    effectLabel: 'x4 ingresos · -5% costes',
    globalMultBonus: 4,
    discountBonus: 5,
  },
  {
    id: 'qui_alquimia',
    branch: 'quimica',
    name: 'Transmutación Isotópica Controlada',
    description: 'Síntesis casi sin pérdidas para megaconstrucciones orbitales.',
    rpCost: 5200,
    capitalCost: BigNum.fromLog10(21),
    requiredCompound: { id: 'isotopo_115', count: 1 },
    requiresTheory: 'qui_polimeros',
    effectLabel: 'x8 ingresos · x2 RP',
    globalMultBonus: 8,
    rpMultBonus: 2,
  },

  // Branch 3: Física Teórica
  {
    id: 'fis_plasma',
    branch: 'fisica',
    name: 'Termodinámica de Reactores VVER',
    description: 'Duplica la densidad energética de tus instalaciones industriales.',
    rpCost: 25,
    capitalCost: BigNum.from(4000),
    effectLabel: 'x2 ingresos · x1.5 clic',
    globalMultBonus: 2,
    clickMultBonus: 1.5,
  },
  {
    id: 'fis_cuantica',
    branch: 'fisica',
    name: 'Gravedad Cuántica de Bucles Aplicada',
    description: 'Desbloquea modelos de transporte sin fricción para carga pesada.',
    rpCost: 260,
    capitalCost: BigNum.fromLog10(8.2),
    requiredCompound: { id: 'cristal_optico', count: 1 },
    requiresTheory: 'fis_plasma',
    effectLabel: 'x3.5 ingresos · x2 RP',
    globalMultBonus: 3.5,
    rpMultBonus: 2,
  },
  {
    id: 'fis_fusion',
    branch: 'fisica',
    name: 'Ignición Magnética Sostenida',
    description: 'Habilita plantas de fusión comercial para expansión planetaria.',
    rpCost: 1900,
    capitalCost: BigNum.fromLog10(15),
    requiresTheory: 'fis_cuantica',
    effectLabel: 'x5 ingresos globales',
    globalMultBonus: 5,
  },
  {
    id: 'fis_singularidad',
    branch: 'fisica',
    name: 'Singularidad Termodinámica',
    description: 'Reconfigura el valor del trabajo y la energía a escala estelar.',
    rpCost: 14000,
    capitalCost: BigNum.fromLog10(28),
    requiredCompound: { id: 'supercond_om', count: 1 },
    requiresTheory: 'fis_fusion',
    effectLabel: 'x15 ingresos · x3 RP',
    globalMultBonus: 15,
    rpMultBonus: 3,
  },

  // Branch 4: Inteligencia Artificial
  {
    id: 'ia_hft',
    branch: 'ia',
    name: 'Trading Algorítmico de Microsegundos',
    description: 'Automatiza operaciones tácticas de mercado en segundo plano.',
    rpCost: 15,
    capitalCost: BigNum.from(2000),
    effectLabel: 'x2 clic · +2 operaciones/s',
    globalMultBonus: 1.5,
    clickMultBonus: 2,
    autoClickBonus: 2,
  },
  {
    id: 'ia_pred',
    branch: 'ia',
    name: 'Modelado Predictivo de Crisis',
    description: 'Incrementa el multiplicador de combo y los ingresos pasivos.',
    rpCost: 140,
    capitalCost: BigNum.fromLog10(7.0),
    requiresTheory: 'ia_hft',
    effectLabel: 'x2.5 ingresos · x2 clic',
    globalMultBonus: 2.5,
    clickMultBonus: 2,
  },
  {
    id: 'ia_soberana',
    branch: 'ia',
    name: 'Arquitectura de IA Soberana',
    description: 'Coordina cadenas de suministro continentales con error casi nulo.',
    rpCost: 1100,
    capitalCost: BigNum.fromLog10(13.5),
    requiresTheory: 'ia_pred',
    effectLabel: 'x4.5 ingresos · +5 op/s',
    globalMultBonus: 4.5,
    autoClickBonus: 5,
  },
  {
    id: 'ia_omega',
    branch: 'ia',
    name: 'Mente Económica Omega',
    description: 'Optimización recursiva en tiempo real sobre 340 sectores.',
    rpCost: 9500,
    capitalCost: BigNum.fromLog10(25),
    requiresTheory: 'ia_soberana',
    effectLabel: 'x12 ingresos · x3 RP',
    globalMultBonus: 12,
    rpMultBonus: 3,
  },
];

export const THEORY_BY_ID: Record<string, TheoryDef> = Object.fromEntries(
  THEORIES.map((t) => [t.id, t])
);
