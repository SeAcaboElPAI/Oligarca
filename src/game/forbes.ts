import { BigNum } from './bignum';

export interface BillionaireSeed {
  id: string;
  name: string;
  company: string;
  sector: string;
  country: string;
  baseWealthBillions: number;
  growthRatePerSec: number;
}

export interface BillionaireRuntime {
  id: string;
  name: string;
  company: string;
  sector: string;
  country: string;
  wealth: BigNum;
  frozenSec: number;
  hitCount: number;
  growthRatePerSec: number;
  lastDeltaPct: number;
}

export type HostileActionId = 'price_war' | 'sabotage' | 'patents' | 'hostile_opa';

export interface HostileActionDef {
  id: HostileActionId;
  name: string;
  description: string;
  costPctOfTarget: number;
  minCost: BigNum;
  stealPctOfTarget: number;
  freezeSec: number;
  cooldownSec: number;
}

export const HOSTILE_ACTIONS: HostileActionDef[] = [
  {
    id: 'price_war',
    name: 'Guerra de Precios',
    description: 'Satura el mercado rival: roba 4% y congela su crecimiento 20s.',
    costPctOfTarget: 0.015,
    minCost: BigNum.from(50000),
    stealPctOfTarget: 0.04,
    freezeSec: 20,
    cooldownSec: 18,
  },
  {
    id: 'sabotage',
    name: 'Sabotaje Logístico',
    description: 'Interrumpe su cadena de suministro: roba 7% y frena 35s.',
    costPctOfTarget: 0.03,
    minCost: BigNum.from(250000),
    stealPctOfTarget: 0.07,
    freezeSec: 35,
    cooldownSec: 30,
  },
  {
    id: 'patents',
    name: 'Compra de Patentes',
    description: 'Absorbe su propiedad intelectual: roba 10% y otorga +25 RP.',
    costPctOfTarget: 0.05,
    minCost: BigNum.from(1_000_000),
    stealPctOfTarget: 0.10,
    freezeSec: 25,
    cooldownSec: 45,
  },
  {
    id: 'hostile_opa',
    name: 'OPA Hostil',
    description: 'Adquisición agresiva: drena 22% del patrimonio rival y congela 60s.',
    costPctOfTarget: 0.12,
    minCost: BigNum.from(10_000_000),
    stealPctOfTarget: 0.22,
    freezeSec: 60,
    cooldownSec: 75,
  },
];

export const FORBES_SEEDS: BillionaireSeed[] = [
  { id: 'musk', name: 'Elon Musk', company: 'Tesla / SpaceX', sector: 'Aeroespacial', country: 'EE.UU.', baseWealthBillions: 342, growthRatePerSec: 0.00022 },
  { id: 'bezos', name: 'Jeff Bezos', company: 'Amazon / Blue Origin', sector: 'Logística', country: 'EE.UU.', baseWealthBillions: 238, growthRatePerSec: 0.00018 },
  { id: 'ellison', name: 'Larry Ellison', company: 'Oracle', sector: 'Software', country: 'EE.UU.', baseWealthBillions: 214, growthRatePerSec: 0.00017 },
  { id: 'zuckerberg', name: 'Mark Zuckerberg', company: 'Meta', sector: 'Redes', country: 'EE.UU.', baseWealthBillions: 206, growthRatePerSec: 0.00019 },
  { id: 'arnault', name: 'Bernard Arnault', company: 'LVMH', sector: 'Lujo', country: 'Francia', baseWealthBillions: 179, growthRatePerSec: 0.00014 },
  { id: 'huang', name: 'Jensen Huang', company: 'NVIDIA', sector: 'Semiconductores', country: 'EE.UU.', baseWealthBillions: 132, growthRatePerSec: 0.00026 },
  { id: 'buffett', name: 'Warren Buffett', company: 'Berkshire Hathaway', sector: 'Inversión', country: 'EE.UU.', baseWealthBillions: 146, growthRatePerSec: 0.00012 },
  { id: 'page', name: 'Larry Page', company: 'Alphabet', sector: 'Tecnología', country: 'EE.UU.', baseWealthBillions: 152, growthRatePerSec: 0.00016 },
  { id: 'brin', name: 'Sergey Brin', company: 'Alphabet', sector: 'Tecnología', country: 'EE.UU.', baseWealthBillions: 143, growthRatePerSec: 0.00016 },
  { id: 'ballmer', name: 'Steve Ballmer', company: 'Microsoft', sector: 'Software', country: 'EE.UU.', baseWealthBillions: 128, growthRatePerSec: 0.00013 },
  { id: 'dell', name: 'Michael Dell', company: 'Dell Technologies', sector: 'Hardware', country: 'EE.UU.', baseWealthBillions: 118, growthRatePerSec: 0.00015 },
  { id: 'ortega', name: 'Amancio Ortega', company: 'Inditex', sector: 'Retail', country: 'España', baseWealthBillions: 112, growthRatePerSec: 0.00011 },
  { id: 'gates', name: 'Bill Gates', company: 'Cascade', sector: 'Software', country: 'EE.UU.', baseWealthBillions: 108, growthRatePerSec: 0.00010 },
  { id: 'ambani', name: 'Mukesh Ambani', company: 'Reliance', sector: 'Energía', country: 'India', baseWealthBillions: 104, growthRatePerSec: 0.00015 },
  { id: 'bloomberg', name: 'Michael Bloomberg', company: 'Bloomberg LP', sector: 'Finanzas', country: 'EE.UU.', baseWealthBillions: 101, growthRatePerSec: 0.00012 },
  { id: 'slim', name: 'Carlos Slim', company: 'América Móvil', sector: 'Telecom', country: 'México', baseWealthBillions: 94, growthRatePerSec: 0.00011 },
  { id: 'walton', name: 'Jim Walton', company: 'Walmart', sector: 'Retail', country: 'EE.UU.', baseWealthBillions: 96, growthRatePerSec: 0.00011 },
  { id: 'bettencourt', name: 'F. Bettencourt Meyers', company: 'L’Oréal', sector: 'Consumo', country: 'Francia', baseWealthBillions: 86, growthRatePerSec: 0.00010 },
  { id: 'adani', name: 'Gautam Adani', company: 'Adani Group', sector: 'Infraestructura', country: 'India', baseWealthBillions: 78, growthRatePerSec: 0.00016 },
  { id: 'potanin', name: 'Vladimir Potanin', company: 'Norilsk Nickel', sector: 'Metales', country: 'Rusia', baseWealthBillions: 31, growthRatePerSec: 0.00014 },
];

export function createInitialForbes(): BillionaireRuntime[] {
  return FORBES_SEEDS.map((seed) => ({
    id: seed.id,
    name: seed.name,
    company: seed.company,
    sector: seed.sector,
    country: seed.country,
    wealth: BigNum.from(seed.baseWealthBillions).mul(1e9),
    frozenSec: 0,
    hitCount: 0,
    growthRatePerSec: seed.growthRatePerSec,
    lastDeltaPct: 0,
  }));
}

/**
 * Computes player's Forbes rank from #500 (low net worth) down to #1 (exceeding all 20 top billionaires).
 */
export function calculatePlayerForbesRank(
  playerNetWorth: BigNum,
  rivals: BillionaireRuntime[]
): { rank: number; nextTarget: BillionaireRuntime | null } {
  const sorted = [...rivals].sort((a, b) => b.wealth.cmp(a.wealth));
  let beatenTop = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    if (playerNetWorth.gte(sorted[i].wealth)) {
      beatenTop += 1;
    } else {
      break;
    }
  }

  if (beatenTop > 0) {
    const rank = sorted.length - beatenTop + 1;
    const nextIdx = rank - 2;
    return {
      rank,
      nextTarget: nextIdx >= 0 ? sorted[nextIdx] : null,
    };
  }

  // Smooth progression from #500 ($10K) to #21 (just below Potanin ~$31B)
  const lowestTop = sorted[sorted.length - 1];
  const minLog = 3.0; // $1K -> #500
  const maxLog = lowestTop ? Math.max(minLog + 1, lowestTop.wealth.log10()) : 10.4;
  const playerLog = Math.max(minLog, playerNetWorth.isZero() ? minLog : playerNetWorth.log10());
  const frac = Math.min(0.999, Math.max(0, (playerLog - minLog) / (maxLog - minLog)));
  const rank = Math.max(21, Math.round(500 - frac * (500 - 21)));

  return {
    rank,
    nextTarget: lowestTop ?? null,
  };
}
