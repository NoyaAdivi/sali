import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestSplit, km, lowest, nearby, rankStores, savings, type PriceMap, type Store } from '../src/lib/compare.ts';

const store = (k: string, lat: number, lng: number): Store => ({ k, c: k.split(':')[0], n: k, a: '', city: '', lat, lng });
const TLV = { lat: 32.0853, lng: 34.7818 };
const stores = [store('a:1', 32.0853, 34.7818), store('b:1', 32.0684, 34.8248), store('c:1', 31.7683, 35.2137)];
const prices: PriceMap = {
  milk: { 'a:1': 6.9, 'b:1': 6.5, 'c:1': 5 },
  bread: { 'a:1': 7.9, 'b:1': 9.9, 'c:1': 7 },
  eggs: { 'a:1': 14, 'b:1': 12 },
};
const basket = [{ code: 'milk', qty: 2 }, { code: 'bread', qty: 1 }, { code: 'eggs', qty: 1 }];

test('distance between Tel Aviv and Jerusalem is about 54 km', () => {
  assert.ok(Math.abs(km(TLV, { lat: 31.7683, lng: 35.2137 }) - 54) < 2);
});

test('nearby keeps stores inside the radius, nearest first', () => {
  const near = nearby(stores, TLV, 10);
  assert.deepEqual(near.map((s) => s.store.k), ['a:1', 'b:1']);
  assert.equal(nearby(stores, null, 10).length, 3);
});

test('complete baskets rank before cheaper incomplete ones', () => {
  const r = rankStores(basket, prices, nearby(stores, null, 0));
  assert.deepEqual(r.map((x) => x.store.k), ['b:1', 'a:1', 'c:1']);
  assert.equal(r[0].total, 6.5 * 2 + 9.9 + 12);
  assert.deepEqual(r[2].missing, ['eggs']);
});

test('savings compares stores with the same number of items', () => {
  const s = savings(rankStores(basket, prices, nearby(stores, TLV, 10)))!;
  assert.equal(s.best.store.k, 'b:1');
  assert.equal(s.save, 0.8);
});

test('the best split buys each item where it is cheaper', () => {
  const r = rankStores(basket, prices, nearby(stores, TLV, 10));
  const split = bestSplit(r, basket, prices, 14, 1)!;
  assert.equal(split.total, 6.5 * 2 + 7.9 + 12);
  assert.equal(split.pick.bread, 'a:1');
  assert.equal(split.pick.milk, 'b:1');
  assert.equal(bestSplit(r, basket, prices, 14, 5), null, 'a tiny saving is not worth a second trip');
});

test('lowest respects a set of allowed stores', () => {
  assert.deepEqual(lowest(prices.milk), { price: 5, store: 'c:1' });
  assert.deepEqual(lowest(prices.milk, new Set(['a:1', 'b:1'])), { price: 6.5, store: 'b:1' });
  assert.equal(lowest(undefined), null);
});
