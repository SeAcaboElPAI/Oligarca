export interface MarketEventOption {
  id: string;
  label: string;
  detail: string;
  multEffect?: number;
  multDurationSec?: number;
  cashBonusSeconds?: number;
  rpBonus?: number;
  riskPenaltyPct?: number;
}

export interface MarketEventDef {
  id: string;
  title: string;
  severity: 'oportunidad' | 'crisis' | 'avance';
  summary: string;
  durationSec: number;
  options: [MarketEventOption, MarketEventOption];
}

export interface ActiveMarketEvent {
  defId: string;
  title: string;
  severity: 'oportunidad' | 'crisis' | 'avance';
  summary: string;
  remainingSec: number;
  totalSec: number;
  options: [MarketEventOption, MarketEventOption];
}

export const MARKET_EVENTS: MarketEventDef[] = [
  {
    id: 'gas_europe',
    title: 'Crisis del Gas en Europa',
    severity: 'oportunidad',
    summary: 'Los precios spot del GNL se disparan un 340%. Redirige buques metaneros o asegura contratos largos.',
    durationSec: 15,
    options: [
      {
        id: 'spot',
        label: 'Vender al mercado spot',
        detail: 'x3.0 ingresos durante 25s',
        multEffect: 3.0,
        multDurationSec: 25,
      },
      {
        id: 'hedge',
        label: 'Cobrar prima de cobertura',
        detail: 'Instantáneo: +45s de producción',
        cashBonusSeconds: 45,
      },
    ],
  },
  {
    id: 'panama_leak',
    title: 'Filtración de los Panama Papers',
    severity: 'crisis',
    summary: 'Consorcio internacional publica rutas offshore. Elige respuesta antes del cierre judicial.',
    durationSec: 15,
    options: [
      {
        id: 'shell_move',
        label: 'Reubicar fideicomisos',
        detail: 'Costo 5% caja · evita sanción y gana +20 RP',
        riskPenaltyPct: 0.05,
        rpBonus: 20,
      },
      {
        id: 'lobby_push',
        label: 'Presionar reguladores',
        detail: 'x2.2 ingresos 18s (riesgo nulo ahora)',
        multEffect: 2.2,
        multDurationSec: 18,
      },
    ],
  },
  {
    id: 'superconductor',
    title: 'Avance en Superconductores',
    severity: 'avance',
    summary: 'Laboratorio en Novosibirsk reporta baja resistencia crítica a presión moderada.',
    durationSec: 15,
    options: [
      {
        id: 'patent_all',
        label: 'Licenciar patentes',
        detail: 'x2.8 ingresos durante 20s',
        multEffect: 2.8,
        multDurationSec: 20,
      },
      {
        id: 'publish_rp',
        label: 'Integrar al Instituto I+D',
        detail: 'Instantáneo: +35 RP y +20s caja',
        rpBonus: 35,
        cashBonusSeconds: 20,
      },
    ],
  },
  {
    id: 'nickel_squeeze',
    title: 'Estrangulamiento del Níquel',
    severity: 'oportunidad',
    summary: 'La bolsa de metales suspende operaciones tras posiciones cortas masivas.',
    durationSec: 15,
    options: [
      {
        id: 'squeeze',
        label: 'Ejecutar cierre forzado',
        detail: 'Instantáneo: +60s de producción',
        cashBonusSeconds: 60,
      },
      {
        id: 'stockpile',
        label: 'Retener inventario',
        detail: 'x2.5 ingresos durante 30s',
        multEffect: 2.5,
        multDurationSec: 30,
      },
    ],
  },
  {
    id: 'cyber_grid',
    title: 'Apagón Bursátil Transatlántico',
    severity: 'crisis',
    summary: 'Latencia severa en los enlaces submarinos abre una ventana de arbitraje físico.',
    durationSec: 15,
    options: [
      {
        id: 'arb',
        label: 'Arbitraje satelital',
        detail: 'x3.5 ingresos durante 15s',
        multEffect: 3.5,
        multDurationSec: 15,
      },
      {
        id: 'stabilize',
        label: 'Asegurar liquidez',
        detail: '+35s de producción y +15 RP',
        cashBonusSeconds: 35,
        rpBonus: 15,
      },
    ],
  },
];

export function pickRandomEvent(seedRandom = Math.random): ActiveMarketEvent {
  const idx = Math.floor(seedRandom() * MARKET_EVENTS.length) % MARKET_EVENTS.length;
  const def = MARKET_EVENTS[idx];
  return {
    defId: def.id,
    title: def.title,
    severity: def.severity,
    summary: def.summary,
    remainingSec: def.durationSec,
    totalSec: def.durationSec,
    options: def.options,
  };
}
