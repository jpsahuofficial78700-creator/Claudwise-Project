import { test } from "node:test";
import assert from "node:assert/strict";
import { planned } from "../lib/summary";
const costs = [["On-demand IaaS", 100], ["Reserved IaaS", 80], ["PaaS", 60], ["SaaS", 500], ["On-premise", 900]].map(([option, total]) => ({ option: option as string, total: total as number }));
test("savings respect constraints", () => {
  assert.equal(planned({ osControl: true, onCampus: false, service: "IaaS", costs }).saving, 20);
  assert.equal(planned({ osControl: false, onCampus: true, service: "IaaS", costs }).saving, 0);
  assert.equal(planned({ osControl: false, onCampus: false, service: "SaaS", costs }).saving, 440);
});
