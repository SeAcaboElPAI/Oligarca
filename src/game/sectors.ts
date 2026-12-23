import { BigNum } from './bignum';

export type ElementId =
  | 'carbono'
  | 'litio'
  | 'titanio'
  | 'silicio'
  | 'uranio'
  | 'iridio'
  | 'grafeno'
  | 'helio3';

export interface TierMeta {
  tier: number;
  name: string;
  shortName: string;
  theme: string;
  unlockCostLog: number;
  baseCostLog: number;
  baseProdLog: number;
  growth: number;
  elementProduced: ElementId;
}

export interface SectorDef {
  id: string;
  index: number;
  tier: number;
  rankInTier: number;
  code: string;
  name: string;
  region: string;
  baseCost: BigNum;
  baseProd: BigNum;
  growth: number;
  elementId: ElementId;
  elementRate: number;
  synergyTargetId?: string;
  synergyBonusPct: number;
  rpBase: number;
}

export const MILESTONES = [10, 25, 50, 100, 150, 200, 300, 500];

export const TIER_METAS: TierMeta[] = [
  {
    tier: 1,
    name: 'Materias Primas y Extractivismo',
    shortName: 'Extractivismo',
    theme: 'Yacimientos post-soviéticos de gas, crudo y minerales críticos.',
    unlockCostLog: 0,
    baseCostLog: 1.0,
    baseProdLog: 0.0,
    growth: 1.15,
    elementProduced: 'carbono',
  },
  {
    tier: 2,
    name: 'Industria Pesada y Logística',
    shortName: 'Industria Pesada',
    theme: 'Acerías, rompehielos nucleares, redes ferroviarias y puertos.',
    unlockCostLog: 4.0,
    baseCostLog: 4.2,
    baseProdLog: 2.7,
    growth: 1.15,
    elementProduced: 'titanio',
  },
  {
    tier: 3,
    name: 'Energía y Petroquímica',
    shortName: 'Energía',
    theme: 'Refinerías, reactores VVER, enriquecimiento y polímeros.',
    unlockCostLog: 7.5,
    baseCostLog: 8.1,
    baseProdLog: 6.1,
    growth: 1.152,
    elementProduced: 'uranio',
  },
  {
    tier: 4,
    name: 'Finanzas, Medios y Lobbying',
    shortName: 'Finanzas',
    theme: 'Banca offshore, fondos soberanos, consorcios mediáticos e influencia.',
    unlockCostLog: 11.5,
    baseCostLog: 12.6,
    baseProdLog: 10.0,
    growth: 1.154,
    elementProduced: 'litio',
  },
  {
    tier: 5,
    name: 'Telecomunicaciones y Ciberguerra',
    shortName: 'Ciberguerra',
    theme: 'Cables submarinos, constelaciones LEO y granjas cripto árticas.',
    unlockCostLog: 16.0,
    baseCostLog: 17.8,
    baseProdLog: 14.4,
    growth: 1.155,
    elementProduced: 'silicio',
  },
  {
    tier: 6,
    name: 'Biotecnología y Farmacéutica',
    shortName: 'Biotecnología',
    theme: 'Genómica sintética, longevidad celular y biorreactores.',
    unlockCostLog: 21.0,
    baseCostLog: 23.6,
    baseProdLog: 19.3,
    growth: 1.156,
    elementProduced: 'grafeno',
  },
  {
    tier: 7,
    name: 'Aeroespacial y Defensa Avanzada',
    shortName: 'Aeroespacial',
    theme: 'Propulsión criogénica, defensa hipersónica y minería orbital.',
    unlockCostLog: 27.0,
    baseCostLog: 30.2,
    baseProdLog: 24.9,
    growth: 1.158,
    elementProduced: 'iridio',
  },
  {
    tier: 8,
    name: 'Computación Cuántica e IA Soberana',
    shortName: 'IA y Cuántica',
    theme: 'Clústeres exascale, criptoanálisis y agentes de mercado.',
    unlockCostLog: 34.0,
    baseCostLog: 37.8,
    baseProdLog: 31.3,
    growth: 1.16,
    elementProduced: 'silicio',
  },
  {
    tier: 9,
    name: 'Megaingeniería Planetaria',
    shortName: 'Megaingeniería',
    theme: 'Fusión tokamak, ascensores orbitales y geoingeniería.',
    unlockCostLog: 42.0,
    baseCostLog: 46.5,
    baseProdLog: 38.6,
    growth: 1.162,
    elementProduced: 'helio3',
  },
  {
    tier: 10,
    name: 'Manipulación de la Realidad y Post-Escasez',
    shortName: 'Post-Escasez',
    theme: 'Esferas de Dyson, computronio y materia programable.',
    unlockCostLog: 52.0,
    baseCostLog: 56.5,
    baseProdLog: 47.0,
    growth: 1.165,
    elementProduced: 'helio3',
  },
];

// Exactly 34 distinct sector names per Tier (10 * 34 = 340 unique sectors).
const TIER_NAMES: Record<number, string[]> = {
  1: [
    'Pozo de Gas Natural Yamal',
    'Crudo Pesado de los Urales',
    'Mina de Aluminio Krasnoyarsk',
    'Cantera de Potasa Solikamsk',
    'Aserradero Boreal Taiga',
    'Mina de Carbón Kuzbass',
    'Yacimiento de Níquel Norilsk',
    'Veta de Titanio Berezniki',
    'Extracción de Paladio Taimyr',
    'Plataforma Petrolífera Sajalín',
    'Depósito de Cobre Udokan',
    'Fosa de Mineral de Hierro Kursk',
    'Pozo de Condensado Urengoy',
    'Salina Industrial Astracán',
    'Cantera de Diamantes Yakutia',
    'Extracción de Oro Magadán',
    'Mina de Platino Aldán',
    'Tierra Rara Tomtor',
    'Yacimiento de Litio Kola',
    'Mina de Zinc Cheliábinsk',
    'Extracción de Cobalto Severonikel',
    'Planta de Cuarzo Puro Kyzyl',
    'Veta de Tungsteno Tyrnyauz',
    'Cantera de Basalto Carelia',
    'Pozo Ártico Prirazlomnoye',
    'Mina de Bauxita Timán',
    'Extracción de Fosfatos Apatity',
    'Yacimiento de Grafito Noginsk',
    'Depósito de Molibdeno Sorsk',
    'Cantera de Magnesita Satka',
    'Extracción de Azufre Oremburgo',
    'Planta de Turba Vólogda',
    'Mina de Estaño Chukotka',
    'Concesión Maderera Angará',
  ],
  2: [
    'Acería Integrada Magnitogorsk',
    'Astillero Rompehielos Báltico',
    'Corredor Ferroviario Transiberiano',
    'Troncal de Oleoducto Druzhba',
    'Gasoducto Submarino Nord-Stream',
    'Puerto de Aguas Profundas Múrmansk',
    'Fundición de Titanio Verkhnyaya',
    'Complejo Metalúrgico Cherepovets',
    'Fábrica de Vagones Uralvagon',
    'Terminal de Contenedores Vladivostok',
    'Astilleros Fluviales Volga',
    'Planta de Aluminio Laminado Bratsk',
    'Tren de Carga Pesada BAM',
    'Dique Seco Severodvinsk',
    'Red de Silos Portuarios Novorossiysk',
    'Fábrica de Turbinas Leningrado',
    'Forja Pesada de Cigüeñales',
    'Centro Logístico Kaliningrado',
    'Planta de Cemento Portuaria',
    'Fábrica de Grúas Pórtico',
    'Tuberías de Alta Presión Vyksa',
    'Consorcio de Dragado Ártico',
    'Flota Mercante de Carga Seca',
    'Flota de Buques Metaneros',
    'Red de Patios Intermodales',
    'Planta de Cables de Acero',
    'Fundición de Cobre Pychma',
    'Fábrica de Ruedas Ferroviarias',
    'Almacenes Aduaneros Eurasias',
    'Planta de Locomotoras Diésel',
    'Fábrica de Estructuras Modulares',
    'Terminal Ferroviaria Kazán',
    'Operadora de Carga del Caspio',
    'Astilleros de Barcazas Polares',
  ],
  3: [
    'Refinería Profunda Omsk',
    'Reactor Nuclear VVER-1200',
    'Planta de Enriquecimiento Uranio',
    'Complejo Petroquímico Tobolsk',
    'Central Hidroeléctrica Sayano',
    'Planta de Licuefacción GNL Ártica',
    'Fábrica de Polietileno Kazán',
    'Red de Subestaciones 750 kV',
    'Reactor de Neutrones Rápidos BN',
    'Planta de Cracking Catalítico',
    'Generación Geotérmica Kamchatka',
    'Planta de Amoniaco Togliatti',
    'Fábrica de Caucho Sintético',
    'Almacenamiento Subterráneo de Gas',
    'Planta de Metanol Tomsk',
    'Central Térmica de Cogeneración',
    'Refinería Costera Tuapsé',
    'Planta de Fertilizantes Urea',
    'Fábrica de Lubricantes Árticos',
    'Interconexión Eléctrica Euroasiática',
    'Planta de Hidrógeno Verde Kola',
    'Fábrica de Resinas Epóxicas',
    'Central Nuclear Flotante Lomonosov',
    'Planta de Benceno y Aromáticos',
    'Parque Eólico Marítimo Báltico',
    'Fábrica de Ácido Sulfúrico',
    'Complejo de Coque Metalúrgico',
    'Planta de Gas de Síntesis',
    'Baterías Industriales de Flujo',
    'Refinería Modular Sibneft',
    'Terminal de Exportación de Fuel',
    'Planta de Polímeros Fluorados',
    'Centro de Reprocesamiento Combustible',
    'Planta de Agua Pesada Deuterio',
  ],
  4: [
    'Banco Offshore Chipre-Trust',
    'Fondo Soberano de Reserva',
    'Cadena Nacional de Televisión',
    'Holding de Mercenarios Privados',
    'Red de Sociedades Fantasma BVI',
    'Mesa de Derivados de Materias Primas',
    'Despacho de Lobbying Internacional',
    'Aseguradora Marítima Caucásica',
    'Banco de Compensación Euroasiático',
    'Fideicomiso Inmobiliario Mayfair',
    'Grupo Editorial y Prensa Económica',
    'Agencia de Inteligencia Corporativa',
    'Fondo de Capital Riesgo Estatal',
    'Bolsa Privada de Metales',
    'Consorcio de Subastas de Arte',
    'Banca Privada Ginebra-Este',
    'Operadora de Casinos y Resorts',
    'Fábrica de Narrativas Digitales',
    'Fondo de Deuda Soberana Distressed',
    'Red de Pagos Alternativos',
    'Holding de Yates y Aviación Privada',
    'Oficina de Ingeniería Fiscal',
    'Fondo de Infraestructura Continental',
    'Sindicato de Préstamos Sindicados',
    'Agencia de Calificación Independiente',
    'Consorcio de Seguridad Diplomática',
    'Cámara de Arbitraje Privado',
    'Fondo de Cobertura Macroeconómico',
    'Fideicomiso de Tierras Agrícolas',
    'Banco de Desarrollo Energético',
    'Correduría de Seguros Aeronáuticos',
    'Plataforma de Bonos Corporativos',
    'Holding de Derechos Deportivos',
    'Secretaría de Acuerdos en la Sombra',
  ],
  5: [
    'Granja de Bots de Sentimiento',
    'Constelación de Satélites Órbita Baja',
    'Tendidos de Cables Submarinos',
    'Granja de Criptominería Ártica',
    'Centro de Datos Subterráneo Urales',
    'Red de Antenas de Microondas',
    'Operadora de Fibra Troncal',
    'División de Ciberdefensa Activa',
    'Plataforma de Comercio Algorítmico',
    'Red Privada de Nodos VPN',
    'Sistema de Navegación Satelital Propio',
    'Mercado Cifrado de Datos Crudos',
    'Estación de Escucha Espectral',
    'Fábrica de Microchips 28nm',
    'Red de Enlaces Ópticos Láser',
    'Motor de Búsqueda Regional',
    'Plataforma de Nube Soberana',
    'Consorcio de Torre-Móvil 6G',
    'Simulador de Tráfico de Red',
    'Banco de Vulnerabilidades Zero-Day',
    'Sistema de Pago Interbancario Propio',
    'Enlace Satelital de Baja Latencia',
    'Granja de Renderizado Geoespacial',
    'Red de Sensores Sísmicos IP',
    'Servidor DNS Raíz Alternativo',
    'Protocolo de Cifrado Post-Cuántico',
    'Estación Terrena en Svalbard',
    'Plataforma de Streaming Industrial',
    'Firewall de Inspección Profunda',
    'Laboratorio de Guerra Electrónica',
    'Cluster de Transmisión High-Frequency',
    'Red de Repetidores Estratoféricos',
    'Archivo Histórico de Metadatos',
    'Backbone Fotónico Transcontinental',
  ],
  6: [
    'Instituto de Genómica Sintética',
    'Clínica de Longevidad Celular',
    'Laboratorio de Neuroimplantes',
    'Complejo de Biorreactores 50KL',
    'Planta de Anticuerpos Monoclonales',
    'Banco Criogénico de Tejidos',
    'Fábrica de Enzimas Industriales',
    'Consorcio de Terapia Génica CRISPR',
    'Planta de Vacunas de ARNm',
    'Centro de Microbioma Industrial',
    'Laboratorio de Bioimpresión 3D',
    'Planta de Proteínas de Fermentación',
    'División de Farmacología Neural',
    'Biolab de Seguridad Nivel 4',
    'Fábrica de Biosensores Portátiles',
    'Programa de Telómeros Estabilizados',
    'Cultivo de Algas Petrolígenas',
    'Planta de Insulina Recombinante',
    'Centro de Nanomedicina Dirigida',
    'Fábrica de Prótesis Biónicas',
    'Laboratorio de Sangre Sintética',
    'Granja Vertical Automatizada',
    'Planta de Polímeros Biodegradables',
    'Consorcio de Diagnóstico Temprano',
    'Centro de Órganos Xenotransplante',
    'Planta de Pépidos Terapéuticos',
    'Red de Ensayos Clínicos Rápidos',
    'Laboratorio de Edicion Epigenética',
    'Biorrefinería de Residuos Químicos',
    'Fábrica de Lentes Intraoculares',
    'Programa de Sueño Polifásico Inducido',
    'Banco de Semillas Extremófilas',
    'Laboratorio de Interfaz Retiniana',
    'Consorcio de Inmunoterapia Oncológica',
  ],
  7: [
    'Fábrica de Motores Cohete Criogénicos',
    'Consorcio de Minería de Asteroides',
    'Planta de Planeadores Hipersónicos',
    'Cosmódromo Ecuatorial Privado',
    'Flota de Lanzadores Reutilizables',
    'Escudo de Defensa Láser Orbital',
    'Astilleros de Cápsulas Tripuladas',
    'Fábrica de Combustible Metano-LOX',
    'Estación de Repostaje en LEO',
    'Red de Radares Over-The-Horizon',
    'Drones de Carga Estratoféricos',
    'Fábrica de Aleaciones Aeroespaciales',
    'Sistemas de Guiado Inercial Óptico',
    'Módulo de Manufactura en Microgravedad',
    'Nave Remolcadora de Satélites',
    'Planta de Escudos Térmicos Ablativos',
    'Flota de Interceptores de Alta Cota',
    'Base Lunar de Extracción Regolito',
    'Fábrica de Giroscopios de Precisión',
    'Laboratorio de Propulsión Iónica',
    'Red de Talleres Orbitales Robóticos',
    'Cúpula de Pruebas de Reentrada',
    'Planta de Tanques de Compuesto Carbono',
    'Sistemas de Sonar Submarino Profundo',
    'Vehículos Autónomos de Superficie',
    'Centro de Control de Misión Privado',
    'Planta de Paracaídas Supersónicos',
    'Cañón Electromagnético de Ensayo',
    'Estación de Vigilancia Cislunar',
    'Flota de Sonda de Prospección Asteroidal',
    'Fábrica de Trajes Presurizados EVA',
    'Pista de Lanzamiento por Trineo Maglev',
    'Consorcio de Carga Militar Rápida',
    'Refinería de Hielo en el Polo Lunar',
  ],
  8: [
    'Clúster Exascale de Cómputo',
    'Laboratorio de IA General Soberana',
    'Simulador Climático Global',
    'Granja de Qubits Superconductores',
    'Motor de Arbitraje Cuántico',
    'Red de Entrenamiento Multimodal',
    'Centro de Optimización Macroeconómica',
    'Sintetizador de Algoritmos Genéticos',
    'Sistema de Predicción Geopolítica',
    'Memoria Fotónica de Alta Densidad',
    'Coprocesador Neuromórfico de Silicio',
    'Laboratorio de Alineación Estratégica',
    'Criptoanálisis de Curva Elíptica',
    'Granja de Agentes Financieros Autónomos',
    'Simulador de Materiales a Escala Atómica',
    'Orquestador de Logística Continental',
    'Red de Diagnóstico Médico Automatizado',
    'Compilador de Fórmulas Químicas',
    'Fábrica de Procesadores Ópticos',
    'Plataforma de Gemelos Digitales Urbanos',
    'Modelo Fundacional de Física Teórica',
    'Red de Sensores de Vigilancia Total',
    'Banco de Qubits Topológicos',
    'Arquitectura de Memoria Criogénica',
    'Simulador de Estrategia de Teoría de Juegos',
    'Agente de Negociación de Contratos',
    'Fábrica de Robots Humanoides Industriales',
    'Red de Síntesis de Código Formal',
    'Clúster de Inferencia Sub-milisegundo',
    'Laboratorio de Conciencia Artificial',
    'Motor de Simulación Molecular Completa',
    'Núcleo de Defensa Cibernética Autónoma',
    'Centro de Compresión Sin Pérdida Global',
    'Consejo Asesor de Inteligencia Sintética',
  ],
  9: [
    'Tokamak de Fusión Confinamiento Magnético',
    'Ascensor Espacial Ecuatorial',
    'Red de Geoingeniería Estratoférica',
    'Planta de Captura Directa Gigatón',
    'Anillo de Transmisión de Energía Orbital',
    'Canal Interoceánico Automatizado',
    'Tierra Artificial en Plataforma Marina',
    'Reactor de Fusión Stellarator Comercial',
    'Red de Espejos Solares en Órbita',
    'Sistema de Desalinización Continental',
    'Túnel de Vacío Hiperveloz Transcontinental',
    'Fábrica de Superconductores Temperatura Ambiente',
    'Escudo Geomagnético Artificial',
    'Complejo de Excavación de Manto Terrestre',
    'Estación de Recolección Helio-3 Lunar',
    'Bóveda de Semillas y Genoma Planetario',
    'Red de Control de Huracanes por Microondas',
    'Ciudad Subterránea Geotérmica',
    'Planta de Metamateriales Estructurales',
    'Láser de Impulso para Velas Fotónicas',
    'Hábitat Rotatorio en Punto Lagrange',
    'Fábrica de Cables de Nanotubos Macroscópicos',
    'Refinería de Minerales de Cinturón Principal',
    'Sistema de Reciclaje Atmosférico',
    'Puerto Espacial de Anillo Activo',
    'Plataforma de Minería Abisal Profunda',
    'Planta de Antimateria de Laboratorio',
    'Estabilizador Sísmico de Placas Tectónicas',
    'Colisionador Circular de 100 km',
    'Red de Drones Constructores Autorreplicantes',
    'Cúpula Biótica de Clima Controlado',
    'Horno Solar de Concentración Orbital',
    'Central de Energía Mareomotriz Global',
    'Autoridad de Terraformación Marciana',
  ],
  10: [
    'Segmento de Esfera de Dyson',
    'Matriz de Computronio Estelar',
    'Fábrica de Materia Programable',
    'Extractor de Energía del Vacío',
    'Motor Estelar Tipo Shkadov',
    'Forja de Singularidades Cuánticas',
    'Red de Comunicación Taquiónica',
    'Impresora de Elementos Transuránicos',
    'Enjambre Autorreplicante de Mercurio',
    'Núcleo de Simulación de Universos',
    'Generador de Agujeros de Gusano Locales',
    'Planta de Bosones Higgs Condensados',
    'Biblioteca Akáshica de Datos Cuánticos',
    'Controlador de Gravedad Localizada',
    'Batería de Masa Negativa',
    'Anillo Orbital de Computación Pura',
    'Fábrica de Cristales de Tiempo',
    'Consorcio de Energía de Punto Cero',
    'Sintetizador de Materia Oscura',
    'Reloj Maestro de Cronología Global',
    'Red de Manipulación de Entropía',
    'Horno de Fusión de Estrella de Neutrones',
    'Archivo de Conciencias Digitalizadas',
    'Compresor de Dimensiones Compactas',
    'Módulo de Plegamiento de Espacio-Tiempo',
    'Motor de Curvatura Alcubierre',
    'Sintetizador de Vacío Falso Estable',
    'Consorcio de Ingeniería Post-Biológica',
    'Terminal Central de Asignación Universal',
    'Banco de Probabilidades Cuánticas',
    'Espejo de Reflexión de Rayos Gamma',
    'Tejedor de Cuerdas Cósmicas',
    'Consejo de la Singularidad Económica',
    'Motor Primordial Omega',
  ],
};

const REGIONS = [
  'Siberia',
  'Urales',
  'Moscú',
  'San Petersburgo',
  'Ártico',
  'Lejano Oriente',
  'Cáucaso',
  'Báltico',
  'Chipre',
  'Zúrich',
  'Órbita LEO',
  'Punto L5',
  'Polo Lunar',
  'Marte',
  'Cinturón Principal',
  'Mercurio',
];

function buildAllSectors(): SectorDef[] {
  const result: SectorDef[] = [];
  let globalIndex = 0;

  for (const meta of TIER_METAS) {
    const names = TIER_NAMES[meta.tier];
    for (let r = 0; r < names.length; r++) {
      const rank = r + 1;
      // Exponential curve within tier so each sector feels meaningfully higher
      const costLog = meta.baseCostLog + r * (0.115 + meta.tier * 0.008);
      const prodLog = meta.baseProdLog + r * (0.095 + meta.tier * 0.006);

      // Slight smooth bump on the very first sector so the game starts crisp and playable
      const baseCost =
        meta.tier === 1 && r === 0
          ? BigNum.from(10)
          : BigNum.fromLog10(costLog);
      const baseProd =
        meta.tier === 1 && r === 0
          ? BigNum.from(1)
          : BigNum.fromLog10(prodLog);

      const regionIdx =
        meta.tier <= 3
          ? r % 8
          : meta.tier <= 5
            ? 2 + (r % 8)
            : meta.tier <= 8
              ? (r + meta.tier) % 12
              : 10 + (r % 6);

      const id = `t${meta.tier}_s${String(rank).padStart(2, '0')}`;
      const code = `T${meta.tier}-${String(rank).padStart(2, '0')}`;

      // Synergy targets link each sector to the previous sector (or tier anchor)
      const synergyTargetId =
        globalIndex > 0 ? result[globalIndex - 1].id : undefined;

      const elementRate =
        Number((0.12 * Math.pow(1.38, meta.tier - 1) * (1 + r * 0.08)).toFixed(3));

      const rpBase =
        meta.tier >= 3
          ? Number((0.08 * Math.pow(2.15, meta.tier - 3) * (1 + r * 0.05)).toFixed(3))
          : r >= 10
            ? Number((0.015 * (1 + (r - 10) * 0.08)).toFixed(3))
            : 0;

      result.push({
        id,
        index: globalIndex,
        tier: meta.tier,
        rankInTier: rank,
        code,
        name: names[r],
        region: REGIONS[regionIdx],
        baseCost,
        baseProd,
        growth: meta.growth,
        elementId: meta.elementProduced,
        elementRate,
        synergyTargetId,
        synergyBonusPct: 1.5 + (meta.tier * 0.35),
        rpBase,
      });

      globalIndex += 1;
    }
  }

  return result;
}

export const ALL_SECTORS: SectorDef[] = buildAllSectors();
export const SECTOR_BY_ID: Record<string, SectorDef> = Object.fromEntries(
  ALL_SECTORS.map((s) => [s.id, s])
);

export function getMilestoneMultiplier(owned: number): number {
  let mult = 1;
  for (const m of MILESTONES) {
    if (owned >= m) mult *= 2;
    else break;
  }
  return mult;
}

export function getNextMilestone(owned: number): { target: number; prev: number } {
  let prev = 0;
  for (const m of MILESTONES) {
    if (owned < m) return { target: m, prev };
    prev = m;
  }
  const extraStep = 250;
  const next = Math.ceil((owned + 1) / extraStep) * extraStep;
  return { target: next, prev: Math.max(500, next - extraStep) };
}
