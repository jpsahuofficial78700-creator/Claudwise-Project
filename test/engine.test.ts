import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate, needed, simulate } from "../lib/engine";

test("instance formula", () => { assert.equal(needed(0, 100), 1); assert.equal(needed(70, 100), 1); assert.equal(needed(71, 100), 2); });
test("spike breaches for one hour", () => {
  const t = Array(24).fill(50); t[12] = t[13] = 200;
  assert.deepEqual(simulate(t, 100).breachHours, [12]);
});
test("flat load costs", () => {
  const r = estimate({ name: "x", users: 10, traffic: Array(24).fill(70), storageGb: 100, transferGb: 10, osControl: true, onCampus: false });
  assert.deepEqual(r.costs.map((c) => Math.round(c.total)), [3130, 1978, 4570, 1750, 9917]);
});
