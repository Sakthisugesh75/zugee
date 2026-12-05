// tests/truck-profit.test.mjs
// The truck trip profit maths (lib/truck-profit.js) must reproduce the blog post's worked example and
// handle the cases owners hit: blank costs, losses, detention, and bad input.
import test from "node:test";
import assert from "node:assert/strict";
import { calculateTripProfit, TripInputError } from "../lib/truck-profit.js";
import { TRUCK_TRIP_EXAMPLE } from "../lib/tools.js";

test("the post's Salem to Chennai example: ₹28,000 freight leaves ₹359.59 (the post rounds to ₹360)", () => {
  const r = calculateTripProfit(TRUCK_TRIP_EXAMPLE);
  assert.equal(r.litres, 170);
  assert.equal(r.diesel, "₹15,810.00");
  assert.equal(r.running, "₹20,910.00");
  assert.equal(r.tripExpenses, "₹5,100.00");
  assert.equal(r.wear, "₹2,040.00");
  assert.equal(r.fixedPerDay, "₹2,345.21");
  assert.equal(r.fixedTrip, "₹4,690.41");
  assert.equal(r.profit, "₹359.59");
  assert.equal(r.breakEvenFreight, "₹27,640.41");
  assert.equal(r.isLoss, false);
});

test("every cost is counted exactly once", () => {
  const r = calculateTripProfit(TRUCK_TRIP_EXAMPLE);
  const p = r.paise;
  assert.equal(p.totalCostP, p.runningP + p.wearP + p.fixedTripP);
  assert.equal(p.profitP, p.incomeP - p.totalCostP);
});

test("detention billed adds to income, and the break-even freight excludes it", () => {
  const r = calculateTripProfit({ ...TRUCK_TRIP_EXAMPLE, detention: 4000 });
  assert.equal(r.profit, "₹4,359.59");
  assert.equal(r.breakEvenFreight, "₹23,640.41");
});

test("a trip below break-even shows as a loss", () => {
  const r = calculateTripProfit({ ...TRUCK_TRIP_EXAMPLE, freight: 25000 });
  assert.equal(r.isLoss, true);
  assert.equal(r.profit, "-₹2,640.41");
});

test("blank optional costs count as zero", () => {
  const r = calculateTripProfit({ freight: 10000, distanceKm: 200, mileageKmPerLitre: 5, dieselPrice: 100, daysBusy: 1 });
  assert.equal(r.diesel, "₹4,000.00");
  assert.equal(r.profit, "₹6,000.00");
});

test("bad input is rejected with a readable message", () => {
  const base = { ...TRUCK_TRIP_EXAMPLE };
  assert.throws(() => calculateTripProfit({ ...base, distanceKm: 0 }), TripInputError);
  assert.throws(() => calculateTripProfit({ ...base, mileageKmPerLitre: -4 }), TripInputError);
  assert.throws(() => calculateTripProfit({ ...base, tolls: -1 }), /cannot be negative/);
  assert.throws(() => calculateTripProfit({ ...base, dieselPrice: 0 }), /Diesel price/);
  assert.throws(() => calculateTripProfit({ ...base, freight: NaN }), /must be a number/);
});
