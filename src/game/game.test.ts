import test from 'node:test';
import assert from 'node:assert/strict';
import { BigNum, calculateBulkCost, calculateMaxAffordable } from './bignum';
import { ALL_SECTORS, TIER_METAS, getMilestoneMultiplier } from './sectors';
import { FORBES_SEEDS, calculatePlayerForbesRank } from './forbes';
import {
  advanceGameState,
  applyOfflineProgress,
  buySector,
  createInitialState,
  deserializeStateFromBase64,
  executeHostileAction,
  executePrestige,
  performManualOperation,
  publishTheory,
  serializeStateToBase64,
  startSynthesis,
} from './engine';

test('BigNum handles values beyond 1e308 and arithmetic accurately', () => {
  const huge = BigNum.fromLog10(450);
  const huge2 = BigNum.fromLog10(450);
  const sum = huge.add(huge2);
  assert.ok(sum.gt(huge));
  assert.equal(sum.e, 450);
  assert.ok(Math.abs(sum.m - 2) < 1e-6);

  const prod = huge.mul(BigNum.fromLog10(100));
  assert.equal(prod.e, 550);
  assert.equal(prod.format('scientific', 2), '1.00e550');

  assert.equal(BigNum.from(1500).format('suffix', 2), '1.50K');
  assert.equal(BigNum.from(2_500_000_000).format('suffix', 2), '2.50B');
  assert.equal(BigNum.from(1e12).format('engineering', 2), '1.00e12');
});

test('Bulk cost and max affordable math match geometric series', () => {
  const base = BigNum.from(10);
  const c1 = calculateBulkCost(base, 0, 1.15, 1);
  assert.ok(Math.abs(c1.toNumber() - 10) < 1e-6);

  const c10 = calculateBulkCost(base, 0, 1.15, 10);
  const expected10 = 10 * ((Math.pow(1.15, 10) - 1) / 0.15);
  assert.ok(Math.abs(c10.toNumber() - expected10) < 1e-4);

  const maxRes = calculateMaxAffordable(base, 0, 1.15, c10);
  assert.equal(maxRes.count, 10);
});

test('Procedural sector generator produces exactly 340 unique sectors across 10 Tiers', () => {
  assert.equal(TIER_METAS.length, 10);
  assert.equal(ALL_SECTORS.length, 340);

  const ids = new Set(ALL_SECTORS.map((s) => s.id));
  const names = new Set(ALL_SECTORS.map((s) => s.name));
  assert.equal(ids.size, 340);
  assert.equal(names.size, 340);

  for (let t = 1; t <= 10; t++) {
    const count = ALL_SECTORS.filter((s) => s.tier === t).length;
    assert.equal(count, 34, `Tier ${t} should have 34 sectors`);
  }

  assert.equal(getMilestoneMultiplier(0), 1);
  assert.equal(getMilestoneMultiplier(10), 2);
  assert.equal(getMilestoneMultiplier(25), 4);
  assert.equal(getMilestoneMultiplier(50), 8);
});

test('Manual operation, sector purchase, and passive tick generate cash', () => {
  let state = createInitialState();
  const initialCash = state.cash;
  const clickRes = performManualOperation(state);
  state = clickRes.next;
  assert.ok(state.cash.gt(initialCash));
  assert.equal(state.comboCount, 1);

  const buyRes = buySector(state, 't1_s01', 1);
  assert.equal(buyRes.bought, 1);
  state = buyRes.next;

  const afterTick = advanceGameState(state, 5, false);
  assert.ok(afterTick.cash.gt(state.cash));
});

test('Chemistry synthesis completes and unlocks hidden compounds', () => {
  let state = createInitialState();
  state.elements.carbono = 100;
  state.elements.titanio = 50;
  state.elements.uranio = 50;

  state = startSynthesis(state, 'acero_crio');
  assert.ok(state.activeSynth !== null);
  state = advanceGameState(state, 5, false);
  assert.equal(state.activeSynth, null);
  assert.equal(state.compounds.acero_crio, 1);

  state = startSynthesis(state, 'aleacion_r99');
  state = advanceGameState(state, 10, false);
  assert.equal(state.compounds.aleacion_r99, 1);
  assert.ok(state.discoveredCompounds.includes('isotopo_115'));
});

test('Theory publishing requires RP and capital and persists bonuses', () => {
  let state = createInitialState();
  state.cash = BigNum.from(5000);
  state.rp = 20;
  state = publishTheory(state, 'eco_arbitraje');
  assert.ok(state.theories.includes('eco_arbitraje'));
});

test('Forbes ranking climbs correctly and hostile action drains rival wealth', () => {
  assert.equal(FORBES_SEEDS.length, 20);
  let state = createInitialState();
  state.cash = BigNum.from(500_000_000_000); // $500B
  state.lifetimeEarned = BigNum.from(500_000_000_000);
  const rankTop = calculatePlayerForbesRank(state.lifetimeEarned, state.forbes);
  assert.equal(rankTop.rank, 1);

  const potaninBefore = state.forbes.find((f) => f.id === 'potanin')!.wealth;
  const { next, stolen } = executeHostileAction(state, 'potanin', 'price_war');
  const potaninAfter = next.forbes.find((f) => f.id === 'potanin')!.wealth;
  assert.ok(stolen.gt(0));
  assert.ok(potaninAfter.lt(potaninBefore));
});

test('Prestige resets sectors and grants GIP & Reserve Shares', () => {
  let state = createInitialState();
  state.runEarned = BigNum.fromLog10(9); // $1B
  state.lifetimeEarned = BigNum.fromLog10(9);
  state.sectors.t1_s01 = 25;

  const after = executePrestige(state);
  assert.ok(after.gip > 0);
  assert.ok(after.reserveShares > 0);
  assert.equal(after.sectors.t1_s01 ?? 0, 0);
  assert.equal(after.prestigeCount, 1);
});

test('Offline progress and Base64 serialization round-trip', () => {
  let state = createInitialState();
  state.sectors.t1_s01 = 15;
  state.elements.litio = 12;

  const { next, summary } = applyOfflineProgress(state, 120);
  assert.ok(summary !== null);
  assert.ok(summary!.cashGained.gt(0));

  const b64 = serializeStateToBase64(next);
  const restored = deserializeStateFromBase64(b64);
  assert.ok(restored !== null);
  assert.equal(restored!.sectors.t1_s01, 15);
  assert.ok(Math.abs(restored!.elements.litio - next.elements.litio) < 1e-6);
});
