export type NotationMode = 'suffix' | 'scientific' | 'engineering';

export interface BigNumJSON {
  m: number;
  e: number;
}

const SUFFIXES = [
  '',
  'K',
  'M',
  'B',
  'T',
  'Qa',
  'Qi',
  'Sx',
  'Sp',
  'Oc',
  'No',
  'Dc',
  'Ud',
  'Dd',
  'Td',
  'Qad',
  'Qid',
  'Sxd',
  'Spd',
  'Ocd',
  'Nod',
  'Vg',
  'Uvg',
  'Dvg',
  'Tvg',
  'Qavg',
  'Qivg',
  'Sxvg',
  'Spvg',
  'Ocvg',
  'Novg',
  'Tg',
  'Utg',
  'Dtg',
  'Ttg',
  'Qatg',
  'Qitg',
  'Sxtg',
  'Sptg',
  'Octg',
  'Notg',
  'Qag',
  'Qig',
  'Sxg',
  'Spg',
  'Ocg',
  'Nog',
  'Ct',
];

const MAX_DIFF_EXP = 15;

export class BigNum {
  readonly m: number;
  readonly e: number;

  constructor(m: number, e = 0) {
    if (!Number.isFinite(m) || m === 0 || !Number.isFinite(e)) {
      this.m = 0;
      this.e = 0;
      return;
    }

    let mantissa = m;
    let exponent = Math.trunc(e);
    const frac = e - exponent;
    if (frac !== 0) {
      mantissa *= Math.pow(10, frac);
    }

    const absM = Math.abs(mantissa);
    const log = Math.floor(Math.log10(absM));
    if (!Number.isFinite(log)) {
      this.m = 0;
      this.e = 0;
      return;
    }

    mantissa = mantissa / Math.pow(10, log);
    exponent += log;

    if (Math.abs(mantissa) >= 10) {
      mantissa /= 10;
      exponent += 1;
    } else if (Math.abs(mantissa) < 1) {
      mantissa *= 10;
      exponent -= 1;
    }

    this.m = mantissa;
    this.e = exponent;
  }

  static readonly ZERO = new BigNum(0, 0);
  static readonly ONE = new BigNum(1, 0);

  static from(value: BigNum | BigNumJSON | number | string): BigNum {
    if (value instanceof BigNum) return value;
    if (typeof value === 'number') {
      if (!Number.isFinite(value) || value === 0) return BigNum.ZERO;
      return new BigNum(value, 0);
    }
    if (typeof value === 'string') {
      const cleaned = value.trim();
      if (!cleaned || cleaned === '0') return BigNum.ZERO;
      if (cleaned.includes('e') || cleaned.includes('E')) {
        const [mStr, eStr] = cleaned.split(/[eE]/);
        const m = Number(mStr);
        const e = Number(eStr);
        return new BigNum(m, e);
      }
      const parsed = Number(cleaned);
      return Number.isFinite(parsed) ? new BigNum(parsed, 0) : BigNum.ZERO;
    }
    if (value && typeof value.m === 'number' && typeof value.e === 'number') {
      return new BigNum(value.m, value.e);
    }
    return BigNum.ZERO;
  }

  static fromLog10(logVal: number): BigNum {
    if (!Number.isFinite(logVal)) return BigNum.ZERO;
    const e = Math.floor(logVal);
    const m = Math.pow(10, logVal - e);
    return new BigNum(m, e);
  }

  static pow10(exp: number): BigNum {
    return BigNum.fromLog10(exp);
  }

  toJSON(): BigNumJSON {
    return { m: this.m, e: this.e };
  }

  toNumber(): number {
    if (this.m === 0) return 0;
    if (this.e > 307) return this.m > 0 ? Number.MAX_VALUE : -Number.MAX_VALUE;
    if (this.e < -307) return 0;
    return this.m * Math.pow(10, this.e);
  }

  log10(): number {
    if (this.m <= 0) return -Infinity;
    return this.e + Math.log10(this.m);
  }

  isZero(): boolean {
    return this.m === 0;
  }

  isPositive(): boolean {
    return this.m > 0;
  }

  neg(): BigNum {
    return this.m === 0 ? BigNum.ZERO : new BigNum(-this.m, this.e);
  }

  abs(): BigNum {
    return this.m < 0 ? new BigNum(-this.m, this.e) : this;
  }

  cmp(other: BigNum | number): number {
    const b = BigNum.from(other);
    if (this.m === 0 && b.m === 0) return 0;
    if (this.m >= 0 && b.m < 0) return 1;
    if (this.m < 0 && b.m >= 0) return -1;
    if (this.m === 0) return b.m > 0 ? -1 : 1;
    if (b.m === 0) return this.m > 0 ? 1 : -1;

    const sign = this.m > 0 ? 1 : -1;
    if (this.e !== b.e) return this.e > b.e ? sign : -sign;
    if (Math.abs(this.m - b.m) < 1e-12) return 0;
    return this.m > b.m ? sign : -sign;
  }

  eq(other: BigNum | number): boolean {
    return this.cmp(other) === 0;
  }

  gte(other: BigNum | number): boolean {
    return this.cmp(other) >= 0;
  }

  gt(other: BigNum | number): boolean {
    return this.cmp(other) > 0;
  }

  lte(other: BigNum | number): boolean {
    return this.cmp(other) <= 0;
  }

  lt(other: BigNum | number): boolean {
    return this.cmp(other) < 0;
  }

  add(other: BigNum | number): BigNum {
    const b = BigNum.from(other);
    if (this.m === 0) return b;
    if (b.m === 0) return this;
    const diff = this.e - b.e;
    if (diff > MAX_DIFF_EXP) return this;
    if (diff < -MAX_DIFF_EXP) return b;
    if (diff >= 0) {
      return new BigNum(this.m + b.m * Math.pow(10, -diff), this.e);
    }
    return new BigNum(this.m * Math.pow(10, diff) + b.m, b.e);
  }

  sub(other: BigNum | number): BigNum {
    return this.add(BigNum.from(other).neg());
  }

  subClampZero(other: BigNum | number): BigNum {
    const res = this.sub(other);
    return res.m <= 0 ? BigNum.ZERO : res;
  }

  mul(other: BigNum | number): BigNum {
    const b = BigNum.from(other);
    if (this.m === 0 || b.m === 0) return BigNum.ZERO;
    return new BigNum(this.m * b.m, this.e + b.e);
  }

  div(other: BigNum | number): BigNum {
    const b = BigNum.from(other);
    if (this.m === 0 || b.m === 0) return BigNum.ZERO;
    return new BigNum(this.m / b.m, this.e - b.e);
  }

  pow(exp: number): BigNum {
    if (exp === 0) return BigNum.ONE;
    if (this.m === 0) return BigNum.ZERO;
    if (this.m < 0) {
      const absPow = BigNum.fromLog10(this.abs().log10() * exp);
      return Math.abs(exp % 2) === 1 ? absPow.neg() : absPow;
    }
    return BigNum.fromLog10(this.log10() * exp);
  }

  max(other: BigNum | number): BigNum {
    const b = BigNum.from(other);
    return this.gte(b) ? this : b;
  }

  min(other: BigNum | number): BigNum {
    const b = BigNum.from(other);
    return this.lte(b) ? this : b;
  }

  format(notation: NotationMode = 'suffix', decimals = 2): string {
    if (this.m === 0) return '0';
    const negative = this.m < 0;
    const abs = negative ? this.neg() : this;
    const sign = negative ? '-' : '';

    if (abs.e < 3) {
      const n = abs.toNumber();
      if (abs.e < 0) {
        return `${sign}${n.toFixed(Math.min(decimals, 2))}`;
      }
      if (Number.isInteger(n) || Math.abs(n - Math.round(n)) < 0.01) {
        return `${sign}${Math.round(n).toLocaleString('en-US')}`;
      }
      if (n >= 100) {
        return `${sign}${Math.floor(n).toLocaleString('en-US')}`;
      }
      return `${sign}${n.toFixed(1)}`;
    }

    if (notation === 'scientific') {
      return `${sign}${abs.m.toFixed(decimals)}e${abs.e.toLocaleString('en-US')}`;
    }

    if (notation === 'engineering') {
      const engExp = Math.floor(abs.e / 3) * 3;
      const mant = abs.m * Math.pow(10, abs.e - engExp);
      return `${sign}${mant.toFixed(decimals)}e${engExp.toLocaleString('en-US')}`;
    }

    const tier = Math.floor(abs.e / 3);
    if (tier < SUFFIXES.length) {
      const mant = abs.m * Math.pow(10, abs.e - tier * 3);
      return `${sign}${mant.toFixed(decimals)}${SUFFIXES[tier]}`;
    }

    return `${sign}${abs.m.toFixed(decimals)}e${abs.e.toLocaleString('en-US')}`;
  }

  formatMoney(notation: NotationMode = 'suffix', decimals = 2): string {
    if (this.m < 0) return `-$${this.abs().format(notation, decimals)}`;
    return `$${this.format(notation, decimals)}`;
  }
}

/**
 * Cost to buy `count` units starting from `owned` with geometric growth `r`.
 * Cost = base * r^owned * (r^count - 1) / (r - 1)
 */
export function calculateBulkCost(
  baseCost: BigNum,
  owned: number,
  growth: number,
  count: number
): BigNum {
  if (count <= 0) return BigNum.ZERO;
  const rPowOwned = BigNum.fromLog10(owned * Math.log10(growth));
  const firstCost = baseCost.mul(rPowOwned);
  if (count === 1) return firstCost;

  const rLog = count * Math.log10(growth);
  if (rLog > 14) {
    // When r^count >> 1, (r^count - 1) ≈ r^count
    const rPowCount = BigNum.fromLog10(rLog);
    return firstCost.mul(rPowCount).div(growth - 1);
  }
  const factor = (Math.pow(growth, count) - 1) / (growth - 1);
  return firstCost.mul(factor);
}

/**
 * Maximum integer units affordable given `currency`.
 */
export function calculateMaxAffordable(
  baseCost: BigNum,
  owned: number,
  growth: number,
  currency: BigNum
): { count: number; cost: BigNum } {
  const firstCost = baseCost.mul(BigNum.fromLog10(owned * Math.log10(growth)));
  if (currency.lt(firstCost)) {
    return { count: 0, cost: BigNum.ZERO };
  }

  // n = floor(log_r(1 + currency * (r - 1) / firstCost))
  const scaled = currency.mul(growth - 1).div(firstCost);
  const logScaled = scaled.log10();
  let approxLog: number;
  if (logScaled > 14) {
    approxLog = logScaled;
  } else {
    approxLog = Math.log10(1 + scaled.toNumber());
  }

  const rawCount = Math.floor(approxLog / Math.log10(growth));
  const count = Math.max(1, Math.min(rawCount, 1_000_000));
  let finalCount = count;
  let cost = calculateBulkCost(baseCost, owned, growth, finalCount);

  while (finalCount > 1 && cost.gt(currency)) {
    finalCount -= 1;
    cost = calculateBulkCost(baseCost, owned, growth, finalCount);
  }
  while (finalCount < 1_000_000) {
    const nextCost = calculateBulkCost(baseCost, owned, growth, finalCount + 1);
    if (nextCost.lte(currency)) {
      finalCount += 1;
      cost = nextCost;
    } else {
      break;
    }
  }

  return { count: finalCount, cost };
}
